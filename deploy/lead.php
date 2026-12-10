<?php
declare(strict_types=1);

const SERVICE_NAMES = [
    'remont-kvartir' => 'Ремонт квартир',
    'chastnye-doma' => 'Частные дома',
    'turizm-i-biznes' => 'Туризм и бизнес',
    'krupnoe-stroitelstvo' => 'Крупные объекты',
    'inzhenernye-seti' => 'Инженерные сети',
];

function respond(int $status, bool $ok = false): never
{
    http_response_code($status);
    echo json_encode(['ok' => $ok]);
    exit;
}

function connectDatabase(array $config): PDO
{
    return new PDO($config['dsn'], $config['db_user'], $config['db_password'], [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 5,
    ]);
}

function execute(PDO $db, string $sql, array $parameters = []): PDOStatement
{
    $query = $db->prepare($sql);
    $query->execute($parameters);
    return $query;
}

function cleanText(mixed $value, int $limit): ?string
{
    if (!is_string($value) || preg_match('/[\x00-\x1f\x7f]/u', $value) !== 0 || mb_strlen($value) > $limit) {
        return null;
    }
    return trim($value);
}

function validateLead(array $data, string $consentVersion): ?array
{
    $id = $data['id'] ?? '';
    $name = cleanText($data['name'] ?? '', 100);
    $phone = cleanText($data['phone'] ?? '', 32);
    $service = $data['service'] ?? '';
    $scenario = cleanText($data['scenario'] ?? '', 40);
    $mode = $data['mode'] ?? '';
    $page = $data['page'] ?? '';
    $source = $data['source'] ?? '';
    $answers = $data['answers'] ?? null;

    if (!is_string($id) || !preg_match('/\A[a-f0-9]{32}\z/', $id)
        || $name === null || $phone === null || !preg_match('/\A\+?[\d ()-]+\z/', $phone)
        || !preg_match('/\A\d{10,15}\z/', preg_replace('/\D/', '', $phone))
        || !is_string($service) || ($service !== '' && !isset(SERVICE_NAMES[$service]))
        || $scenario === null || !preg_match('/\A[a-z-]*\z/', $scenario)
        || !in_array($mode, ['repair', 'house', 'brief', 'project'], true)
        || !in_array($page, ['/', '/index.html', ...array_map(fn ($slug) => '/' . $slug . '.html', array_keys(SERVICE_NAMES))], true)
        || !in_array($source, ['inline', 'dialog'], true)
        || !is_array($answers) || !array_is_list($answers) || count($answers) > 4
        || ($data['consent'] ?? null) !== $consentVersion) {
        return null;
    }

    foreach ($answers as $i => $answer) {
        $answers[$i] = cleanText($answer, 160);
        if ($answers[$i] === null || $answers[$i] === '') return null;
    }

    return compact('id', 'name', 'phone', 'service', 'scenario', 'mode', 'page', 'source', 'answers');
}

