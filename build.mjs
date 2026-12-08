import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./docs/', import.meta.url);
const services = [
  {
    slug: 'remont-kvartir', nav: 'Ремонт квартир', title: 'Ремонт квартир под ключ',
    intro: 'Подготовим квартиру к заселению или сдаче. По состоянию жилья определим, какие работы нужны, что можно сохранить и сколько заложить на материалы.',
    homeCopy: 'Ремонтируем новостройки, вторичное жильё и отдельные комнаты. В смете отдельно показываем работы и материалы, допработы согласуем заранее.',
    action: 'Запросить смету ремонта', quiz: 'repair',
    detail: {
      offer: 'В смете разделим работы и материалы. Стоимость допработ согласуем до их начала.',
      scenarioTitle: 'Какой ремонт вам нужен?',
      scenarios: [
        ['new', 'Новостройка', 'Начнём с того, что уже сделал застройщик. Посчитаем, что осталось до заселения — от электрики и подготовки стен до чистовой отделки.', 'Рассчитать ремонт новостройки'],
        ['secondary', 'Вторичное жильё', 'Уточним, что оставить, что демонтировать и где нужно проверить проводку и трубы. Можно обсудить всю квартиру или отдельную комнату.', 'Рассчитать ремонт вторички'],
        ['rental', 'Квартира под сдачу', 'Согласуем объём к нужной дате и подберём материалы, которые удобно мыть и при необходимости заменить.', 'Обсудить ремонт под сдачу']
      ],
      scopeTitle: 'Из чего складывается смета',
      scope: [
        ['Работы по помещениям', 'Видно, что делаем в каждой комнате. Демонтаж, подготовку, инженерные работы и отделку считаем по согласованному объёму.'],
        ['Материалы и закупка', 'Раздельно укажем работы, черновые и чистовые материалы. Заранее обсудим, что покупаете вы и что поручаете нам.'],
        ['Расходы по объекту', 'Уточним, нужны ли доставка, подъём и вывоз мусора. Если после демонтажа обнаружатся дополнительные работы, обсудим их стоимость до выполнения.']
      ],
      processTitle: 'От заявки до приёмки ремонта',
      process: [
        ['Уточняем задачу', 'Расскажите, где квартира, в каком она состоянии, что нужно сделать и когда планируете начать. Согласуем, нужен ли осмотр.'],
        ['Согласуем смету и график', 'Определим состав работ, порядок закупки и суммы платежей по этапам. Условия закрепим в договоре.'],
        ['Показываем результат этапами', 'Согласуем порядок приёмки. В конце сверим выполненное со сметой и зафиксируем замечания, если они есть.']
      ],
      estimateTitle: 'Начните с площади и состояния квартиры',
      estimateCopy: 'Укажите город и какой ремонт нужен. По ответам уточним состав работ и скажем, что потребуется для сметы.'
    },
    images: [['bathroom', 'Санузел с отдельно стоящей ванной'], ['tile-finish', 'Санузел с плиткой под дерево'], ['marble-finish', 'Отделка стен и пола плиткой']],
    example: ['tile-finish', 'Отделка санузла', 'Стены облицованы плиткой, на полу плитка под дерево. Установлены раковина, унитаз и полотенцесушитель.'],
    faq: [
      ['Можно отремонтировать одну комнату?', 'Да. Укажите комнату или зону, её площадь и нужные работы. По адресу и объёму согласуем, как лучше начать.'],
      ['Можно жить в квартире во время ремонта?', 'Это зависит от комнат и работ. До начала обсудим, какие зоны понадобятся бригаде, что укрыть и когда могут быть отключения воды или электричества.'],
      ['Что будет, если после демонтажа найдутся дополнительные работы?', 'Объясним причину, отдельно посчитаем работу и материалы, обсудим влияние на график. Начнём этот объём после вашего согласия.'],
      ['Как принимаем ремонт и какие условия гарантии?', 'Порядок приёмки и условия гарантии согласуем в договоре по составу работ. При сдаче сверим результат со сметой.']
    ]
  },
  {
    slug: 'chastnye-doma', nav: 'Частные дома', title: 'Строительство частных домов',
    intro: 'Строим дома, коттеджи и таунхаусы на Кавминводах. По готовому проекту посчитаем нужные этапы, а если есть только участок — начнём с планировки, коммуникаций и бюджета.',
    homeCopy: 'Строим дома, коттеджи и таунхаусы. Оценим готовый проект или обсудим, с чего начать на вашем участке. Состав работ и платежи согласуем по этапам.',
    action: 'Запросить расчёт дома', quiz: 'house',
    detail: {
      offer: 'Посчитаем нужную комплектацию — коробку, тёплый контур или дом с отделкой.',
      scenarioTitle: 'На каком этапе вы сейчас?',
      scenarios: [
        ['project', 'Участок и проект готовы', 'Разберём чертежи и посчитаем, какие этапы нужны, что входит в смету и что зависит от участка.', 'Рассчитать по проекту'],
        ['plot', 'Есть участок, проект ещё не готов', 'Начнём с площади и планировки. Уточним, что известно о подъезде и сетях и какие данные нужны для проекта.', 'Обсудить дом на участке'],
        ['looking', 'Ещё выбираете участок', 'Обсудим параметры дома и бюджет стройки. Подскажем, что уточнить про подъезд и коммуникации до выбора участка.', 'Обсудить параметры дома']
      ],
      scopeTitle: 'До какой стадии построим дом',
      scope: [
        ['Коробка', 'Фундамент, стены, перекрытия и кровля по проекту. Подготовку участка и возможность подъезда техники обсудим отдельно.'],
        ['Тёплый контур', 'Позволяет закрыть дом от осадков и подготовить к внутренним работам. Согласуем окна, наружные двери и утепление по проекту.'],
        ['Дом с отделкой', 'Согласуем внутренние сети, отопление, черновую и чистовую отделку. Отдельно укажем, какие работы по внешним коммуникациям входят в смету.']
      ],
      processTitle: 'Как согласуем и построим дом',
      process: [
        ['Смотрим проект и участок', 'Запрашиваем чертежи или обсуждаем параметры будущего дома. Уточняем подъезд, доступные сети и какие данные об участке ещё нужны.'],
        ['Считаем этапы и комплектацию', 'Покажем стоимость работ и материалов по этапам и отметим, что требует отдельного расчёта. Согласуем сроки и платежи по договору.'],
        ['Сдаём согласованный объём', 'Принимаем работы вместе с вами по этапам. При сдаче сверим комплектацию и отдельно пройдём по системам, если они входят в договор.']
      ],
      estimateTitle: 'Получите расчёт под ваш участок',
      estimateCopy: 'Укажите населённый пункт, примерную площадь и готовность проекта. Готовые чертежи можно передать сразу.',
      projectAction: 'Передать проект или ТЗ'
    },
    images: [['cottage', 'Фасад частного дома'], ['walls-roof', 'Возведение стен и кровли'], ['foundation', 'Подготовка фундамента']],
    example: ['walls-roof', 'Стены и стропила частного дома', 'Кадр со стройки. Возведены стены с оконными проёмами и установлены стропила под кровлю.'],
    faq: [
      ['Можно начать без проекта?', 'Да. Начнём с участка, площади и пожеланий к планировке. На консультации обсудим, какие решения и данные нужны для проектирования.'],
      ['Можно заказать только часть строительства?', 'Да. Пришлите проект или опишите, что уже сделано и какой этап нужен. Состав работ и результат этапа укажем в смете.'],
      ['Входят ли коммуникации в стоимость дома?', 'Это зависит от комплектации. Отдельно согласуем внутренние сети, отопление и работы по подключению к внешним сетям.'],
      ['Когда станут известны стоимость и сроки?', 'Предварительную оценку обсудим по вводным. Смету и график согласуем после уточнения проекта, участка и состава работ. Платежи распределим по этапам.']
    ]
  },
  {
    slug: 'turizm-i-biznes', nav: 'Туризм и бизнес', title: 'Строительство для туризма и бизнеса',
    intro: 'Строим базы отдыха, A-frame-дома, гостиничные комплексы и рестораны на Кавминводах. Обсудим назначение объекта, масштаб и стадию проекта.',
    homeCopy: 'Строим базы отдыха, дома A-frame, гостиницы и рестораны. Для расчёта обсудим тип объекта, его размер и то, какие работы нужны на площадке.',
    action: 'Обсудить проект',
    scope: [['Базы отдыха и A-frame-дома', 'Обсудим сценарий использования, количество домов и работы на площадке.'], ['Гостиничные комплексы', 'Рассмотрим исходные данные площадки, проект и объём работ.'], ['Рестораны', 'Уточним назначение помещения, стадию работ и задачи по строительству и отделке.']],
    images: [['modular-cabins', 'Модульные дома с террасой'], ['domes', 'Купольные сооружения'], ['event-hall', 'Зал с деревянными фермами']],
    example: ['domes', 'Остеклённые купольные павильоны', 'Вечерний кадр фасадов. Видны остекление куполов и освещение вдоль прохода.'],
    faq: [['С чего начать обсуждение?', 'Расскажите, какой объект планируете и на какой стадии проект. Приложите материалы, если они уже есть.'], ['Как определяется стоимость?', 'Стоимость согласуется по составу работ и исходным данным объекта.']]
  },
  {
    slug: 'krupnoe-stroitelstvo', nav: 'Крупные объекты', title: 'Строительство крупных объектов',
    intro: 'Работаем с многоквартирными домами, апартаментами, гостиницами и санаториями. Расскажите о площадке и задачах, которые предстоит выполнить.',
    homeCopy: 'Работаем на многоквартирных домах, в апартаментных комплексах, гостиницах и санаториях. Пришлите проект или перечень работ, чтобы обсудить нужный этап.',
    action: 'Обсудить объём работ',
    scope: [['Многоквартирные дома', 'Рассмотрим документацию, стадию объекта и планируемый объём работ.'], ['Апартаменты и гостиницы', 'Обсудим состав работ по зданию и требования проекта.'], ['Санатории', 'Уточним назначение объекта, требования заказчика и очередность работ.']],
    images: [['large-residential', 'Многоэтажный жилой объект'], ['facade-installation', 'Фасад в процессе работ'], ['facade-glazing', 'Остекление фасада']],
    example: ['facade-installation', 'Фасад многоэтажного здания', 'На снимке этап фасадных работ. Вдоль здания стоят строительные леса, часть проёмов остеклена.'],
    faq: [['Какие материалы приложить к заявке?', 'На первом этапе подойдут проект или техническое задание и краткое описание работ.'], ['Можно обсудить конкретный этап строительства?', 'Да. Укажите, на какой стадии объект и какие работы нужны.']]
  },
  {
    slug: 'inzhenernye-seti', nav: 'Инженерные сети', title: 'Устройство инженерных коммуникаций',
    intro: 'Выполняем работы по инженерным коммуникациям на Кавминводах. Состав определяем по объекту, задачам и документации.',
    homeCopy: 'Прокладываем трубы на участках, выполняем работы по отоплению и устройству тёплого пола. Для расчёта пришлите схему или опишите участок и нужные работы.',
    action: 'Обсудить инженерные работы',
    scope: [['Прокладка коммуникаций', 'Обсудим, какие сети нужны на участке и где планируется их прокладка.'], ['Системы отопления', 'Уточним задачи по отоплению и устройству тёплого пола.'], ['Состав работ по проекту', 'Уточним требования к системам на объекте и исходные данные для расчёта.']],
    images: [['floor-heating', 'Укладка тёплого пола'], ['pipes-trench', 'Прокладка труб в траншее'], ['utility-line', 'Коммуникации на участке']],
    example: ['pipes-trench', 'Прокладка труб на участке', 'Трубы уложены в подготовленную траншею. Снимок сделан до обратной засыпки.'],
    faq: [['Что нужно для расчёта?', 'Укажите тип объекта, требуемые работы и стадию проекта. Если есть схема или ТЗ, приложите файл.'], ['Можно обсудить работы на существующем объекте?', 'Да. Опишите, какие коммуникации уже есть и что требуется изменить.']]
  }
];

