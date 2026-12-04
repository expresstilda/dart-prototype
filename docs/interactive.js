const quiz = {
  repair: {
    name: 'Ремонт квартиры',
    questions: [
      ['Какое у Вас жильё?', ['Новостройка', 'Вторичное жильё']],
      ['Какая площадь квартиры?', ['До 40 м²', '40–70 м²', '71–100 м²', 'Больше 100 м²', 'Уточню позже']],
      ['Какой ремонт планируете?', ['Под ключ', 'Отдельные помещения или работы', 'Хочу обсудить варианты']],
      ['Когда хотите начать?', ['В течение месяца', 'Через 1–3 месяца', 'Позже', 'Пока определяюсь']]
    ]
  },
  house: {
    name: 'Строительство дома',
    questions: [
      ['У Вас уже есть участок?', ['Да', 'Выбираю участок', 'Планирую купить позже']],
      ['Есть ли проект дома?', ['Есть готовый проект', 'Нужна разработка проекта', 'Пока выбираю']],
      ['Какую площадь дома планируете?', ['До 100 м²', '100–150 м²', '151–250 м²', 'Больше 250 м²', 'Уточню позже']],
      ['Когда хотите начать?', ['В течение трёх месяцев', 'Через 3–6 месяцев', 'Позже', 'Пока определяюсь']]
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

const nav = document.getElementById('site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const submenu = document.querySelector('.services-menu');
const dialog = document.getElementById('request-dialog');
const content = document.getElementById('request-content');
let state;
let opener;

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

function setScreen(markup) {
  content.innerHTML = markup;
  if (dialog.open) focusHeading();
}

function focusHeading() {
  content.querySelector('h2').focus();
  dialog.scrollTop = 0;
}

function backButton() {
  return '<button class="button button-back" type="button" data-back>Назад</button>';
}

function renderChooser() {
  setScreen(`<p class="kicker">ЗАЯВКА</p><h2 tabindex="-1">Что Вы планируете?</h2>
    <div class="dialog-choices"><button type="button" data-choose="repair">Ремонт квартиры</button>
    <button type="button" data-choose="house">Строительство частного дома</button>
    <button type="button" data-choose="project">Другой проект</button></div>`);
}

function renderQuestion() {
  const { questions, name } = quiz[state.mode];
  const [question, options] = questions[state.step];
  const selected = state.answers[state.step];
  setScreen(`<p class="kicker">${name} · ${state.step + 1} из ${questions.length}</p>
    <div class="progress-track" aria-hidden="true"><span style="width:${(state.step + 1) / questions.length * 100}%"></span></div>
    <form id="quiz-step"><h2 tabindex="-1">${question}</h2>
    <div class="dialog-choices" role="group" aria-label="Варианты ответа">
    ${options.map((option, index) => `<button type="button" data-option="${index}" aria-pressed="${selected === option}">${option}</button>`).join('')}
    </div><p class="dialog-status" role="status"></p><div class="dialog-actions">
    ${state.step > 0 || state.fromChoice ? backButton() : ''}
    <button class="button button-primary" type="submit">Продолжить</button></div></form>`);
}

function renderForm() {
  const isQuiz = Boolean(quiz[state.mode]);
  const projectRequest = state.mode === 'project';
  const project = state.service
    ? `<p>${serviceNames[state.service]}</p>`
    : `<label>Вид работ<select name="service" required><option value="">Выберите направление</option>
        ${Object.values(serviceNames).map(name => `<option>${name}</option>`).join('')}
        <option>Другое</option></select></label>`;
  const canAttach = !isQuiz && (projectRequest || state.service);
  setScreen(`<p class="kicker">${isQuiz ? 'ПОСЛЕДНИЙ ШАГ' : 'ЗАЯВКА'}</p>
    <h2 tabindex="-1">${isQuiz ? 'Куда прислать расчёт?' : projectRequest ? 'Передать проект или ТЗ' : 'О Вашем проекте'}</h2>
    ${!isQuiz && state.service ? project : ''}
    <p class="dialog-note">Демонстрационная форма. Для проверки можно ввести тестовые данные.</p>
    ${projectRequest ? '<p>Приложите файл или кратко опишите, какие работы нужны.</p>' : ''}
    <form id="request-form"><div class="dialog-fields">
      ${!isQuiz && !state.service ? project : ''}
      ${projectRequest ? '<label>Город или населённый пункт<input name="city" maxlength="120" required></label>' : ''}
      ${isQuiz ? '' : `<label>Опишите задачу<textarea name="description" rows="3" maxlength="1600"${projectRequest ? '' : ' required'}></textarea></label>`}
      ${canAttach ? '<label>Проект или ТЗ, если есть<input type="file" name="attachment" accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.png,.jpg,.jpeg"></label>' : ''}
      <label>Как к Вам обращаться<input name="name" autocomplete="off" maxlength="100" required></label>
      <label>Телефон или электронная почта<input name="contact" autocomplete="off" maxlength="140" required></label>
    </div><div class="dialog-actions">
      ${isQuiz || state.fromChoice ? backButton() : ''}
      <button class="button button-primary" type="submit">${isQuiz ? 'Запросить предварительную смету' : 'Оставить заявку'}</button>
    </div></form>`);
}

function renderDone() {
  const scenario = quiz[state.mode];
  setScreen(`<p class="kicker">ДЕМО ЗАЯВКИ</p><h2 tabindex="-1">Форма заполнена</h2>
    <p>Это прототип. Данные не отправлены.</p>
    ${scenario ? '<ul class="request-summary"></ul>' : ''}
    <div class="dialog-actions"><button class="button button-primary" type="button" data-done>Готово</button></div>`);
  if (scenario) {
    const summary = content.querySelector('ul');
    for (const answer of state.answers) {
      const item = document.createElement('li');
      item.textContent = answer;
      summary.append(item);
    }
  }
}

function start(mode, service = '') {
  state = { mode, service, fromChoice: false, step: 0, answers: [] };
  if (mode === 'choose') renderChooser();
  else if (quiz[mode]) renderQuestion();
  else renderForm();
}

document.addEventListener('click', event => {
  const target = event.target.closest('button[data-open]');
  if (!target) return;
  opener = target;
  start(target.dataset.open, target.dataset.service);
  dialog.showModal();
  focusHeading();
});

dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  content.replaceChildren();
  state = null;
  opener?.focus();
});

content.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.hasAttribute('data-done')) {
    dialog.close();
  } else if (target.hasAttribute('data-choose')) {
    const mode = target.dataset.choose;
    if (state.mode !== mode) state.answers = [];
    state.mode = mode;
    state.fromChoice = true;
    state.step = 0;
    if (quiz[mode]) renderQuestion();
    else renderForm();
  } else if (target.hasAttribute('data-option')) {
    state.answers[state.step] = quiz[state.mode].questions[state.step][1][Number(target.dataset.option)];
    for (const button of content.querySelectorAll('[data-option]')) {
      button.setAttribute('aria-pressed', String(button === target));
    }
    content.querySelector('.dialog-status').textContent = '';
  } else if (target.hasAttribute('data-back')) {
    if (quiz[state.mode] && state.step > 0) {
      state.step--;
      renderQuestion();
    } else {
      renderChooser();
    }
  }
});

