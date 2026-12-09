const quiz = {
  repair: {
    name: 'Ремонт квартиры',
    entry: 'Какой ремонт планируете?',
    scenarios: {
      new: { label: 'Ремонт в новостройке', photo: 'quiz-apartment-new', question: ['Какую отделку сделал застройщик?', ['Без отделки', 'Предчистовая отделка', 'Чистовая отделка', 'Пока не знаю']] },
      secondary: { label: 'Ремонт во вторичном жилье', photo: 'quiz-apartment-secondary', question: ['Какой объём работ нужен?', ['Вся квартира', 'Одна жилая комната', 'Кухня или санузел', 'Несколько помещений', 'Отдельные работы']] },
      rental: {
        label: 'Подготовка квартиры под сдачу',
        photo: 'living-room-768',
        question: ['Что нужно сделать перед сдачей?', ['Отделать квартиру в новостройке', 'Освежить существующую отделку', 'Сделать ремонт с демонтажом', 'Нужна помощь с оценкой']],
        timing: ['К какому сроку квартира нужна под сдачу?', ['В течение двух месяцев', 'Через 2–4 месяца', 'Позже', 'Точной даты пока нет']]
      }
    },
    questions: [
      ['Какую площадь нужно отремонтировать?', ['До 20 м²', '21–40 м²', '41–70 м²', '71–100 м²', 'Больше 100 м²', 'Пока не знаю']],
      ['Когда хотите начать ремонт?', ['В ближайший месяц', 'Через 1–3 месяца', 'Позже', 'Пока определяюсь']]
    ]
  },
  house: {
    name: 'Строительство дома',
    entry: 'На каком этапе вы сейчас?',
    scenarios: {
      project: { label: 'Есть участок и готовый проект', photo: 'cottage', question: ['До какой стадии нужно построить дом?', ['Коробка', 'Тёплый контур с окнами и дверями', 'Дом с коммуникациями и отделкой', 'Только отдельный этап', 'Хочу сравнить варианты']] },
      plot: { label: 'Участок есть, проект ещё не готов', photo: 'quiz-site-ready', question: ['В чём нужна помощь на старте?', ['Обсудить планировку и площадь', 'Оценить участок, подъезд и коммуникации', 'Доработать эскиз до проекта', 'Сначала обсудить бюджет']] },
      looking: { label: 'Ещё выбираю участок', photo: 'quiz-site-search', question: ['Как продвигается поиск участка?', ['Есть участок на примете', 'Выбрал район и ищу участок', 'Хочу понять бюджет до покупки', 'Только начинаю выбирать']] }
    },
    questions: [
      ['Какую площадь дома планируете?', ['До 100 м²', '101–150 м²', '151–250 м²', 'Больше 250 м²', 'Пока не знаю']],
      ['Когда хотите начать строительство?', ['В ближайшие три месяца', 'Через 3–6 месяцев', 'Позже', 'Пока определяюсь']]
    ]
  }
};

const serviceNames = {
  'remont-kvartir': 'Ремонт квартир',
  'chastnye-doma': 'Частные дома',
  'turizm-i-biznes': 'Туризм и бизнес',
  'krupnoe-stroitelstvo': 'Крупные объекты',
  'inzhenernye-seti': 'Инженерные сети'
};

