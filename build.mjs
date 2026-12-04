import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./docs/', import.meta.url);
const services = [
  {
    slug: 'remont-kvartir', nav: 'Ремонт квартир', title: 'Ремонт квартир под ключ',
    intro: 'Ремонтируем квартиры в новостройках и вторичном жилье на Кавминводах. Обсудим объём работ, уровень отделки и закупку материалов.',
    short: 'Новостройки и вторичное жильё', action: 'Запросить смету ремонта', quiz: 'repair',
    scope: [['Новостройки', 'Обсудим, с какого этапа начать и какие работы нужны, чтобы подготовить квартиру к заселению.'], ['Вторичное жильё', 'Уточним, что нужно обновить, какие детали сохранить и потребуется ли демонтаж.'], ['Отделка под Ваш бюджет', 'Подберём состав работ и материалы с учётом бюджета и желаемой отделки.']],
    images: [['bathroom', 'Санузел с отдельно стоящей ванной'], ['tile-finish', 'Санузел с плиткой под дерево'], ['marble-finish', 'Отделка стен и пола плиткой']],
    faq: [['Можно ли заказать ремонт под ключ?', 'Да. Состав работ согласуем по Вашей квартире.'], ['Поможете с материалами?', 'Да, помогаем подобрать и закупить материалы.'], ['Как узнать стоимость?', 'Укажите тип жилья, площадь и задачу. Эти данные помогут подготовить предварительную смету.']]
  },
  {
    slug: 'chastnye-doma', nav: 'Частные дома', title: 'Строительство частных домов',
    intro: 'Строим дома, коттеджи и таунхаусы на Кавминводах. Можно обратиться с готовым проектом или обсудить его разработку с нашей командой.',
    short: 'Дома, коттеджи и таунхаусы', action: 'Обсудить строительство дома', quiz: 'house',
    scope: [['Строительство под ключ', 'Уточним, на каком этапе находится Ваш объект, и согласуем состав работ.'], ['Дизайн-проект', 'Обсудим планировку, пожелания к отделке и разработку дизайн-проекта.'], ['Технические условия', 'Обсудим, какие технические условия нужно согласовать для Вашего строительства.']],
    images: [['cottage', 'Фасад частного дома'], ['walls-roof', 'Возведение стен и кровли'], ['foundation', 'Подготовка фундамента']],
    faq: [['Можно обратиться без готового проекта?', 'Да. Расскажите, есть ли участок, какой дом планируете и когда хотите начать.'], ['Можно оплатить строительство по этапам?', 'Да. Порядок оплаты согласуем по проекту.']]
  },
  {
    slug: 'turizm-i-biznes', nav: 'Туризм и бизнес', title: 'Строительство для туризма и бизнеса',
    intro: 'Строим базы отдыха, A-frame-дома, гостиничные комплексы и рестораны на Кавминводах. Обсудим назначение объекта, масштаб и стадию проекта.',
    short: 'Базы отдыха, гостиницы и рестораны', action: 'Обсудить проект',
    scope: [['Базы отдыха и A-frame-дома', 'Обсудим сценарий использования, количество домов и работы на площадке.'], ['Гостиничные комплексы', 'Рассмотрим исходные данные площадки, проект и объём работ.'], ['Рестораны', 'Уточним назначение помещения, стадию работ и задачи по строительству и отделке.']],
    images: [['modular-cabins', 'Модульные дома с террасой'], ['domes', 'Купольные сооружения'], ['event-hall', 'Зал с деревянными фермами']],
    faq: [['С чего начать обсуждение?', 'Расскажите, какой объект планируете и на какой стадии проект. Приложите материалы, если они уже есть.'], ['Как определяется стоимость?', 'Стоимость согласуется по составу работ и исходным данным объекта.']]
  },
  {
    slug: 'krupnoe-stroitelstvo', nav: 'Крупные объекты', title: 'Строительство крупных объектов',
    intro: 'Работаем с многоквартирными домами, апартаментами, гостиницами и санаториями. Расскажите о площадке и задачах, которые предстоит выполнить.',
    short: 'Многоквартирные дома, апартаменты и санатории', action: 'Обсудить объём работ',
    scope: [['Многоквартирные дома', 'Рассмотрим документацию, стадию объекта и планируемый объём работ.'], ['Апартаменты и гостиницы', 'Обсудим состав работ по зданию и требования проекта.'], ['Санатории', 'Уточним назначение объекта, требования заказчика и очередность работ.']],
    images: [['large-residential', 'Многоэтажный жилой объект'], ['facade-installation', 'Фасад в процессе работ'], ['facade-glazing', 'Остекление фасада']],
    faq: [['Какие материалы приложить к заявке?', 'На первом этапе подойдут проект или техническое задание и краткое описание работ.'], ['Можно обсудить конкретный этап строительства?', 'Да. Укажите, на какой стадии объект и какие работы нужны.']]
  },
  {
    slug: 'inzhenernye-seti', nav: 'Инженерные сети', title: 'Устройство инженерных коммуникаций',
    intro: 'Выполняем работы по инженерным коммуникациям на Кавминводах. Состав определяем по объекту, задачам и документации.',
    short: 'Коммуникации для зданий и участков', action: 'Обсудить инженерные работы',
    scope: [['Прокладка коммуникаций', 'Обсудим, какие сети нужны на участке и где планируется их прокладка.'], ['Системы отопления', 'Уточним задачи по отоплению и устройству тёплого пола.'], ['Состав работ по проекту', 'Уточним требования к системам на объекте и исходные данные для расчёта.']],
    images: [['floor-heating', 'Укладка тёплого пола'], ['pipes-trench', 'Прокладка труб в траншее'], ['utility-line', 'Коммуникации на участке']],
    faq: [['Что нужно для расчёта?', 'Укажите тип объекта, требуемые работы и стадию проекта. Если есть схема или ТЗ, приложите файл.'], ['Можно обсудить работы на существующем объекте?', 'Да. Опишите, какие коммуникации уже есть и что требуется изменить.']]
  }
];