const home = './index.html';
const button = (label, mode, service = '', variant = 'primary', scenario = '') =>
  `<button class="button button-${variant}" type="button" data-open="${mode}" data-service="${service}"${scenario ? ` data-scenario="${scenario}"` : ''}>${label}</button>`;

function photo([file, label], { alt = label, priority = false } = {}) {
  const load = priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="./assets/projects/${file}.webp" alt="${alt}" ${load}>`;
}

function header(service, preview) {
  return `<a class="skip" href="#content">К содержанию</a>
  <header class="site-header"><div class="shell header-layout">
    <a class="wordmark" href="${home}" aria-label="DART — главная"><span class="brand-mark" aria-hidden="true"></span>DART</a>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Меню <span aria-hidden="true"></span></button>
    <nav id="site-nav" class="main-nav" aria-label="Основное меню">
      <a ${service || preview ? '' : 'aria-current="page"'} href="${home}">Главная</a>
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
    <div class="section-header"><h2>Что можем сделать на Вашем объекте</h2></div>
    <div class="services-grid">
      ${services.map(item => `<a class="service-card" href="./${item.slug}.html">
        <div class="card-media">${photo(item.images[0], { alt: '' })}</div>
        <div class="card-copy"><h3>${item.nav}</h3><p>${item.homeCopy}</p><span class="card-link">Подробнее</span></div>
      </a>`).join('')}
    </div>
  </div></section>`;
}

function works(items, featured = false) {
  return `<section class="section works-section${featured ? ' home-works' : ''}" id="works"><div class="shell">
    <div class="section-header"><h2>${featured ? 'Что мы сделали на объектах' : 'Примеры работ'}</h2></div>
    <div class="work-grid">${items.map(({ image, href, category, detail }) => `<figure>
      <div class="work-media">${photo(image, { alt: '' })}</div>
      <figcaption>${category ? `<span>${category}</span>` : ''}${href ? `<h3><a href="${href}">${image[1]}</a></h3>` : image[1]}${detail ? `<p>${detail}</p>` : ''}</figcaption>
    </figure>`).join('')}</div>
  </div></section>`;
}

const clientReviews = [
  {
    direction: 'remont-kvartir',
    service: 'Ремонт квартиры',
    quote: 'Заказывали ремонт в одной комнате под ключ, остались очень довольны. Чётко услышали все пожелания, подсказали, как сделать лучше. Сделали всё добросовестно, качественно и в срок. Сами закупали черновые материалы, убирали за собой. Сами выявили недостаток и предложили выход. Будем обращаться снова, всем рекомендую!'
  },
  {
    direction: 'chastnye-doma',
    service: 'Строительство дома',
    quote: 'Выражаем огромную благодарность за наш замечательный дом! Это наш с супругом первый дом, и мы не пожалели, что выбрали эту компанию. В кратчайшие сроки — 1,5 месяца — возвели дом, что нас очень порадовало. Руководитель Давид оперативно отвечал на наши вопросы и решал все вопросы по месту. Работы по коммуникациям и запуску отопления тоже выполнены на «отлично» и в срок. Однозначно рекомендую! Слово они держать умеют, дело своё делать тоже!'
  },
  {
    direction: 'chastnye-doma',
    service: 'Дом с индивидуальной планировкой',
    quote: 'Благодарю коллектив Dart за строительство дома 120 метров с индивидуальной планировкой. Работы выполнены на высочайшем уровне. Работа Давида так же на высочайшем уровне, как профессионально, так и по человеческому отношению к заказчику. Желаю компании дальнейшего развития и процветания!'
  }
];

function reviews(direction) {
  const entries = direction ? clientReviews.filter(review => review.direction === direction) : clientReviews;
  return `<section class="section reviews-section" id="reviews"><div class="shell">
    <div class="section-header"><h2>Отзывы</h2></div>
    <div class="review-grid${direction ? ' service-review-grid' : ''}">${entries.map(({ service, quote }) => `<figure class="review-card">
      <figcaption><h3>${service}</h3></figcaption>
      <blockquote><p>${quote}</p></blockquote>
    </figure>`).join('')}</div>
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
    <p>${service?.quiz ? 'Ответьте на несколько вопросов, чтобы обсудить детали.' : 'Укажите тип объекта, город и какие работы нужны. Если есть проект или техническое задание, приложите файл.'}</p>
    <div class="actions">${service ? button(service.action, service.quiz || 'lead', service.slug) : `${button('Запросить смету', 'choose')}${button('Передать проект или ТЗ', 'project', '', 'outline')}`}</div></div>
    <address><span class="contact-phone">Телефон для связи</span><span>Электронная почта</span><span class="contact-region">Кисловодск, Кавказские Минеральные Воды</span></address>
  </div></section>`;
}

function homeHeroLayout(media, { heading = 'h1', worksHref = '#works' } = {}) {
  return `<div class="hero-layout">
      <div class="shell hero-copy"><p class="kicker">КАВКАЗСКИЕ МИНЕРАЛЬНЫЕ ВОДЫ</p><${heading}>Ремонт квартир<br> и строительство<br> <em>под ключ</em></${heading}>
      <p class="hero-intro">Ремонтируем квартиры в новостройках и вторичном жилье. Строим частные дома, базы отдыха, гостиницы и многоквартирные объекты. Монтируем инженерные сети.</p>
      <div class="actions">${button('Запросить смету', 'choose')}<a class="button button-outline" href="${worksHref}">Смотреть работы</a></div></div>
      <figure class="hero-media">
        ${media}
      </figure>
    </div>`;
}

const tileHero = { id: 'hero-tile', title: 'Укладка плитки', file: 'apartment-tile' };

const heroVariants = [
  { id: 'hero-floor', title: 'Укладка деревянного пола', file: 'apartment-floor' },
  tileHero,
  { id: 'hero-door', title: 'Монтаж межкомнатной двери', file: 'apartment-door' }
];

function renovationHeroPhoto(file, { alt = '', priority = false } = {}) {
  const load = priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  return `<img src="./assets/hero/${file}.webp" alt="${alt}" width="2060" height="763" ${load}>`;
}

function heroPreview() {
  return `<div class="shell hero-preview-intro">
    <h1>Варианты первого экрана</h1>
    <nav aria-label="Варианты изображения">${heroVariants.map(({ id, title }, index) => `<a href="#${id}">${index + 1}. ${title}</a>`).join('')}</nav>
  </div>
  ${heroVariants.map(({ id, title, file }, index) => {
    const media = `${renovationHeroPhoto(file, { priority: index === 0 })}
        <figcaption>${index + 1}. ${title}</figcaption>`;
    return `<section class="hero home-hero hero-preview-variant" id="${id}" aria-label="${index + 1}. ${title}">
    ${homeHeroLayout(media, { heading: 'h2', worksHref: `${home}#works` })}
  </section>`;
  }).join('\n  ')}`;
}

function homePage() {
  const media = renovationHeroPhoto(tileHero.file, { alt: 'Мастера укладывают плитку в квартире', priority: true });
  return `<section class="hero home-hero">
    ${homeHeroLayout(media)}
    <div class="shell trust-strip">
      <div><strong>Видно, за что вы платите</strong><span>В смете отдельно показываем работы и материалы.</span></div>
      <div><strong>Допработы согласуем заранее</strong><span>Объясним причину и назовём стоимость до начала.</span></div>
      <div><strong>Платежи по этапам</strong><span>В договоре укажем этапы, сроки и суммы платежей.</span></div>
    </div>
  </section>
  ${servicesSection()}
  ${works(services.map(item => {
    const [file, title, detail] = item.example;
    return { image: [file, title], category: item.nav, href: './' + item.slug + '.html#works', detail };
  }), true)}
  <section class="section process-section" id="process"><div class="shell">
    <div class="section-header"><h2>Как посчитаем стоимость и начнём работы</h2></div>
    <ol class="process-grid">
      <li><h3>Пришлите вводные по объекту</h3><p>Для ремонта укажите город, тип жилья и площадь. Для строительства можно прислать проект или ТЗ. Если проекта пока нет, расскажите, что планируете построить.</p></li>
      <li><h3>Согласуем работы и стоимость</h3><p>Уточним, какие работы нужны, что учесть в расчёте и нужна ли помощь с закупкой материалов.</p></li>
      <li><h3>Заключим договор и согласуем платежи</h3><p>Оплату делим на этапы. Порядок платежей и условия гарантии согласуем по объёму работ. Принимаем наличные и безналичную оплату.</p></li>
    </ol>
    <div class="actions">${button('Передать проект или ТЗ', 'project')}${button('Запросить смету', 'choose', '', 'outline')}</div>
  </div></section>
  ${reviews()}
  ${faq([
    ['Какие данные нужны для расчёта?', 'Укажите город, тип объекта, площадь и нужные работы. Для строительства и инженерных сетей пригодятся проект, схема или техническое задание.'],
    ['Можно ли обратиться с готовым проектом?', 'Да. Нажмите «Передать проект или ТЗ» и приложите файл. Укажите, какой объём работ нужно оценить.'],
    ['Поможете с закупкой материалов?', 'Да. Обсудим, какие материалы нужны и какую часть закупки Вы хотите нам поручить.'],
    ['Какие условия оплаты и гарантии?', 'Работаем по договору с поэтапной оплатой. Принимаем наличную и безналичную оплату. Условия гарантии согласуем по Вашему объёму работ.']
  ])}`;
}

function scopeSection(title, scope) {
  return `<section class="section scope-section"><div class="shell"><div class="section-header"><h2>${title}</h2></div>
    <div class="scope-grid">${scope.map(([heading, copy]) => `<article><h3>${heading}</h3><p>${copy}</p></article>`).join('')}</div></div></section>`;
}

function detailedServiceSections(item) {
  const { detail, slug, quiz } = item;
  return `<section class="section scenarios-section" id="scenarios"><div class="shell">
    <div class="section-header"><h2>${detail.scenarioTitle}</h2></div>
    <div class="scope-grid scenario-grid">${detail.scenarios.map(([scenario, title, copy, action]) => `<article>
      <h3>${title}</h3><p>${copy}</p>
      ${button(action, quiz, slug, 'outline', scenario)}
    </article>`).join('')}</div>
  </div></section>
  ${scopeSection(detail.scopeTitle, detail.scope)}
  ${works(item.images.map(image => ({ image, detail: image[0] === item.example[0] ? item.example[2] : '' })))}
  ${reviews(slug)}
  <section class="section process-section" id="process"><div class="shell">
    <div class="section-header"><h2>${detail.processTitle}</h2></div>
    <ol class="process-grid">${detail.process.map(([title, copy]) => `<li><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
  </div></section>
  <section class="section service-estimate"><div class="shell estimate-layout"><div><h2>${detail.estimateTitle}</h2><p>${detail.estimateCopy}</p></div>
    <div class="actions">${button(item.action, quiz, slug)}${detail.projectAction ? button(detail.projectAction, 'project', slug, 'outline') : ''}</div></div></section>
  ${faq(item.faq)}`;
}

function servicePage(item) {
  return `<section class="hero service-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${home}">Главная</a><span aria-hidden="true">/</span><a href="${home}#services">Услуги</a><span aria-hidden="true">/</span><span aria-current="page">${item.nav}</span></nav>
    <div class="hero-layout"><div class="hero-copy"><p class="kicker">КАВКАЗСКИЕ МИНЕРАЛЬНЫЕ ВОДЫ</p><h1>${item.title}</h1>
    <p class="hero-intro">${item.intro}</p>${item.detail ? `<p class="service-offer">${item.detail.offer}</p>` : ''}<div class="actions">${button(item.action, item.quiz || 'lead', item.slug)}${item.detail?.projectAction ? button(item.detail.projectAction, 'project', item.slug, 'outline') : '<a class="button button-outline" href="#works">Смотреть работы</a>'}</div>${item.detail?.projectAction ? '<a class="service-works-link" href="#works">Смотреть работы</a>' : ''}</div>
    <figure class="hero-media">${photo(item.images[0], { priority: true })}</figure></div></div></section>
    ${item.detail ? detailedServiceSections(item) : `${scopeSection('Что можно заказать', item.scope)}
    ${works(item.images.map(image => ({ image })))}
    <section class="section service-estimate"><div class="shell estimate-layout"><div><p class="kicker">СТОИМОСТЬ</p><h2>Расчёт по Вашему объекту</h2><p>Стоимость согласуем по объёму работ. Оплату можно разбить на этапы.</p></div>
    ${button(item.action, item.quiz || 'lead', item.slug)}</div></section>
    ${faq(item.faq)}
    <div class="shell review-link"><a href="${home}#reviews">Отзывы о работе команды</a></div>`}`;
}

function page(service, { preview = false } = {}) {
  const title = preview ? 'Варианты первого экрана | DART' : service ? `${service.title} на Кавминводах | DART` : 'DART — ремонт и строительство на Кавминводах';
  const mainContent = preview ? heroPreview() : `${service ? servicePage(service) : homePage()}${contact(service)}`;
  const styleVersion = preview ? 'hero-preview' : !service || service.detail ? 'service-journeys' : 'home-detail';
  return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="${service?.intro || 'DART. Ремонт квартир, строительство домов и коммерческих объектов, инженерные коммуникации на Кавказских Минеральных Водах.'}">
<title>${title}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="./style.css?v=${styleVersion}"><script defer src="./interactive.js?v=service-journeys"></script>
</head><body>
${header(service, preview)}
<main id="content">${mainContent}</main>
<footer class="site-footer"><div class="shell footer-layout"><a class="wordmark" href="${home}" aria-label="DART — главная"><span class="brand-mark" aria-hidden="true"></span>DART</a><span>Ремонт и строительство на Кавминводах</span><a href="${home}#services">Услуги</a><a href="${home}#contacts">Контакты</a></div></footer>
<dialog id="request-dialog" aria-label="Заявка на проект"><div class="dialog-layout"><button type="button" class="dialog-close" aria-label="Закрыть">×</button><div id="request-content"></div></div></dialog>
</body></html>\n`;
}

await mkdir(root, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', root), page()),
  writeFile(new URL('hero-variants.html', root), page(undefined, { preview: true })),
  ...services.map(item => writeFile(new URL(item.slug + '.html', root), page(item)))
]);
console.log(`Generated ${services.length + 2} pages in ${fileURLToPath(root)}`);
