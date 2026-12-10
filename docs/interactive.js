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
    scenarioLabel: 'Какой объект планируете?',
    scenarios: {
      resort: 'База отдыха и гостевые дома',
      hotel: 'Гостиница или гостиничный комплекс',
      restaurant: 'Ресторан'
    }
  },
  'krupnoe-stroitelstvo': {
    heading: 'Передать проект или ТЗ',
    scenarioLabel: 'Какой подряд рассматриваете?',
    scenarios: {
      housing: 'Этап строительства ЖК или апартаментов',
      institution: 'Работы в гостинице или санатории',
      contractor: 'Отдельный объём для генподрядчика'
    }
  },
  'inzhenernye-seti': {
    heading: 'Обсудить инженерные работы',
    scenarioLabel: 'Какие работы вам нужны?',
    scenarios: {
      pipes: 'Прокладка труб на участке',
      heating: 'Отопление или тёплый пол',
      'system-project': 'Монтаж по проекту'
    }
  }
};

const nav = document.getElementById('site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const submenu = document.querySelector('.services-menu');
const dialog = document.getElementById('request-dialog');
const leadEndpoint = location.protocol === 'https:' ? dialog.dataset.leadEndpoint : '';
const maxContactLink = `<a href="${dialog.dataset.max}" target="_blank" rel="noopener noreferrer">напишите в MAX</a>`;
const serviceChoices = [
  ['repair', 'remont-kvartir', 'Ремонт квартиры', 'living-room-768'],
  ['house', 'chastnye-doma', 'Частный дом', 'cottage'],
  ['brief', 'turizm-i-biznes', 'Туризм и бизнес', 'modular-cabins-768'],
  ['brief', 'krupnoe-stroitelstvo', 'Крупный объект', 'large-residential-768'],
  ['brief', 'inzhenernye-seti', 'Инженерные сети', 'floor-heating-768']
];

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
    if (state.step === questionsForQuiz().length) renderContact();
    else renderQuestion();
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

  function renderContact() {
    const quizName = quiz[state.mode]?.name;
    const brief = state.mode === 'brief' ? serviceBriefs[state.service] : null;
    const title = state.mode === 'project' ? 'Передать проект или ТЗ' : brief?.heading || 'Как с вами связаться?';
    const selection = brief?.scenarios[state.scenario];
    const label = quizName || serviceNames[state.service];
    const step = quizName ? state.step + 1 : 2;
    const progressBar = inlineRoute && label ? progress(label, step, step) : '';
    const back = quizName || state.fromChoice || (inlineRoute && brief);
    const canShareFile = state.mode === 'project' || state.service === 'krupnoe-stroitelstvo' || state.scenario === 'system-project';
    const note = canShareFile ? `Чтобы прислать файл, ${maxContactLink}.` : `Можно также ${maxContactLink}.`;

    setScreen(`${progressBar}${heading(title)}
      ${selection ? `<p class="quiz-selected">${selection}</p>` : ''}
      <p class="dialog-note">${leadEndpoint ? note : `Это демо. ${note}`}</p>
      <form data-flow-form="request" method="dialog">
        <div class="dialog-fields">
          <label>Имя (необязательно)<input name="name" autocomplete="given-name" maxlength="100"></label>
          <label>Номер телефона<input type="tel" name="phone" autocomplete="tel" maxlength="32" required></label>
        </div>
        ${consentField()}
        <div class="dialog-actions">
          ${back ? backButton() : ''}
          <button class="button button-primary" type="submit">${leadEndpoint ? 'Отправить заявку' : quizName ? 'Посмотреть ответы' : 'Проверить заявку'}</button>
        </div>
        <p class="dialog-status" role="status"></p>
      </form>`);
    const fields = content.querySelector('[data-flow-form=request]').elements;
    fields.name.value = state.name;
    fields.phone.value = state.phone;
  }

  function renderBriefQuestion() {
    const brief = serviceBriefs[state.service];
    setScreen(`${progress(serviceNames[state.service], 1, 2)}
      ${heading(brief.scenarioLabel)}
        <div class="dialog-choices" role="group" aria-label="Варианты ответа">
          ${Object.entries(brief.scenarios).map(([id, label]) => `<button type="button" data-brief-option="${id}" aria-pressed="${id === state.scenario}">${label}</button>`).join('')}
        </div>
      ${state.fromChoice ? `<div class="dialog-actions">${backButton()}</div>` : ''}`);
  }

  function renderDone() {
    const isQuiz = Boolean(quiz[state.mode]);
    const answers = [...state.answers];
    if (!isQuiz && state.service) answers.push(serviceNames[state.service]);
    const scenario = serviceBriefs[state.service]?.scenarios[state.scenario];
    if (state.mode === 'brief' && scenario) answers.push(scenario);

    const title = leadEndpoint ? 'Заявка принята' : isQuiz ? 'Ваши ответы' : 'Форма заполнена';
    const result = leadEndpoint ? 'Свяжемся с вами по указанному номеру.' : `Это прототип. Данные не отправлены. Для заявки ${maxContactLink}.`;
    setScreen(`${heading(title)}
      <p>${result}</p>
      ${answers.length ? '<ul class="request-summary"></ul>' : ''}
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
    state = {
      mode, service, fromChoice,
      scenario: selected || serviceBriefs[service]?.scenarios[scenario] ? scenario : '',
      step: selected ? 1 : 0,
      answers: selected ? [selected.label] : [],
      name: '',
      phone: ''
    };
    if (mode === 'choose') renderChooser();
    else if (quiz[mode]) renderQuestion();
    else if (mode === 'brief' && inlineRoute) renderBriefQuestion();
    else renderContact();
  }

  content.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.hasAttribute('data-done')) {
      if (inlineRoute) start(inlineRoute.mode, inlineRoute);
      else dialog.close();
    } else if (target.hasAttribute('data-choose')) {
      start(target.dataset.choose, { service: target.dataset.service, fromChoice: true });
    } else if (target.hasAttribute('data-brief-option')) {
      state.scenario = target.dataset.briefOption;
      renderContact();
    } else if (target.hasAttribute('data-option')) {
      const optionIndex = Number(target.dataset.option);
      if (state.step === 0) {
        const scenario = Object.keys(quiz[state.mode].scenarios)[optionIndex];
        if (state.scenario !== scenario) state.answers.length = 0;
        state.scenario = scenario;
      }
      state.answers[state.step] = questionsForQuiz()[state.step][1][optionIndex];
      if (inlineRoute) {
        advanceQuiz();
        return;
      }
      for (const button of content.querySelectorAll('[data-option]')) {
        button.setAttribute('aria-pressed', String(button === target));
      }
      content.querySelector('.dialog-status').textContent = '';
    } else if (target.hasAttribute('data-back')) {
      const form = content.querySelector('[data-flow-form=request]');
      if (form) {
        state.name = form.elements.name.value;
        state.phone = form.elements.phone.value;
      }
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
    if (event.target.name === 'phone') event.target.setCustomValidity('');
  });

  async function sendLead(form) {
    const current = state;
    if (current.sending) return;
    const payload = JSON.stringify({
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      consent: form.elements.personalDataConsent.value,
      service: current.service,
      scenario: current.scenario,
      mode: current.mode,
      answers: [...current.answers, serviceBriefs[current.service]?.scenarios[current.scenario]].filter(Boolean),
      page: location.pathname,
      source: inlineRoute ? 'inline' : 'dialog'
    });
    if (payload !== current.request?.payload) {
      current.request = { id: crypto.randomUUID().replaceAll('-', ''), payload };
    }
    const status = form.querySelector('.dialog-status');
    const button = form.querySelector('button[type="submit"]');
    current.sending = true;
    button.disabled = true;
    status.textContent = 'Отправляем заявку…';
    try {
      const response = await fetch(leadEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: current.request.id, ...JSON.parse(payload) }),
        signal: AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        status.textContent = response.status === 429
          ? 'Слишком много попыток. Попробуйте позже или напишите в MAX.'
          : 'Заявку пока не удалось отправить. Попробуйте ещё раз или напишите в MAX.';
        return;
      }
      if (state === current && form.isConnected) renderDone();
    } catch {
      status.textContent = 'Не удалось получить подтверждение. Попробуйте ещё раз или напишите в MAX.';
    } finally {
      current.sending = false;
      button.disabled = false;
    }
  }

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
    const phone = form.elements.phone;
    const number = phone.value.trim();
    const validPhone = /^\+?[\d\s()-]+$/.test(number) && /^\d{10,15}$/.test(number.replace(/\D/g, ''));
    phone.setCustomValidity(validPhone ? '' : 'Введите номер телефона, например +7 900 000-00-00.');
    if (!form.reportValidity()) return;
    if (leadEndpoint) void sendLead(form);
    else renderDone();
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