const home = './index.html';
const button = (label, mode, service = '') =>
  `<button class="button button-primary" type="button" data-open="${mode}" data-service="${service}">${label}</button>`;

function photo([file, label], { alt = label, priority = false } = {}) {
  const load = priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="./assets/projects/${file}.webp" alt="${alt}" ${load}>`;
}

function header(service) {
  return `<a class="skip" href="#content">К содержанию</a>
  <header class="site-header"><div class="shell header-layout">
    <a class="wordmark" href="${home}" aria-label="DART — главная"><span class="brand-mark" aria-hidden="true"></span>DART</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Меню <span aria-hidden="true"></span></button>
    <nav id="site-nav" class="main-nav" aria-label="Основное меню">
      <a ${service ? '' : 'aria-current="page"'} href="${home}">Главная</a>
      <details class="services-menu"><summary ${service ? 'class="active"' : ''}>Услуги</summary><div class="menu-panel">
        ${services.map(item => `<a ${service?.slug === item.slug ? 'aria-current="page"' : ''} href="./${item.slug}.html">${item.nav}</a>`).join('')}
      </div></details>
      <a href="${home}#works">Работы</a><a href="${home}#reviews">Отзывы</a><a href="${home}#contacts">Контакты</a>
    </nav>
    <button class="header-contact" type="button" data-open="choose">Связаться</button>
  </div></header>`;
}

function servicesSection() {
  return `<section class="section services-section" id="services"><div class="shell">
    <div class="section-header"><h2>Услуги</h2><p>От ремонта квартиры до строительства дома и&nbsp;коммерческого объекта.</p></div>
    <div class="services-grid">
      ${services.map(item => `<a class="service-card" href="./${item.slug}.html">
        <div class="card-media">${photo(item.images[0], { alt: '' })}</div>
        <div class="card-copy"><h3>${item.nav}</h3><p>${item.short}</p><span class="card-link">Подробнее</span></div>
      </a>`).join('')}
    </div>
  </div></section>`;
}

function works(items) {
  return `<section class="section works-section" id="works"><div class="shell">
    <div class="section-header"><h2>Примеры работ</h2></div>
    <div class="work-grid">${items.map(({ image, href, category }) => `<figure>
      <div class="work-media">${photo(image, { alt: '' })}</div>
      <figcaption>${category ? `<span>${category}</span>` : ''}${href ? `<a href="${href}">${image[1]}</a>` : image[1]}</figcaption>
    </figure>`).join('')}</div>
  </div></section>`;
}

function reviews() {
  return `<section class="section reviews-section" id="reviews"><div class="shell"><div class="section-header">
    <h2>Отзывы</h2>
    <p>Здесь появятся отзывы о выполненных работах.</p></div>
    <div class="review-grid" aria-hidden="true">${Array.from({ length: 3 }, () => `<div class="review-placeholder"><span>«</span><i></i><i></i><i></i></div>`).join('')}</div>
  </div></section>`;
}

function faq(items) {
  return `<section class="section faq-section"><div class="shell faq-layout">
    <h2>Частые вопросы</h2>
    <div class="faq-list">${items.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}</div>
  </div></section>`;
}

function contact(service) {
  return `<section class="section contact-section" id="contacts"><div class="shell contact-layout">
    <div><p class="kicker">КОНТАКТЫ</p><h2>Расскажите о Вашем проекте</h2>
    <p>${service?.quiz ? 'Ответьте на несколько вопросов, чтобы обсудить детали.' : 'Укажите объект и задачу. Это поможет начать разговор с конкретики.'}</p>
    ${button(service?.action || 'Обсудить проект', service?.quiz || 'lead', service?.slug)}</div>
    <address><span class="contact-phone">Телефон для связи</span><span>Электронная почта</span><span class="contact-region">Кисловодск, Кавказские Минеральные Воды</span></address>
  </div></section>`;
}

function homePage() {
  const featured = services[2];
  return `<section class="hero home-hero"><div class="shell">
    <div class="hero-layout">
      <div class="hero-copy"><p class="kicker">КАВКАЗСКИЕ МИНЕРАЛЬНЫЕ ВОДЫ</p><h1>Ремонт и<br> строительство<br> <em>под ключ</em></h1>
      <p class="hero-intro">Ремонтируем квартиры, строим частные дома и объекты для бизнеса. Прокладываем инженерные коммуникации.</p>
      <div class="actions">${button('Запросить смету', 'choose')}<a class="button button-outline" href="#services">Смотреть услуги</a></div></div>
      <figure class="hero-media">
        ${photo(featured.images[0], { priority: true })}
        <figcaption><a href="./${featured.slug}.html#works">Модульные дома с террасой</a></figcaption>
      </figure>
    </div>
    <div class="trust-strip"><div><strong>Около 60 человек</strong><span>в постоянной команде</span></div><div><strong>Поэтапная оплата</strong><span>порядок согласуем заранее</span></div><div><strong>Помощь с материалами</strong><span>подбор и закупка</span></div></div>
  </div></section>
  ${servicesSection()}
  ${works(services.slice(0, 3).map(item => ({ image: item === featured ? item.images[1] : item.images[0], category: item.nav, href: './' + item.slug + '.html#works' })))}
  <section class="section process-section"><div class="shell"><div class="section-header"><h2>От заявки до начала работ</h2></div>
    <ol class="process-grid"><li><h3>Обсуждаем задачу</h3><p>Уточняем объект, объём работ и Ваши пожелания.</p></li><li><h3>Согласуем условия</h3><p>Определяем стоимость, порядок оплаты и условия гарантии по проекту.</p></li><li><h3>Выходим на объект</h3><p>Выполняем согласованные работы, при необходимости помогаем с закупкой материалов.</p></li></ol></div></section>
  ${reviews()}
  ${faq([['Где Вы работаете?', 'Работаем на Кавказских Минеральных Водах.'], ['Как оплачиваются работы?', 'Оплата поэтапная. Можно рассчитаться наличными или безналичным переводом.'], ['Как узнать стоимость?', 'Оставьте запрос на смету. Стоимость согласуем с учётом объекта и объёма работ.']])}`;
}

function servicePage(item) {
  return `<section class="hero service-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${home}">Главная</a><span aria-hidden="true">/</span><a href="${home}#services">Услуги</a><span aria-hidden="true">/</span><span aria-current="page">${item.nav}</span></nav>
    <div class="hero-layout"><div class="hero-copy"><p class="kicker">КАВКАЗСКИЕ МИНЕРАЛЬНЫЕ ВОДЫ</p><h1>${item.title}</h1>
    <p class="hero-intro">${item.intro}</p><div class="actions">${button(item.action, item.quiz || 'lead', item.slug)}<a class="button button-outline" href="#works">Смотреть работы</a></div></div>
    <figure class="hero-media">${photo(item.images[0], { priority: true })}</figure></div></div></section>
    <section class="section scope-section"><div class="shell"><div class="section-header"><h2>Что можно заказать</h2></div>
    <div class="scope-grid">${item.scope.map(([title, copy]) => `<article><h3>${title}</h3><p>${copy}</p></article>`).join('')}</div></div></section>
    ${works(item.images.map(image => ({ image })))}
    <section class="section service-estimate"><div class="shell estimate-layout"><div><p class="kicker">СТОИМОСТЬ</p><h2>Расчёт по Вашему объекту</h2><p>Стоимость согласуем по объёму работ. Оплату можно разбить на этапы.</p></div>
    ${button(item.action, item.quiz || 'lead', item.slug)}</div></section>
    ${faq(item.faq)}
    <div class="shell review-link"><a href="${home}#reviews">Отзывы о работе команды</a></div>`;
}

function page(service) {
  const title = service ? `${service.title} на Кавминводах | DART` : 'DART — ремонт и строительство на Кавминводах';
  return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${service?.intro || 'DART. Ремонт квартир, строительство домов и коммерческих объектов, инженерные коммуникации на Кавказских Минеральных Водах.'}">
<title>${title}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="./style.css?v=design-2"><script defer src="./interactive.js"></script>
</head><body>
${header(service)}
<main id="content">${service ? servicePage(service) : homePage()}${contact(service)}</main>
<footer class="site-footer"><div class="shell footer-layout"><a class="wordmark" href="${home}" aria-label="DART — главная"><span class="brand-mark" aria-hidden="true"></span>DART</a><span>Ремонт и строительство на Кавминводах</span><a href="${home}#services">Услуги</a><a href="${home}#contacts">Контакты</a></div></footer>
<dialog id="request-dialog" aria-label="Заявка на проект"><div class="dialog-layout"><button type="button" class="dialog-close" aria-label="Закрыть">×</button><div id="request-content"></div></div></dialog>
</body></html>\n`;
}

await mkdir(root, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', root), page()),
  ...services.map(item => writeFile(new URL(item.slug + '.html', root), page(item)))
]);
console.log(`Generated six pages in ${fileURLToPath(root)}`);