const serviceBriefs = {
  'turizm-i-biznes': {
    heading: 'Обсудить строительство для бизнеса',
    intro: 'Укажите объект и что должно быть готово к открытию. По этим данным уточним состав первой очереди.',
    scenarioLabel: 'Какой объект планируете?',
    description: 'Какие работы нужны к открытию?',
    attachment: 'План участка, эскиз или ТЗ (если есть)',
    scenarios: {
      resort: {
        label: 'База отдыха и гостевые дома',
        fields: [
          ['stage', 'На каком этапе проект?', ['Есть участок', 'Есть эскиз или проект', 'Уже строим', 'Расширяем действующую базу']],
          ['scale', 'Сколько домиков в первой очереди?', 'Например, 4 гостевых дома'],
          ['timing', 'Когда хотите принять первых гостей?', 'Например, к летнему сезону']
        ]
      },
      hotel: {
        label: 'Гостиница или гостиничный комплекс',
        fields: [
          ['stage', 'Что планируете?', ['Строительство с нуля', 'Достройка объекта', 'Расширение или работы в действующей гостинице']],
          ['zone', 'В каком корпусе или зоне нужны работы?', 'Например, второй корпус на 12 номеров'],
          ['timing', 'К какому сроку объект должен быть готов?', 'Например, к началу сезона']
        ]
      },
      restaurant: {
        label: 'Ресторан',
        fields: [
          ['stage', 'В каком состоянии помещение?', ['Строим с нуля', 'Есть помещение под открытие', 'Ресторан уже работает']],
          ['zone', 'Какие зоны нужно подготовить?', 'Например, зал, кухня и терраса'],
          ['timing', 'Когда планируете открытие?', 'Укажите дату или ориентир']
        ]
      }
    }
  },
  'krupnoe-stroitelstvo': {
    heading: 'Передать проект или ТЗ',
    intro: 'Пришлите ведомость или кратко опишите этап. По этим данным уточним объём и условия выхода.',
    scenarioLabel: 'Какой подряд рассматриваете?',
    description: 'Какой объём работ нужно оценить?',
    attachment: 'ТЗ, ведомость объёмов или раздел проекта (если есть)',
    scenarios: {
      housing: {
        label: 'Этап строительства ЖК или апартаментов',
        fields: [
          ['zone', 'Какой корпус или секция?', 'Например, корпус 2, секции 1–3'],
          ['stage', 'На каком этапе объект?', ['Готовим объект к работам', 'Строим', 'Работаем на уже введённом объекте']],
          ['timing', 'Когда подрядчик должен выйти на объект?', 'Укажите дату или период']
        ]
      },
      institution: {
        label: 'Работы в гостинице или санатории',
        fields: [
          ['zone', 'В каком корпусе или зоне нужны работы?', 'Например, корпус 3, этажи 2–4'],
          ['access', 'Есть ограничения по доступу или шуму?', 'Например, работы только в дневное время'],
          ['timing', 'В какой период можно работать?', 'Укажите даты или ориентир']
        ]
      },
      contractor: {
        label: 'Отдельный объём для генподрядчика',
        fields: [
          ['work', 'Какой этап хотите передать?', 'Например, отделка мест общего пользования'],
          ['supply', 'Кто обеспечивает материалы и технику?', ['Заказчик', 'Подрядчик', 'Часть заказчик, часть подрядчик', 'Ещё обсуждается']],
          ['timing', 'Когда нужно выйти на площадку?', 'Укажите дату или период']
        ]
      }
    }
  },
  'inzhenernye-seti': {
    heading: 'Обсудить инженерные работы',
    intro: 'Для первого разговора подойдут фото, схема или описание. По ним уточним границы монтажа и исходные данные для сметы.',
    scenarioLabel: 'Какие работы вам нужны?',
    description: 'Какие ещё работы или условия нужно учесть?',
    attachment: 'Схема, фото или раздел проекта (если есть)',
    scenarios: {
      pipes: {
        label: 'Прокладка труб на участке',
        fields: [
          ['system', 'Для чего нужен трубопровод?', 'Например, подать воду от колодца к дому'],
          ['route', 'Откуда и куда проложить трубы?', 'Укажите точки начала и конца'],
          ['length', 'Какая примерная длина трассы?', 'Например, 25 м']
        ]
      },
      heating: {
        label: 'Отопление или тёплый пол',
        fields: [
          ['system', 'Что нужно смонтировать?', ['Отопление с радиаторами', 'Тёплый пол', 'Отопление и тёплый пол', 'Хочу обсудить варианты']],
          ['stage', 'Какой монтаж нужен?', ['Новая система', 'Замена существующей системы', 'Расширение системы']],
          ['area', 'Какая площадь отапливается?', 'Например, 95 м²']
        ]
      },
      'system-project': {
        label: 'Монтаж по проекту',
        fields: [
          ['system', 'Какой раздел проекта нужно выполнить?', 'Например, отопление первого этажа'],
          ['stage', 'Что уже готово на объекте?', 'Например, есть ввод и выводы под радиаторы'],
          ['handoff', 'Какие проверки нужны при сдаче?', 'Например, опрессовка перед закрытием труб']
        ]
      }
    }
  }
};