function saveLead(PDO $db, array $lead, string $version, string $sourceKey): int
{
    $payload = json_encode($lead, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    $hash = hash('sha256', $payload);
    $existing = execute($db, 'SELECT payload_hash FROM dart_leads WHERE id = ?', [$lead['id']])->fetchColumn();
    if ($existing !== false) return hash_equals($existing, $hash) ? 200 : 409;

    $recent = execute($db, 'SELECT COUNT(*) FROM dart_leads WHERE source_key = ? AND created_at >= UTC_TIMESTAMP() - INTERVAL 1 HOUR', [$sourceKey])->fetchColumn();
    if ($recent >= 15) return 429;

    execute($db, 'INSERT INTO dart_leads (id, payload, payload_hash, consent_version, source_key, created_at, next_attempt_at) VALUES (?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE id = id', [$lead['id'], $payload, $hash, $version, $sourceKey]);
    $saved = execute($db, 'SELECT payload_hash FROM dart_leads WHERE id = ?', [$lead['id']])->fetchColumn();
    return is_string($saved) && hash_equals($saved, $hash) ? 200 : 409;
}

function deliverLead(PDO $db, array $config, string $id): bool
{
    $claim = execute($db, 'UPDATE dart_leads SET attempts = attempts + 1, next_attempt_at = UTC_TIMESTAMP() + INTERVAL 15 MINUTE WHERE id = ? AND sent_at IS NULL AND next_attempt_at <= UTC_TIMESTAMP()', [$id]);
    if (!$claim->rowCount()) return false;

    $row = execute($db, 'SELECT payload, created_at, consent_version FROM dart_leads WHERE id = ?', [$id])->fetch(PDO::FETCH_ASSOC);
    $lead = json_decode($row['payload'], true, 16, JSON_THROW_ON_ERROR);
    $mode = ['repair' => 'Квиз ремонта', 'house' => 'Квиз строительства дома', 'brief' => 'Заявка на услугу', 'project' => 'Проект или ТЗ', 'test' => 'Техническая проверка'][$lead['mode']];
    $subject = ($lead['mode'] === 'test' ? 'DART: тест отправки' : 'DART: новая заявка') . ' [' . substr($id, 0, 8) . ']';
    $lines = [
        $mode,
        'Телефон: ' . $lead['phone'],
        'Имя: ' . ($lead['name'] ?: 'не указано'),
        'Услуга: ' . (SERVICE_NAMES[$lead['service']] ?? 'не указана'),
        'Источник: https://dart26.ru' . $lead['page'] . ' (' . ($lead['source'] === 'inline' ? 'квиз на странице' : 'всплывающая форма') . ')',
    ];
    foreach ($lead['answers'] as $answer) $lines[] = $answer;
    $lines[] = 'Согласие: редакция ' . $row['consent_version'] . ', ' . $row['created_at'] . ' UTC';
    $lines[] = 'ID заявки: ' . $id;

    $from = $config['mail_from'];
    $recipient = $config['mail_to'];
    if (!preg_match('/\A[a-z0-9_.-]+@[a-z0-9.-]+\z/i', $from) || !filter_var($recipient, FILTER_VALIDATE_EMAIL)) {
        throw new RuntimeException('Invalid site mail configuration.');
    }
    $headers = [
        'From' => 'DART <' . $from . '>',
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
        'Message-ID' => '<' . $id . '@dart26.ru>',
    ];
    $accepted = mail($recipient, mb_encode_mimeheader($subject, 'UTF-8', 'B'), chunk_split(base64_encode(implode("\r\n", $lines))), $headers, '-f' . $from);
    if ($accepted) execute($db, 'UPDATE dart_leads SET sent_at = UTC_TIMESTAMP() WHERE id = ?', [$id]);
    return $accepted;
}

function runCommand(PDO $db, array $config, string $command): void
{
    if ($command === '--install') {
        $db->exec('CREATE TABLE IF NOT EXISTS dart_leads (
            id CHAR(32) CHARACTER SET ascii PRIMARY KEY,
            payload TEXT NOT NULL,
            payload_hash CHAR(64) CHARACTER SET ascii NOT NULL,
            consent_version VARCHAR(40) NOT NULL,
            source_key CHAR(64) CHARACTER SET ascii NOT NULL,
            created_at DATETIME NOT NULL,
            next_attempt_at DATETIME NOT NULL,
            attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0,
            sent_at DATETIME DEFAULT NULL,
            INDEX source_recent (source_key, created_at),
            INDEX mail_due (sent_at, next_attempt_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');
        echo "Database ready.\n";
    } elseif ($command === '--retry') {
        $due = $db->query('SELECT id FROM dart_leads WHERE sent_at IS NULL AND next_attempt_at <= UTC_TIMESTAMP() ORDER BY next_attempt_at LIMIT 20')->fetchAll(PDO::FETCH_COLUMN);
        foreach ($due as $id) deliverLead($db, $config, $id);
    } elseif ($command === '--status') {
        echo json_encode($db->query('SELECT COUNT(*) AS total, COUNT(sent_at) AS mail_accepted, COUNT(*) - COUNT(sent_at) AS pending FROM dart_leads')->fetch(PDO::FETCH_ASSOC)), "\n";
    } elseif ($command === '--smoke') {
        $lead = [
            'id' => bin2hex(random_bytes(16)), 'name' => 'Тестовая заявка', 'phone' => '0000000000',
            'service' => '', 'scenario' => '', 'mode' => 'test', 'page' => '/', 'source' => 'dialog',
            'answers' => ['Проверка уведомлений. Перезванивать не нужно.'],
        ];
        $status = saveLead($db, $lead, $config['consent_version'], hash('sha256', 'deployment-test'));
        $accepted = $status === 200 && deliverLead($db, $config, $lead['id']);
        echo json_encode(['test_id' => $lead['id'], 'stored' => $status === 200, 'mail_accepted' => $accepted]), "\n";
        if (!$accepted) exit(1);
    } else {
        fwrite(STDERR, "Use --install, --retry, --status or --smoke.\n");
        exit(2);
    }
}

$cli = PHP_SAPI === 'cli';
if (!$cli) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        header('Allow: POST');
        respond(405);
    }
    if (!in_array($_SERVER['HTTPS'] ?? '', ['on', '1'], true)
        || !in_array($_SERVER['HTTP_ORIGIN'] ?? '', ['https://dart26.ru', 'https://www.dart26.ru'], true)) respond(403);
    $contentType = explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0];
    if ($contentType !== 'application/json') respond(415);
}

try {
    $config = require dirname(__DIR__, 2) . '/dart-private/config.php';
    if ($cli) {
        runCommand(connectDatabase($config), $config, $argv[1] ?? '');
        exit;
    }
    if (!$config['accept_leads']) respond(503);

    $body = file_get_contents('php://input', false, null, 0, 8193);
    if ($body === false || strlen($body) > 8192) respond(413);
    $data = json_decode($body, true, 16);
    $lead = is_array($data) ? validateLead($data, $config['consent_version']) : null;
    if (!$lead) respond(422);

    $db = connectDatabase($config);
    $sourceKey = hash_hmac('sha256', gmdate('Y-m-d') . '|' . ($_SERVER['REMOTE_ADDR'] ?? ''), $config['rate_limit_key']);
    $status = saveLead($db, $lead, $config['consent_version'], $sourceKey);
    if ($status !== 200) respond($status);
    try {
        deliverLead($db, $config, $lead['id']);
    } catch (Throwable) {
        error_log('DART: immediate notification failed; the saved lead will be retried.');
    }
    respond(200, true);
} catch (Throwable $error) {
    if ($cli) {
        fwrite(STDERR, 'DART: request or database operation failed (' . $error::class . ').' . PHP_EOL);
        exit(1);
    }
    error_log('DART: could not process request.');
    respond(503);
}
