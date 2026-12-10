"""Publish the production build over SSH. Prompts for access without saving credentials locally."""

import argparse
import getpass
import os
from pathlib import Path
import re
import secrets
import shlex
import shutil
import subprocess
import tempfile
from urllib.error import HTTPError
from urllib.request import urlopen

import paramiko


REPO = Path(__file__).resolve().parents[1]
DOMAIN = 'dart26.ru'


def shell(ssh, command):
    _, stdout, stderr = ssh.exec_command(command, timeout=60)
    output = stdout.read().decode('utf-8', errors='replace').strip()
    errors = stderr.read().decode('utf-8', errors='replace').strip()
    if stdout.channel.recv_exit_status():
        raise RuntimeError(errors or output or 'Remote command failed.')
    return output


def build(destination):
    env = {**os.environ, 'DART_BUILD_DIR': str(destination)}
    subprocess.run(['node', 'build.mjs', '--production'], cwd=REPO, env=env, check=True)
    assets = subprocess.check_output(['git', 'ls-files', '-z', 'docs/assets'], cwd=REPO).decode().split('\0')
    files = [asset for asset in assets if asset] + ['docs/style.css', 'docs/interactive.js']
    for file in files:
        target = destination / Path(file).relative_to('docs')
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(REPO / file, target)
    shutil.copyfile(REPO / 'deploy' / 'lead.php', destination / 'lead.php')
    shutil.copyfile(REPO / 'deploy' / 'dart26.htaccess', destination / '.htaccess')
    return re.search(r'data-consent-version="([\w.-]+)"', (destination / 'index.html').read_text(encoding='utf-8')).group(1)


def php_string(value):
    return "'" + value.replace('\\', '\\\\').replace("'", "\\'") + "'"


def configure(sftp, file, version, db_user, db_name, mail_from):
    try:
        sftp.stat(file)
    except FileNotFoundError:
        options = {
            'dsn': f'mysql:host=localhost;dbname={db_name};charset=utf8mb4',
            'db_user': db_user,
            'db_password': getpass.getpass('MySQL password: '),
            'rate_limit_key': secrets.token_hex(32),
            'consent_version': version,
            'mail_from': mail_from,
            'mail_to': 'Dave0585@mail.ru',
        }
        rows = [f'    {php_string(k)} => {php_string(v)},' for k, v in options.items()]
        body = '<?php\nreturn [\n' + '\n'.join(rows) + "\n    'accept_leads' => false,\n];\n"
        write_config(sftp, file, body)
    else:
        with sftp.open(file, 'r') as source:
            body = source.read().decode()
        updated, count = re.subn(r"('consent_version'\s*=>\s*)'[\w.-]+'", rf"\g<1>'{version}'", body)
        if count != 1:
            raise RuntimeError('Could not update the consent version in the private configuration.')
        if body != updated:
            write_config(sftp, file, updated)


def write_config(sftp, file, body):
    temporary = file + '.new'
    with sftp.open(temporary, 'w') as stream:
        sftp.chmod(temporary, 0o600)
        stream.write(body)
    sftp.posix_rename(temporary, file)


def verify_https():
    endpoint = f'https://{DOMAIN}/lead.php'
    try:
        with urlopen(endpoint, timeout=10):
            pass
    except HTTPError as response:
        if response.code == 405 and response.url == endpoint and response.headers.get('Allow') == 'POST':
            return
        raise
    raise RuntimeError('The HTTPS endpoint must reject GET requests and allow POST.')