const nav = document.getElementById('site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const submenu = document.querySelector('.services-menu');
const dialog = document.getElementById('request-dialog');
const demoNote = `<p class="dialog-note">Это демоформа. Для заявки <a href="tel:${dialog.dataset.tel}">позвоните</a> или <a href="mailto:${dialog.dataset.email}">напишите на почту</a>.</p>`;
const maxContactLink = `<a href="${dialog.dataset.max}" target="_blank" rel="noopener noreferrer">напишите в MAX</a>`;
const serviceChoices = [
  ['repair', 'remont-kvartir', 'Ремонт квартиры', 'living-room-768'],
  ['house', 'chastnye-doma', 'Частный дом', 'cottage'],
  ['brief', 'turizm-i-biznes', 'Туризм и бизнес', 'modular-cabins-768'],
  ['brief', 'krupnoe-stroitelstvo', 'Крупный объект', 'large-residential-768'],
  ['brief', 'inzhenernye-seti', 'Инженерные сети', 'floor-heating-768']
];
const attachmentExtensions = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'dwg', 'jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'];
const attachmentLimitMiB = 10;

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  if (!open) submenu.open = false;
}

menuToggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (!event.target.closest('.main-nav, .menu-toggle')) setMenu(false);
  if (!submenu.contains(event.target)) submenu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || dialog.open) return;
  if (submenu.open) {
    submenu.open = false;
    submenu.querySelector('summary').focus();
  } else if (nav.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

function createRequestFlow(content, inlineRoute = null) {
  let state;
  let rendered = false;
  const prefix = inlineRoute ? 'inline' : 'request';
  const headingTag = inlineRoute ? 'h3' : 'h2';

  function heading(text) {
    return `<${headingTag} id="${prefix}-heading" tabindex="-1">${text}</${headingTag}>`;
  }

  function setScreen(markup) {
    content.innerHTML = markup;
    if (inlineRoute ? rendered : dialog.open) focusHeading();
    rendered = true;
  }

  function focusHeading() {
    const title = content.querySelector('#' + prefix + '-heading');
    title.focus({ preventScroll: true });
    if (inlineRoute) {
      const rect = title.getBoundingClientRect();
      const headerHeight = document.querySelector('.site-header').offsetHeight;
      if (rect.top < headerHeight + 12 || rect.bottom > window.innerHeight - 80) {
        content.scrollIntoView({ block: 'start' });
      }
    } else {
      dialog.scrollTop = 0;
    }
  }

  function backButton() {
    return '<button class="button button-back" type="button" data-back>Назад</button>';
  }

  function choiceImage(file) {
    return `<img src="./assets/projects/${file}.webp" alt="" width="256" height="144" loading="lazy" decoding="async">`;
  }

  function renderChooser() {
    setScreen(`${heading('Что вы планируете?')}
      <div class="dialog-choices${inlineRoute ? ' quiz-service-choices' : ''}">${serviceChoices.map(([mode, slug, label, file]) => `<button type="button" data-choose="${mode}" data-service="${slug}">
        ${inlineRoute ? choiceImage(file) : ''}<span>${label}</span></button>`).join('')}
      <button type="button" data-choose="project">Передать проект или ТЗ</button></div>`);
  }

  function progress(label, step, total) {
    return `<p class="kicker">${label} · ${step} из ${total}</p>
      <div class="progress-track" aria-hidden="true"><span style="width:${step / total * 100}%"></span></div>`;
  }

  function questionsForQuiz() {
    const { entry, scenarios, questions } = quiz[state.mode];
    const [area, timing] = questions;
    const scenario = scenarios[state.scenario];
    return [[entry, Object.values(scenarios).map(item => item.label)], scenario?.question, area, scenario?.timing ?? timing];
  }

  function renderQuestion() {
    const { name, scenarios } = quiz[state.mode];
    const questions = questionsForQuiz();
    const [question, options] = questions[state.step];
    const selected = state.answers[state.step];
    const photos = inlineRoute && state.step === 0 ? Object.values(scenarios).map(item => item.photo) : null;
    const back = state.step > 0 || state.fromChoice ? backButton() : '';
    const next = inlineRoute ? '' : `<button class="button button-primary" type="submit">${state.step === questions.length - 1 ? 'К контактам' : 'Продолжить'}</button>`;
    const tag = inlineRoute ? 'div' : 'form';
    setScreen(`${progress(name, state.step + 1, questions.length + Number(Boolean(inlineRoute)))}
      <${tag}${inlineRoute ? '' : ' data-flow-form="quiz"'}>${heading(question)}
      <div class="dialog-choices${photos ? ' quiz-photo-choices' : ''}" role="group" aria-label="Варианты ответа">
      ${options.map((option, index) => `<button type="button" data-option="${index}" aria-pressed="${selected === option}">${photos ? `${choiceImage(photos[index])}<span>${option}</span>` : option}</button>`).join('')}
      </div>${inlineRoute ? '' : '<p class="dialog-status" role="status"></p>'}
      ${back || next ? `<div class="dialog-actions">${back}${next}</div>` : ''}</${tag}>`);
  }

  function advanceQuiz() {
    state.step++;
    if (state.step === questionsForQuiz().length) renderQuizContact();
    else renderQuestion();
  }

  function attachmentField(label) {
    return `<label>${label}<input type="file" name="attachment" aria-describedby="${prefix}-attachment-hint" accept="${attachmentExtensions.map(extension => '.' + extension).join(',')}">
      <small id="${prefix}-attachment-hint">PDF, Word, Excel, DWG или фото. Один файл до ${attachmentLimitMiB} МБ. Уберите из файла паспортные и платёжные данные и лишние сведения о других людях.</small></label>`;
  }

  function contactFields(includeName = true) {
    return `<label>Телефон или электронная почта<input name="contact" maxlength="140" required></label>${includeName
      ? '<label>Имя (необязательно)<input name="name" autocomplete="given-name" maxlength="100"></label>' : ''}`;
  }

  function consentField() {
    return `<div class="form-consent">
      <input type="checkbox" id="${prefix}-consent" name="personalDataConsent" value="${dialog.dataset.consentVersion}" aria-describedby="${prefix}-privacy-links" required>
      <div>
        <label for="${prefix}-consent">Даю согласие на обработку персональных данных</label>
        <p id="${prefix}-privacy-links"><a href="./consent.html" target="_blank" rel="noopener noreferrer">Текст согласия</a> <a href="./privacy.html" target="_blank" rel="noopener noreferrer">Политика обработки персональных данных</a></p>
      </div>
    </div>`;
  }

  function renderQuizContact() {
    const quizProgress = inlineRoute ? progress(quiz[state.mode].name, state.step + 1, state.step + 1) : '';
    setScreen(`${quizProgress}${heading('Как с вами связаться?')}
      <p class="dialog-note">Это демо. Для заявки ${maxContactLink}.</p>
      <form data-flow-form="request" method="dialog"><div class="dialog-fields">${contactFields(false)}</div>
      ${consentField()}
      <div class="dialog-actions">
        ${backButton()}
        <button class="button button-primary" type="submit">Посмотреть ответы</button>
      </div></form>`);
    restoreFields(content.querySelector('[data-flow-form=request]'));
  }

  function renderProjectForm() {
    const serviceField = `<label>Вид работ<select name="service" required><option value="">Выберите направление</option>
          ${Object.values(serviceNames).map(name => `<option>${name}</option>`).join('')}
          <option>Другое</option></select></label>`;
    setScreen(`${heading('Передать проект или ТЗ')}
      ${state.service ? `<p>${serviceNames[state.service]}</p>` : ''}
      ${demoNote}
      <p>Приложите файл или кратко опишите, какие работы нужны.</p>
      <form data-flow-form="request" method="dialog"><div class="dialog-fields">
        ${state.service ? '' : serviceField}
        <label>Город или населённый пункт<input name="city" maxlength="120" required></label>
        ${attachmentField('Проект, ТЗ или ведомость (если есть)')}
        <label>Какой объём работ нужно оценить?<textarea name="description" rows="3" maxlength="1600"></textarea></label>
        ${contactFields()}
      </div>${consentField()}<div class="dialog-actions">
        ${state.fromChoice ? backButton() : ''}
        <button class="button button-primary" type="submit">Проверить заявку</button>
      </div></form>`);
    restoreFields(content.querySelector('[data-flow-form=request]'));
  }

  function restoreFields(form) {
    for (const [field, value] of Object.entries(state.fields)) {
      const input = form.elements.namedItem(field);
      if (!input || input.type === 'hidden' || input.type === 'checkbox') continue;
      if (value instanceof File) {
        if (!value.name) continue;
        const transfer = new DataTransfer();
        transfer.items.add(value);
        input.files = transfer.files;
        validateAttachment(input);
      } else {
        input.value = value;
      }
    }
  }

  function briefScenario(form) {
    return serviceBriefs[state.service].scenarios[form.elements.scenario.value];
  }

  function renderBriefFields(form) {
    const fields = briefScenario(form)?.fields || [];
    form.querySelector('.brief-options').hidden = !fields.length;
    form.querySelector('.brief-fields').innerHTML = fields.map(([name, label, values]) => {
      const control = Array.isArray(values)
        ? `<select name="${name}"><option value="">Выберите, если известно</option>${values.map(value => `<option>${value}</option>`).join('')}</select>`
        : `<input name="${name}" placeholder="${values}" maxlength="180">`;
      return `<label>${label}${control}</label>`;
    }).join('');
  }

  function renderBriefQuestion() {
    const brief = serviceBriefs[state.service];
    setScreen(`${progress(serviceNames[state.service], 1, 2)}
      ${heading(brief.scenarioLabel)}
        <div class="dialog-choices" role="group" aria-label="Варианты ответа">
          ${Object.entries(brief.scenarios).map(([id, item]) => `<button type="button" data-brief-option="${id}" aria-pressed="${id === state.scenario}">${item.label}</button>`).join('')}
        </div>
      ${state.fromChoice ? `<div class="dialog-actions">${backButton()}</div>` : ''}`);
  }

  function renderBriefForm(scenario) {
    const brief = serviceBriefs[state.service];
    const scenarioField = inlineRoute
      ? `<input type="hidden" name="scenario" value="${scenario}">`
      : `<label>${brief.scenarioLabel}<select name="scenario" required><option value="">Выберите вариант</option>
          ${Object.entries(brief.scenarios).map(([id, item]) => `<option value="${id}"${id === scenario ? ' selected' : ''}>${item.label}</option>`).join('')}
        </select></label>`;
    setScreen(`${inlineRoute ? progress(serviceNames[state.service], 2, 2) : ''}${heading(brief.heading)}
      ${inlineRoute ? `<p class="quiz-selected">${brief.scenarios[scenario].label}</p>` : ''}
      <p>${brief.intro}</p>
      ${demoNote}
      <form data-flow-form="request" method="dialog"><div class="dialog-fields">
        ${scenarioField}
        <label>Город или населённый пункт<input name="city" maxlength="120" required></label>
        ${attachmentField(brief.attachment)}
        <label>${brief.description}<textarea name="description" rows="3" maxlength="1600"></textarea></label>
        ${contactFields()}
        <details class="brief-options"><summary>Уточнить детали объекта (необязательно)</summary><div class="brief-fields"></div></details>
      </div>${consentField()}<div class="dialog-actions">
        ${state.fromChoice || inlineRoute ? backButton() : ''}
        <button class="button button-primary" type="submit">Проверить заявку</button>
      </div></form>`);
    const form = content.querySelector('[data-flow-form=request]');
    renderBriefFields(form);
    restoreFields(form);
  }

  function renderDone(form) {
    const isQuiz = Boolean(quiz[state.mode]);
    const answers = [...state.answers];
    const city = form.elements.city?.value.trim();
    if (state.mode === 'brief') {
      const scenario = briefScenario(form);
      answers.push(serviceNames[state.service], scenario.label, city);
      for (const [name, label] of scenario.fields) {
        const value = form.elements.namedItem(name).value.trim();
        if (value) answers.push(`${label} ${value}`);
      }
    } else {
      if (state.mode === 'project') answers.push(serviceNames[state.service] || form.elements.service.value);
      if (city) answers.push(city);
    }
    const attachment = form.elements.attachment?.files[0];
    if (attachment) answers.push(`Файл — ${attachment.name}`);
    setScreen(`${heading(isQuiz ? 'Ваши ответы' : 'Форма заполнена')}
      <p>Это прототип. Данные не отправлены. Для заявки ${isQuiz ? maxContactLink : 'свяжитесь с DART напрямую'}.</p>
      ${answers.length ? '<ul class="request-summary"></ul>' : ''}
      ${isQuiz ? '' : `<p class="dialog-contacts"><a href="tel:${dialog.dataset.tel}">${dialog.dataset.phone}</a><a href="mailto:${dialog.dataset.email}">${dialog.dataset.email}</a></p>`}
      <div class="dialog-actions"><button class="button button-primary" type="button" data-done>${inlineRoute ? 'Начать заново' : 'Готово'}</button></div>`);
    const summary = content.querySelector('.request-summary');
    for (const answer of answers) {
      const item = document.createElement('li');
      item.textContent = answer;
      summary.append(item);
    }
  }

  function start(mode, { service = '', scenario = '', fromChoice = false } = {}) {
    const selected = quiz[mode]?.scenarios[scenario];
    state = { mode, service, fromChoice, scenario: selected ? scenario : '', step: selected ? 1 : 0, answers: selected ? [selected.label] : [], fields: {} };
    if (mode === 'choose') renderChooser();
    else if (quiz[mode]) renderQuestion();
    else if (mode === 'brief' && inlineRoute) renderBriefQuestion();
    else if (mode === 'brief') renderBriefForm(scenario);
    else renderProjectForm();
  }

  content.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.hasAttribute('data-done')) {
      if (inlineRoute) start(inlineRoute.mode, inlineRoute);
      else dialog.close();
    } else if (target.hasAttribute('data-choose')) {
      start(target.dataset.choose, { service: target.dataset.service, fromChoice: true });
    } else if (target.matches('[data-option], [data-brief-option]')) {
      if (target.hasAttribute('data-brief-option')) {
        const scenario = target.dataset.briefOption;
        if (state.scenario !== scenario) {
          const previous = serviceBriefs[state.service].scenarios[state.scenario];
          for (const [name] of previous?.fields || []) delete state.fields[name];
        }
        state.scenario = scenario;
      } else {
        const optionIndex = Number(target.dataset.option);
        if (state.step === 0) {
          const scenario = Object.keys(quiz[state.mode].scenarios)[optionIndex];
          if (state.scenario !== scenario) state.answers.length = 0;
          state.scenario = scenario;
        }
        state.answers[state.step] = questionsForQuiz()[state.step][1][optionIndex];
      }
      if (inlineRoute) {
        if (state.mode === 'brief') renderBriefForm(state.scenario);
        else advanceQuiz();
        return;
      }
      for (const button of content.querySelectorAll('[data-option]')) {
        button.setAttribute('aria-pressed', String(button === target));
      }
      content.querySelector('.dialog-status').textContent = '';
    } else if (target.hasAttribute('data-back')) {
      const form = content.querySelector('[data-flow-form=request]');
      if (form) state.fields = Object.fromEntries(new FormData(form));
      if (quiz[state.mode] && state.step > 0) {
        state.step--;
        renderQuestion();
      } else if (inlineRoute && state.mode === 'brief' && form) {
        renderBriefQuestion();
      } else {
        renderChooser();
      }
    }
  });

  content.addEventListener('input', event => {
    if (['contact', 'name', 'city', 'description'].includes(event.target.name)) {
      event.target.setCustomValidity('');
    }
    if (event.target.closest('.brief-options')) {
      event.target.form.elements.description.setCustomValidity('');
    }
  });

  function validateAttachment(input) {
    const file = input.files[0];
    const extension = file?.name.split('.').pop().toLowerCase();
    let message = '';
    if (file && !attachmentExtensions.includes(extension)) {
      message = 'Выберите файл одного из форматов, указанных под полем.';
    } else if (file && file.size > attachmentLimitMiB * 1024 * 1024) {
      message = `Выберите файл размером до ${attachmentLimitMiB} МБ.`;
    } else if (file && !file.size) {
      message = 'Файл пуст. Выберите другой файл.';
    }
    input.setCustomValidity(message);
  }

  content.addEventListener('change', event => {
    if (event.target.name === 'attachment') {
      validateAttachment(event.target);
      event.target.form.elements.description.setCustomValidity('');
      event.target.reportValidity();
    }
    if (state?.mode === 'brief' && event.target.name === 'scenario') {
      const form = event.target.form;
      form.elements.description.setCustomValidity('');
      renderBriefFields(form);
    }
  });

  content.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    if (form.dataset.flowForm === 'quiz') {
      if (!state.answers[state.step]) {
        content.querySelector('.dialog-status').textContent = 'Выберите один вариант.';
        content.querySelector('[data-option]').focus();
        return;
      }
      advanceQuiz();
      return;
    }
    for (const field of form.querySelectorAll('input[required]:not([name="contact"]), textarea[required]')) {
      field.setCustomValidity(field.value.trim() ? '' : 'Заполните это поле.');
    }
    if (state.mode === 'project' || state.mode === 'brief') {
      const description = form.elements.description;
      const scenario = state.mode === 'brief' && briefScenario(form);
      const hasScenarioDetails = scenario && scenario.fields.some(([name]) => form.elements.namedItem(name).value.trim());
      const hasDetails = description.value.trim() || form.elements.attachment.files.length || hasScenarioDetails;
      const missingDetails = scenario
        ? 'Опишите задачу, приложите файл или заполните детали объекта.'
        : 'Приложите файл или кратко опишите задачу.';
      description.setCustomValidity(hasDetails ? '' : missingDetails);
    }
    const contactField = form.elements.contact;
    const contactValue = contactField.value.trim();
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
    const phone = /^[+\d\s()-]+$/.test(contactValue) && /^\d{10,15}$/.test(contactValue.replace(/\D/g, ''));
    contactField.setCustomValidity(email || phone ? '' : 'Введите телефон или электронную почту.');
    if (form.reportValidity()) renderDone(form);
  });

  return {
    start,
    focusHeading,
    clear() {
      content.replaceChildren();
      state = null;
    }
  };
}

const modalFlow = createRequestFlow(document.getElementById('request-content'));
const inlinePanel = document.querySelector('[data-inline-mode]');
if (inlinePanel) {
  const route = { mode: inlinePanel.dataset.inlineMode, service: inlinePanel.dataset.service };
  createRequestFlow(inlinePanel, route).start(route.mode, route);
}

let opener;
document.addEventListener('click', event => {
  const target = event.target.closest('button[data-open]');
  if (!target) return;
  opener = target;
  modalFlow.start(target.dataset.open, { service: target.dataset.service, scenario: target.dataset.scenario });
  dialog.showModal();
  modalFlow.focusHeading();
});

dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  modalFlow.clear();
  opener?.focus();
});