content.addEventListener('input', event => {
  if (['contact', 'name', 'city', 'description'].includes(event.target.name)) {
    event.target.setCustomValidity('');
  }
});

content.addEventListener('change', event => {
  if (state?.mode === 'project' && event.target.name === 'attachment') {
    event.target.form.elements.description.setCustomValidity('');
  }
});

content.addEventListener('submit', event => {
  event.preventDefault();
  if (event.target.id === 'quiz-step') {
    if (!state.answers[state.step]) {
      content.querySelector('.dialog-status').textContent = 'Выберите один вариант.';
      content.querySelector('[data-option]').focus();
      return;
    }
    state.step++;
    if (state.step === quiz[state.mode].questions.length) {
      renderForm();
    } else {
      renderQuestion();
    }
    return;
  }
  const form = event.target;
  for (const field of form.querySelectorAll('input[required]:not([name="contact"]), textarea[required]')) {
    field.setCustomValidity(field.value.trim() ? '' : 'Заполните это поле.');
  }
  if (state.mode === 'project') {
    const description = form.elements.description;
    const hasDetails = description.value.trim() || form.elements.attachment.files.length;
    description.setCustomValidity(hasDetails ? '' : 'Приложите файл или кратко опишите задачу.');
  }
  const contactField = form.elements.contact;
  const contactValue = contactField.value.trim();
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);
  const phone = /^[+\d\s()-]+$/.test(contactValue) && /^\d{10,15}$/.test(contactValue.replace(/\D/g, ''));
  contactField.setCustomValidity(email || phone ? '' : 'Введите телефон или электронную почту.');
  if (form.reportValidity()) renderDone();
});