def publish(args, ssh, home):
    remote_root = f'{home}/www/{DOMAIN}'
    private = f'{home}/dart-private'
    stage = shell(ssh, f'test -d {shlex.quote(remote_root)} && mkdir -p -m 700 {shlex.quote(private)} && mktemp -d {shlex.quote(home + "/tmp/dart-release.XXXXXXXX")}')
    if not stage.startswith(home + '/tmp/dart-release.'):
        raise RuntimeError('Unexpected deployment staging path.')
    try:
        with tempfile.TemporaryDirectory(prefix='dart-production-') as name, ssh.open_sftp() as sftp:
            destination = Path(name)
            version = build(destination)
            configure(sftp, f'{private}/config.php', version, args.db_user, args.db_name, args.mail_from)
            for path in sorted(destination.rglob('*')):
                remote = f'{stage}/{path.relative_to(destination).as_posix()}'
                if path.is_dir():
                    sftp.mkdir(remote, mode=0o755)
                else:
                    sftp.put(str(path), remote)
                    sftp.chmod(remote, 0o644)

        root_q, stage_q, private_q = map(shlex.quote, (remote_root, stage, private))
        print(shell(ssh, f'''set -eu
/usr/bin/php -l {stage_q}/lead.php
/usr/bin/php -l {private_q}/config.php
backup=$(mktemp -d {private_q}/backup.XXXXXXXX)
for file in {root_q}/*.html {root_q}/*.js {root_q}/*.css {root_q}/*.php {root_q}/robots.txt {root_q}/sitemap.xml; do
    if [ -f "$file" ]; then cp -p -- "$file" "$backup/"; fi
done
cp -a -- {stage_q}/assets {root_q}/
for file in {stage_q}/*; do
    if [ -f "$file" ] && [ "${{file##*/}}" != index.html ]; then cp -p -- "$file" {root_q}/; fi
done
/usr/bin/php {root_q}/lead.php --install
cp -p -- {stage_q}/index.html {root_q}/index.html.new
mv -f -- {root_q}/index.html.new {root_q}/index.html
if [ ! -e {root_q}/.htaccess ]; then cp -p -- {stage_q}/.htaccess {root_q}/.htaccess; fi
task='*/5 * * * * /usr/bin/php {remote_root}/lead.php --retry'
existing=$(crontab -l 2>/dev/null || true)
if ! printf '%s\\n' "$existing" | grep -Fxq "$task"; then
    printf '%s\\n%s\\n' "$existing" "$task" | crontab -
fi
/usr/bin/php {root_q}/lead.php --status
printf 'Backup saved: %s\\n' "$backup"
'''))
    finally:
        shell(ssh, f'rm -rf -- {shlex.quote(stage)}')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('action', choices=['publish', 'smoke', 'status', 'enable'])
    parser.add_argument('--host', required=True)
    parser.add_argument('--user', required=True)
    parser.add_argument('--db-user')
    parser.add_argument('--db-name')
    parser.add_argument('--mail-from', default='forms@dart26.ru')
    parser.add_argument('--known-hosts', type=Path, required=True)
    args = parser.parse_args()
    if args.action == 'publish' and (not args.db_user or not args.db_name):
        parser.error('publish requires --db-user and --db-name')
    with paramiko.SSHClient() as ssh:
        ssh.load_system_host_keys()
        ssh.load_host_keys(str(args.known_hosts))
        ssh.connect(args.host, username=args.user, password=getpass.getpass('SSH password: '),
                    allow_agent=False, look_for_keys=False, timeout=10, auth_timeout=10)
        home = shell(ssh, 'printf %s "$HOME"')
        if not re.fullmatch(r'/var/www/[a-zA-Z0-9_-]+/data', home):
            raise RuntimeError('Unexpected SSH account home.')
        if args.action == 'publish':
            publish(args, ssh, home)
        elif args.action == 'enable':
            verify_https()
            file = f'{home}/dart-private/config.php'
            with ssh.open_sftp() as sftp:
                with sftp.open(file, 'r') as source:
                    body = source.read().decode()
                updated, count = re.subn(r"('accept_leads'\s*=>\s*)false\b", r'\g<1>true', body)
                if count != 1:
                    raise RuntimeError('Public submissions were not disabled in the existing configuration.')
                write_config(sftp, file, updated)
                print('Public requests enabled.')
        else:
            print(shell(ssh, f'/usr/bin/php {shlex.quote(home + "/www/" + DOMAIN + "/lead.php")} --{args.action}'))


if __name__ == '__main__':
    main()
