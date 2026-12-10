import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { legalDate, legalDocuments, legalVersion, operator, siteUrl } from './legal.mjs';

const production = process.argv.includes('--production');
const outputDirectory = process.env.DART_BUILD_DIR;
if (production && !outputDirectory) throw new Error('Set DART_BUILD_DIR to a separate production output directory.');
const root = outputDirectory ? pathToFileURL(resolve(outputDirectory) + sep) : new URL('./docs/', import.meta.url);
const contacts = {
  phone: '+7 928 308-88-55',
  tel: '+79283088855',
  arthur: { name: 'Артур', phone: '+7 (928) 630-00-06', tel: '+79286300006' },
  email: 'Dave0585@mail.ru',
  max: 'https://max.ru/u/f9LHodD0cOI39npzyurxfhB8XVFWDQWZEupzYIAIkrh-e-enUx-j462cRxY',
  address: 'Кисловодск, ул. Чапаева, 67'
};
const compactPhotos = { 'modular-cabins': 1440, 'large-residential': 1440, 'floor-heating': 1440, 'living-room': 1304 };

const services = [
  {
    slug: 'remont-kvartir', nav: 'Ремонт квартир', title: 'Ремонт квартир под ключ',
    intro: 'Ремонтируем новостройки, вторичное жильё и отдельные комнаты на Кавминводах.',
    homeCopy: 'Ремонтируем новостройки, вторичное жильё и отдельные комнаты. В смете отдельно показываем работы и материалы, допработы согласуем заранее.',
    action: 'Запросить смету ремонта', quiz: 'repair',
    detail: {
      offer: 'Покажем, какие работы нужны до заселения, и раздельно посчитаем работы и материалы.',
      shortScenarios: ['Новостройка', 'Вторичка', 'Под сдачу'],
      actionNote: 'Укажите площадь и состояние квартиры. Скажем, что можно оценить по фото и где нужен осмотр.',
      scenarioTitle: 'Какой ремонт вам нужен?',
      scenarios: [
        ['new', 'Новостройка', 'Начнём с того, что уже сделал застройщик. Посчитаем, что осталось до заселения — от электрики и подготовки стен до чистовой отделки.', 'Рассчитать ремонт новостройки'],
        ['secondary', 'Вторичное жильё', 'Уточним, что оставить, что демонтировать и где нужно проверить проводку и трубы. Можно обсудить всю квартиру или отдельную комнату.', 'Рассчитать ремонт вторички'],
        ['rental', 'Квартира под сдачу', 'Согласуем объём к нужной дате и подберём материалы, которые удобно мыть и при необходимости заменить.', 'Обсудить ремонт под сдачу']
      ],
      scopeTitle: 'Из чего складывается смета',
      matrix: {
        columns: ['Раздел', 'Пример для санузла', 'Что уточним'],
        rows: [
          ['Работы', 'Демонтаж, подготовка стен и пола, укладка плитки, установка сантехники', 'Что сохраняем и нужно ли менять трубы'],
          ['Материалы', 'Отдельно черновые материалы и отдельно плитка, сантехника и другие чистовые материалы', 'Что вы покупаете сами и что поручаете нам'],
          ['Доставка и вывоз', 'Доставка, подъём материалов и вывоз мусора отдельными позициями', 'Доступ к подъезду, лифт и объём вывоза']
        ],
        note: 'Это пример состава сметы. Допработы, которые обнаружатся после демонтажа, посчитаем отдельно и согласуем до начала.'
      },
      processTitle: 'От заявки до приёмки ремонта',
      process: [
        ['Уточняем задачу', 'Расскажите, где квартира, в каком она состоянии, что нужно сделать и когда планируете начать. Согласуем, нужен ли осмотр.'],
        ['Согласуем смету и график', 'Определим состав работ, порядок закупки и суммы платежей по этапам. Условия закрепим в договоре.'],
        ['Показываем результат этапами', 'Согласуем порядок приёмки. В конце сверим выполненное со сметой и зафиксируем замечания, если они есть.']
      ],
      estimateTitle: 'Начните с площади и состояния квартиры',
      estimateCopy: 'Ответьте на вопросы о ремонте, площади и сроках. В конце укажите номер телефона.',
      contactCopy: 'Скажите, что нужно отремонтировать. Для первого разговора достаточно города, площади и состояния квартиры.'
    },
    images: [['living-room', 'Интерьер гостиной'], ['bathroom', 'Санузел с отдельно стоящей ванной'], ['tile-finish', 'Санузел с плиткой под дерево'], ['marble-finish', 'Отделка стен и пола плиткой']],
    example: ['tile-finish', 'Отделка санузла', 'Выполнена облицовка стен и пола. Установлены раковина, унитаз и полотенцесушитель. Такой объём можно обсудить отдельно от ремонта всей квартиры.', 'Облицовка выполнена, сантехника установлена'],
    faq: [
      ['Можно отремонтировать одну комнату?', 'Да. Укажите комнату или зону, её площадь и нужные работы. По адресу и объёму согласуем, как лучше начать.'],
      ['Можно жить в квартире во время ремонта?', 'Это зависит от комнат и работ. До начала обсудим, какие зоны понадобятся бригаде, что укрыть и когда могут быть отключения воды или электричества.'],
      ['Что будет, если после демонтажа найдутся дополнительные работы?', 'Объясним причину, отдельно посчитаем работу и материалы, обсудим влияние на график. Начнём этот объём после вашего согласия.'],
      ['Как принимаем ремонт и какие условия гарантии?', 'Порядок приёмки и условия гарантии согласуем в договоре по составу работ. При сдаче сверим результат со сметой.']
    ]
  },
  {
    slug: 'chastnye-doma', nav: 'Частные дома', title: 'Строительство частных домов',
    intro: 'Строим дома, коттеджи и таунхаусы на Кавминводах. Можно начать с проекта или обсудить дом на вашем участке.',
    homeCopy: 'Строим дома, коттеджи и таунхаусы. Оценим готовый проект или обсудим, с чего начать на вашем участке. Состав работ и платежи согласуем по этапам.',
    action: 'Запросить расчёт дома', quiz: 'house',
    detail: {
      offer: 'Посчитаем коробку, тёплый контур или дом с отделкой. В смете покажем, на каком этапе сдаём дом и что считаем отдельно.',
      shortScenarios: ['Проект готов', 'Участок есть', 'Ищу участок'],
      scenarioTitle: 'На каком этапе вы сейчас?',
      scenarios: [
        ['project', 'Участок и проект готовы', 'Разберём чертежи и посчитаем, какие этапы нужны, что входит в смету и что зависит от участка.', 'Рассчитать по проекту'],
        ['plot', 'Есть участок, проект ещё не готов', 'Начнём с площади и планировки. Уточним, что известно о подъезде и сетях и какие данные нужны для проекта.', 'Обсудить дом на участке'],
        ['looking', 'Ещё выбираете участок', 'Обсудим параметры дома и бюджет стройки. Подскажем, что уточнить про подъезд и коммуникации до выбора участка.', 'Обсудить параметры дома']
      ],
      scopeTitle: 'До какой стадии построим дом',
      matrix: {
        columns: ['Работы', 'Коробка', 'Тёплый контур', 'Дом с отделкой'],
        rows: [
          ['Фундамент, стены, перекрытия и кровля', 'По проекту', 'По проекту', 'По проекту'],
          ['Окна, наружные двери и утепление', 'Отдельный этап', 'В составе по проекту', 'В составе по проекту'],
          ['Внутренние сети и отопление', 'Отдельный этап', 'Отдельный этап', 'Состав и запуск согласуем'],
          ['Черновая и чистовая отделка', 'Отдельный этап', 'Отдельный этап', 'Состав согласуем']
        ],
        note: 'Подготовку участка, подъезд техники и работы по внешним сетям проверяем отдельно для любого варианта.'
      },
      checklist: ['Что проверить на участке до расчёта', [
        ['Подъезд', 'Сможет ли техника доехать до участка и где разгружать материалы.'],
        ['Границы и рельеф', 'Где можно разместить дом и что известно о перепаде высот.'],
        ['Коммуникации', 'Что подведено к участку и какие подключения ещё предстоит согласовать.'],
        ['Исходные данные', 'Какие есть планы и сведения о грунтах и что ещё нужно уточнить до выбора проекта.']
      ]],
      processTitle: 'Как согласуем и построим дом',
      process: [
        ['Смотрим проект и участок', 'Запрашиваем чертежи или обсуждаем параметры будущего дома. Уточняем подъезд, доступные сети и какие данные об участке ещё нужны.'],
        ['Считаем этапы и комплектацию', 'Покажем стоимость работ и материалов по этапам и отметим, что требует отдельного расчёта. Согласуем сроки и платежи по договору.'],
        ['Сдаём согласованный объём', 'Принимаем работы вместе с вами по этапам. При сдаче сверим комплектацию и отдельно пройдём по системам, если они входят в договор.']
      ],
      estimateTitle: 'Получите расчёт под ваш участок',
      estimateCopy: 'Ответьте на вопросы об участке, площади дома и сроках. В конце укажите номер телефона.',
      projectAction: 'Передать проект или ТЗ'
    },
    images: [['cottage', 'Фасад частного дома'], ['walls-roof', 'Возведение стен и кровли'], ['foundation', 'Подготовка фундамента']],
    example: ['walls-roof', 'Частный дом на этапе коробки', 'Возведены стены с оконными проёмами и установлены стропила. На этом этапе виден объём конструкций до монтажа окон и отделки.', 'Стены и стропила до монтажа окон'],
    faq: [
      ['Можно начать без проекта?', 'Да. Начнём с участка, площади и пожеланий к планировке. На консультации обсудим, какие решения и данные нужны для проектирования.'],
      ['Можно заказать только часть строительства?', 'Да. Пришлите проект или опишите, что уже сделано и какой этап нужен. Состав работ и результат этапа укажем в смете.'],
      ['Входят ли коммуникации в стоимость дома?', 'Это зависит от комплектации. Отдельно согласуем внутренние сети, отопление и работы по подключению к внешним сетям.'],
      ['Когда станут известны стоимость и сроки?', 'Предварительную оценку обсудим по вводным. Смету и график согласуем после уточнения проекта, участка и состава работ. Платежи распределим по этапам.']
    ]
  },
  {
    slug: 'turizm-i-biznes', nav: 'Туризм и бизнес', title: 'Строительство для туризма и бизнеса',
    intro: 'Строим базы отдыха, гостевые дома, гостиницы и рестораны на Кавминводах.',
    homeCopy: 'Строим базы отдыха, дома A-frame, гостиницы и рестораны. Для расчёта обсудим тип объекта, его размер и то, какие работы нужны на площадке.',
    action: 'Обсудить проект',
    detail: {
      offer: 'Определим, какие здания и зоны сдаём в первой очереди. Уточним, какие сети нужны к открытию и от чего зависит график.',
      shortScenarios: ['База отдыха', 'Гостиница', 'Ресторан'],
      scenarioTitle: 'Какой объект планируете открыть или расширить?',
      scenarios: [
        ['resort', 'База отдыха и гостевые дома', 'Определим состав первой очереди — сколько домиков нужно, какие здания или зоны строим и что требуется по сетям на участке.', 'Обсудить базу отдыха'],
        ['hotel', 'Гостиница или гостиничный комплекс', 'Обсудим, какой корпус или зону нужно закончить. Если объект уже принимает гостей, уточним, где и в какое время можно работать.', 'Обсудить гостиницу'],
        ['restaurant', 'Ресторан', 'Уточним, строим ли объект с нуля или готовим существующее помещение. Сверим работы по залу, кухне и помещениям для персонала с вашим проектом.', 'Обсудить ресторан']
      ],
      scopeTitle: 'Что согласуем по первой очереди',
      scope: [
        ['Что строим к открытию', 'Перечислим домики, корпуса или помещения, которые входят в первую очередь. Отдельно покажем работы, которые можно перенести.'],
        ['Что нужно для начала', 'Уточним готовность площадки, подвод сетей и поставки оборудования. Разделим работы DART, заказчика и других подрядчиков.'],
        ['Как передаём готовые зоны', 'Согласуем результат каждого этапа. Если объект работает, заранее обсудим доступ, проходы для гостей и время шумных работ.']
      ],
      processTitle: 'Как подготовим предложение по объекту',
      process: [
        ['Уточняем задачу к открытию', 'Определим, какую часть объекта нужно подготовить и к какой дате. Если есть проект, начнём с него.'],
        ['Проверяем площадку и зависимости', 'Уточним доступ, сети, исходные данные и какие работы идут параллельно. Скажем, что потребуется оценить на месте.'],
        ['Согласуем объём и сдачу по очередям', 'Зафиксируем состав работ, порядок платежей и что должно быть готово к приёмке каждого этапа.']
      ],
      estimateTitle: 'Расскажите, что должно быть готово к открытию',
      estimateCopy: 'Выберите тип объекта и оставьте номер телефона. Объём работ и сроки открытия обсудим при звонке.',
      contactCopy: 'Начнём с объекта, объёма первой очереди и даты, к которой нужны работы.'
    },
    images: [['modular-cabins', 'Модульные дома с террасой'], ['domes', 'Купольные сооружения'], ['event-hall', 'Зал с деревянными фермами']],
    example: ['domes', 'Купольные павильоны для отдыха', 'На объекте показаны остеклённые купола и освещение вдоль прохода. Для расчёта похожей площадки отдельно обсудим количество павильонов, проходы и состав работ по сетям.', 'Купола остеклены, проход освещён'],
    faq: [
      ['Можно строить в несколько очередей?', 'Да. Укажите, какие корпуса или зоны должны быть готовы первыми. Разберём, какие работы по площадке и сетям нужны для первой очереди.'],
      ['Можно работать, пока гостиница или ресторан принимает гостей?', 'Обсудим это по объекту. Для оценки нужны режим работы, доступ к зоне стройки и ограничения по шуму и поставкам.'],
      ['Можно прийти без проекта?', 'Да. Для первого разговора достаточно описать участок или помещение, состав первой очереди и желаемую дату открытия. Затем уточним, какие материалы нужны для расчёта.'],
      ['Сможете закончить к нашей дате открытия?', 'Сначала сопоставим дату с составом работ, готовностью площадки, сетей и поставками. После этого предложим график для согласования.']
    ]
  },
  {
    slug: 'krupnoe-stroitelstvo', nav: 'Крупные объекты', title: 'Подряд на крупных объектах',
    intro: 'Работаем на жилых комплексах, в гостиницах и санаториях. Можно передать на оценку фасадные работы или другой отдельный этап.',
    homeCopy: 'Работаем на многоквартирных домах, в апартаментных комплексах, гостиницах и санаториях. Пришлите проект или перечень работ, чтобы обсудить нужный этап.',
    action: 'Передать проект или ТЗ',
    detail: {
      offer: 'По ведомости уточним, какие позиции берём в расчёт, кто отвечает за поставки и когда возможен выход.',
      shortScenarios: ['ЖК и апартаменты', 'Гостиница и санаторий', 'Подряд на этап'],
      scenarioTitle: 'Какой объём нужно передать подрядчику?',
      scenarios: [
        ['housing', 'Этап строительства ЖК или апартаментов', 'Укажите корпус, стадию и объём по проекту. Сверим, что нужно закончить перед началом наших работ и к какому сроку сдавать этап.', 'Передать ТЗ по жилому объекту'],
        ['institution', 'Работы в гостинице или санатории', 'Выделим корпус, этаж или зону, по которой нужен подряд. Уточним доступ, режим объекта и требования к сдаче работ.', 'Передать ТЗ по гостинице или санаторию'],
        ['contractor', 'Отдельный объём для генподрядчика', 'Рассмотрим ведомость или перечень работ. Уточним, кто предоставляет материалы и технику и какое окно выхода есть в графике.', 'Передать ведомость работ']
      ],
      scopeTitle: 'Что будет в предложении по вашему этапу',
      scope: [
        ['Объём по проекту', 'Сверим позиции ведомости, участок работ и требования проекта. Отдельно укажем вопросы и позиции, которые пока нельзя оценить по полученным данным.'],
        ['Материалы, техника и доступ', 'Уточним, кто поставляет материалы, как организован доступ на площадку и к каким работам других подрядчиков нужно привязаться.'],
        ['График и приёмка', 'Обсудим возможную дату выхода, контрольные точки и состав документов по вашему этапу.']
      ],
      checklist: ['Что приложить к запросу', [
        ['Ведомость или раздел проекта', 'Подойдёт фрагмент, по которому нужно дать предложение.'],
        ['Условия на площадке', 'Укажите корпус или зону, окно выхода и готовность предыдущих работ.'],
        ['Требования к сдаче', 'Отметьте, какие нужны проверки и документы. Это поможет сопоставить предложения.']
      ]],
      processTitle: 'От ведомости объёмов до выхода на площадку',
      process: [
        ['Получаем проект или перечень работ', 'Достаточно документов по нужному разделу, адреса площадки и планируемой даты начала.'],
        ['Сверяем объёмы и условия', 'Соберём технические вопросы, уточним границы работ и покажем, какие позиции войдут в предложение.'],
        ['Согласуем выход и порядок сдачи', 'Перед началом подтвердим готовность площадки, график, зоны ответственности и требования к приёмке.']
      ],
      estimateTitle: 'Обсудите нужный этап строительства',
      estimateCopy: 'Выберите вид работ и оставьте номер телефона. ТЗ или ведомость можно прислать в MAX.',
      contactCopy: 'Расскажите об объекте, нужном этапе и дате выхода. Готовую документацию можно прислать в MAX.'
    },
    images: [['large-residential', 'Многоэтажный жилой объект'], ['facade-installation', 'Фасад в процессе работ'], ['facade-glazing', 'Остекление фасада']],
    example: ['facade-installation', 'Фасадные работы на многоэтажном объекте', 'Фасад в процессе работ. Часть проёмов остеклена, вдоль здания установлены леса. Для похожего этапа можно прислать ведомость по нужному корпусу или секции.', 'В процессе · часть проёмов остеклена'],
    faq: [
      ['Берёте отдельный этап или часть объёма?', 'Да, можно передать документацию по нужной части. Для первого разговора достаточно указать корпус или зону, этап и желаемое окно выхода.'],
      ['Какие документы пригодятся для расчёта?', 'Пришлите ведомость объёмов, фрагмент проекта или ТЗ. Если есть особые требования к материалам, технике или сдаче, укажите их сразу.'],
      ['Можно работать с материалами заказчика?', 'Уточним по объёму. До старта согласуем, кто поставляет материалы, кто принимает их на площадке и как это влияет на график.'],
      ['Что согласуем по документам для приёмки?', 'Сверим требования заказчика и согласуем состав документов по конкретному этапу до выхода на объект.']
    ]
  },
  {
    slug: 'inzhenernye-seti', nav: 'Инженерные сети', title: 'Прокладка труб, отопление и тёплый пол',
    intro: 'Монтируем инженерные сети на Кавминводах. Начнём с фото, схемы или нужного раздела проекта.',
    homeCopy: 'Прокладываем трубы на участках, выполняем работы по отоплению и устройству тёплого пола. Для расчёта пришлите схему или опишите участок и нужные работы.',
    action: 'Обсудить инженерные работы',
    detail: {
      offer: 'Уточним, где начинается и заканчивается наш участок работ, и согласуем проверки до засыпки или закрытия отделкой.',
      shortScenarios: ['Трубы на участке', 'Отопление и пол', 'Монтаж по проекту'],
      scenarioTitle: 'Какие инженерные работы нужны?',
      scenarios: [
        ['pipes', 'Прокладка труб на участке', 'Обсудим назначение и маршрут труб, точки начала и конца трассы. Уточним, нужны ли работы по траншее и обратной засыпке.', 'Обсудить прокладку труб'],
        ['heating', 'Отопление или тёплый пол', 'Уточним, монтируем ли новую систему или меняем существующую. Согласуем помещения, точки подключения и необходимость запуска.', 'Обсудить отопление'],
        ['system-project', 'Монтаж по проекту', 'Пришлите схему или нужный раздел проекта. Сверим объём, работы смежников, проверки и требования к сдаче.', 'Передать схему или проект']
      ],
      scopeTitle: 'Что включить в смету на монтаж',
      scope: [
        ['Границы монтажа', 'Покажем, какой участок трассы или системы считаем и что требуется на точках подключения. Работы за пределами этого объёма согласуем отдельно.'],
        ['Материалы и подготовка', 'Разделим монтаж и материалы. Отдельно обсудим демонтаж, доступ к существующим сетям и работы по траншее или полу.'],
        ['Проверка и запуск', 'Заранее укажем, что проверяем перед закрытием работ и входит ли в согласованный объём подключение, запуск или наладка.']
      ],
      checklist: ['Какие фото и документы помогут с оценкой', [
        ['Трубы на участке', 'Снимите обе точки трассы и её предполагаемый маршрут. Укажите примерную длину, если знаете.'],
        ['Отопление и тёплый пол', 'Пришлите план помещений и фото места подключения к действующей системе, если она есть.'],
        ['Монтаж по проекту', 'Приложите нужный раздел и укажите, какие работы и проверки уже сделаны.']
      ]],
      processTitle: 'Как оценим и сдадим инженерные работы',
      process: [
        ['Изучаем задачу и исходные данные', 'Расскажите, что нужно смонтировать и что уже есть на объекте. Приложите фото, схему или материалы проекта.'],
        ['Уточняем объём и порядок работ', 'Сверим границы монтажа, точки подключения и условия доступа. Скажем, что потребуется проверить на месте для сметы.'],
        ['Проверяем до закрытия работ', 'Проведём согласованные проверки до засыпки или отделки. Перед сдачей сверим результат и включённые в смету работы по запуску.']
      ],
      estimateTitle: 'Обсудите, что нужно смонтировать',
      estimateCopy: 'Выберите вид работ и оставьте номер телефона. Схему или фото можно прислать в MAX.',
      contactCopy: 'Опишите нужную систему, участок монтажа и что уже есть на объекте.'
    },
    images: [['floor-heating', 'Укладка тёплого пола'], ['pipes-trench', 'Прокладка труб в траншее'], ['utility-line', 'Коммуникации на участке']],
    example: ['pipes-trench', 'Трасса в открытой траншее', 'Трубы уложены в подготовленную траншею. На этом этапе можно осмотреть трассу и согласованные точки подключения до засыпки.', 'Трубы уложены · до обратной засыпки'],
    faq: [
      ['Можно обратиться без проекта?', 'Да. Для первого обсуждения опишите систему, объект и участок работ. Фото или схема помогут уточнить, каких данных ещё не хватает.'],
      ['Можно заменить часть существующих сетей?', 'Уточним по объекту. Расскажите, что работает сейчас, что нужно поменять и есть ли доступ к точкам подключения.'],
      ['Входит ли запуск системы в смету?', 'Это согласуем отдельно по задаче. В смете будет видно, входит ли подключение, запуск или наладка в выбранный объём.'],
      ['Что проверяется до засыпки или отделки?', 'Состав проверок зависит от системы и проекта. Согласуем контрольные точки до начала и уточним, какой результат передаём при приёмке.']
    ]
  }
];

const home = './index.html';
const button = (label, mode, service = '', variant = 'primary', scenario = '') =>
  `<button class="button button-${variant}" type="button" data-open="${mode}" data-service="${service}"${scenario ? ` data-scenario="${scenario}"` : ''}>${label}</button>`;

function photo([file, label], { alt = label, priority = false } = {}) {
  const load = priority ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"';
  const responsive = compactPhotos[file]
    ? ` srcset="./assets/projects/${file}-768.webp 768w, ./assets/projects/${file}.webp ${compactPhotos[file]}w" sizes="${priority ? '(max-width: 820px) calc(100vw - 28px), 55vw' : '(max-width: 530px) calc(100vw - 28px), (max-width: 820px) 46vw, 35vw'}"`
    : '';
  return `<img src="./assets/projects/${file}.webp"${responsive} alt="${alt}" ${load}>`;
}

function maxLink(placement) {
  if (!contacts.max) return '';
  return `<a class="max-link max-link--${placement}" href="${contacts.max}" target="_blank" rel="noopener noreferrer" aria-label="Написать в MAX" title="Написать в MAX"><img src="./assets/contact-max.webp" width="48" height="48" alt=""></a>`;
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
    <div class="header-actions">
      <a class="header-contact" href="tel:${contacts.tel}" aria-label="Позвонить ${contacts.phone}"><span class="header-phone">${contacts.phone}</span><span class="header-call">Позвонить</span></a>
      ${maxLink('header')}
    </div>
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

function works(items, service) {
  const [file, title, detail] = service?.example || [];
  return `<section class="section works-section${service ? '' : ' home-works'}" id="works"><div class="shell">
    <div class="section-header"><h2>${service ? 'Примеры работ' : 'Что мы сделали на объектах'}</h2></div>
    ${service ? `<article class="feature-work" id="featured-work">
      <div class="work-media">${photo([file, title])}</div>
      <div class="feature-copy"><h3>${title}</h3><p>${detail}</p>
        ${button('Обсудить похожий объём', service.quiz || 'brief', service.slug, 'outline')}
      </div>
    </article>` : ''}<div class="work-grid">${items.map(({ image, href, category, stage }) => `<figure>
      <div class="work-media">${photo(image, { alt: href ? '' : image[1] })}</div>
      <figcaption>${category ? `<span>${category}</span>` : ''}${href ? `<h3><a href="${href}">${image[1]}</a></h3>` : image[1]}${stage ? `<p class="work-stage">${stage}</p>` : ''}</figcaption>
    </figure>`).join('')}</div>
  </div></section>`;
}

const clientReviews = [
  {
    direction: 'remont-kvartir',
    service: 'Ремонт квартиры',
    author: 'Елизавета',
    quote: 'Заказывали ремонт в одной комнате под ключ, остались очень довольны. Чётко услышали все пожелания, подсказали, как сделать лучше. Сделали всё добросовестно, качественно и в срок. Сами закупали черновые материалы, убирали за собой. Сами выявили недостаток и предложили выход. Будем обращаться снова, всем рекомендую!'
  },
  {
    direction: 'chastnye-doma',
    service: 'Строительство дома',
    author: 'Андрей',
    quote: 'Выражаем огромную благодарность за наш замечательный дом! Это наш с супругом первый дом, и мы не пожалели, что выбрали эту компанию. В кратчайшие сроки — 1,5 месяца — возвели дом, что нас очень порадовало. Руководитель Давид оперативно отвечал на наши вопросы и решал все вопросы по месту. Работы по коммуникациям и запуску отопления тоже выполнены на «отлично» и в срок. Однозначно рекомендую! Слово они держать умеют, дело своё делать тоже!'
  },
  {
    direction: 'chastnye-doma',
    service: 'Дом с индивидуальной планировкой',
    author: 'Михаил',
    quote: 'Благодарю коллектив Dart за строительство дома 120 метров с индивидуальной планировкой. Работы выполнены на высочайшем уровне. Работа Давида так же на высочайшем уровне, как профессионально, так и по человеческому отношению к заказчику. Желаю компании дальнейшего развития и процветания!'
  }
];

function reviews(direction) {
  const entries = direction ? clientReviews.filter(review => review.direction === direction) : clientReviews;
  if (!entries.length) return '';
  return `<section class="section reviews-section" id="reviews"><div class="shell">
    <div class="section-header"><h2>Отзывы</h2></div>
    <div class="review-grid${direction ? ' service-review-grid' : ''}">${entries.map(({ service, author, quote }) => `<figure class="review-card">
      <figcaption><h3>${service}</h3><p class="review-author">${author}</p></figcaption>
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
    <div><h2>Позвоните или напишите о проекте</h2>
    <p>${service?.detail.contactCopy || (service?.quiz ? 'Ответьте на несколько вопросов, чтобы обсудить детали.' : 'Расскажите, где находится объект и какие работы нужны. Проект или ТЗ можно прислать в MAX.')}</p>
    <div class="actions"><a class="button button-primary" href="mailto:${contacts.email}">Написать на почту</a>
      ${service ? button(service.action, service.quiz || 'brief', service.slug, 'outline') : button('Открыть форму заявки', 'choose', '', 'outline')}</div></div>
    <address>
      <a class="contact-phone" href="tel:${contacts.tel}">Давид · ${contacts.phone.replace(/ (\d{3}) /, ' ($1) ')}</a>
      <a class="contact-phone" href="tel:${contacts.arthur.tel}">${contacts.arthur.name} · ${contacts.arthur.phone}</a>
      <a href="mailto:${contacts.email}">${contacts.email}</a>
      <span class="contact-region">${contacts.address}</span>
    </address>
  </div></section>`;
}

function inlineQuiz(service) {
  const detail = service?.detail;
  const title = detail?.estimateTitle || 'Подготовьте данные для сметы';
  const intro = detail?.estimateCopy || 'По ответам уточним объём работ и скажем, что нужно для расчёта.';
  const mode = service ? service.quiz || 'brief' : 'choose';
  return `<section class="section inline-quiz-section" id="quiz" aria-labelledby="inline-quiz-title">
    <div class="shell inline-quiz">
      <div class="quiz-aside">
        <div><h2 id="inline-quiz-title">${title}</h2><p>${intro}</p></div>
        <div class="quiz-aside-contact"><span>Удобнее поговорить?</span><a href="tel:${contacts.tel}">${contacts.phone}</a></div>
      </div>
      <div class="quiz-panel" data-inline-mode="${mode}" data-service="${service?.slug || ''}">
        <noscript><p>Чтобы пройти опрос, включите JavaScript. Можно также <a href="mailto:${contacts.email}">написать на почту</a>.</p></noscript>
      </div>
    </div>
  </section>`;
}

const projectEmailLink = `<a class="project-email" href="mailto:${contacts.email}">Прислать на почту</a>`;
const projectEmailHint = '<p class="project-email-hint">В сообщении укажите город и какой этап нужно оценить.</p>';

function homeHeroLayout(media, { heading = 'h1', worksHref = '#works', preview = false } = {}) {
  return `<div class="hero-layout">
      <div class="shell hero-copy"><p class="kicker">КАВКАЗСКИЕ МИНЕРАЛЬНЫЕ ВОДЫ</p><${heading}>Ремонт квартир<br> и строительство<br> <em>под ключ</em></${heading}>
      <p class="hero-intro">Ремонтируем квартиры к заселению и сдаче. Строим частные дома и объекты для бизнеса, берём отдельные этапы и монтаж инженерных сетей.</p>
      <div class="actions">${button('Запросить смету', 'choose')}${preview ? `<a class="button button-outline" href="${worksHref}">Смотреть работы</a>` : `${button('Передать проект или ТЗ', 'project', '', 'outline')}${projectEmailLink}`}</div>
      ${preview ? '' : `${projectEmailHint}<div class="hero-links"><a class="service-works-link" href="#quiz">Ответить на вопросы</a><a class="service-works-link" href="${worksHref}">Смотреть работы</a></div>`}</div>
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
    ${homeHeroLayout(media, { heading: 'h2', worksHref: `${home}#works`, preview: true })}
  </section>`;
  }).join('\n  ')}`;
}

function homePage() {
  const media = renovationHeroPhoto(tileHero.file, { alt: 'Иллюстрация укладки плитки в квартире', priority: true });
  return `<section class="hero home-hero">
    ${homeHeroLayout(media)}
    <nav class="shell service-shortcuts" aria-label="Выбрать услугу">
      ${services.map(service => `<a href="./${service.slug}.html">${service.nav}</a>`).join('')}
    </nav>
    <div class="shell trust-strip">
      <div><strong>Видно, за что вы платите</strong><span>В смете отдельно показываем работы и материалы.</span></div>
      <div><strong>Допработы согласуем заранее</strong><span>Объясним причину и назовём стоимость до начала.</span></div>
      <div><strong>Платежи по этапам</strong><span>В договоре укажем этапы, сроки и суммы платежей.</span></div>
    </div>
  </section>
  ${inlineQuiz()}
  ${servicesSection()}
  ${works(services.map(item => {
    const [file, title, , stage] = item.example;
    return { image: [file, title], category: item.nav, href: './' + item.slug + '.html#featured-work', stage };
  }))}
  <section class="section process-section" id="process"><div class="shell">
    <div class="section-header"><h2>Как посчитаем стоимость и начнём работы</h2></div>
    <ol class="process-grid">
      <li><h3>Пришлите вводные по объекту</h3><p>Для ремонта укажите город, тип жилья и площадь. Для строительства можно прислать проект или ТЗ. Если проекта пока нет, расскажите, что планируете построить.</p></li>
      <li><h3>Скажем, что можно оценить по вводным</h3><p>Обсудим состав работ, материалы и что нужно проверить на объекте. После уточнения объёма подготовим смету и график.</p></li>
      <li><h3>Заключим договор и согласуем платежи</h3><p>Оплату делим на этапы. Порядок платежей и условия гарантии согласуем по объёму работ. Принимаем наличные и безналичную оплату.</p></li>
    </ol>
    <div class="actions">${button('Передать проект или ТЗ', 'project')}${projectEmailLink}${button('Запросить смету', 'choose', '', 'outline')}</div>
    ${projectEmailHint}
  </div></section>
  <section class="team-section" id="team" aria-labelledby="team-title"><div class="shell team-card">
    <div class="team-copy">
      <h2 id="team-title">Обсудите объект с Давидом</h2>
      <p>Давид руководит командой DART. Напишите, в каком городе объект и какие работы нужны. Он подскажет, что подготовить для сметы.</p>
      <p class="team-fact">В постоянной команде DART <strong>около 60 человек</strong>.</p>
    </div>
    <div class="team-actions">
      <a class="button button-primary" href="${contacts.max}" target="_blank" rel="noopener noreferrer" aria-describedby="team-attachment-note">Написать Давиду в MAX</a>
      <p class="action-note" id="team-attachment-note">Фото или проект можно прикрепить в чате.</p>
    </div>
  </div></section>
  ${reviews()}
  ${faq([
    ['Какие данные нужны для расчёта?', 'Укажите город, тип объекта, площадь и нужные работы. Для строительства и инженерных сетей пригодятся проект, схема или техническое задание.'],
    ['Можно ли обратиться с готовым проектом?', 'Да. Отправьте проект в MAX и укажите, какой объём работ нужно оценить. Ссылка на переписку есть в разделе «Передать проект или ТЗ».'],
    ['Поможете с закупкой материалов?', 'Да. Обсудим, какие материалы нужны и какую часть закупки Вы хотите нам поручить.'],
    ['Какие условия оплаты и гарантии?', 'Работаем по договору с поэтапной оплатой. Принимаем наличную и безналичную оплату. Условия гарантии согласуем по Вашему объёму работ.']
  ])}`;
}

function scopeSection({ scopeTitle, scope, matrix, checklist }) {
  const body = matrix
    ? `<p class="table-hint">Прокрутите таблицу вправо, чтобы увидеть все столбцы.</p>
      <div class="comparison-scroll" role="region" aria-label="${scopeTitle}" tabindex="0">
        <table class="comparison"><thead><tr>${matrix.columns.map(text => `<th scope="col">${text}</th>`).join('')}</tr></thead>
        <tbody>${matrix.rows.map(([heading, ...cells]) => `<tr><th scope="row">${heading}</th>${cells.map(text => `<td>${text}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div><p class="scope-note">${matrix.note}</p>`
    : `<div class="scope-grid">${scope.map(([heading, copy]) => `<article><h3>${heading}</h3><p>${copy}</p></article>`).join('')}</div>`;
  return `<section class="section scope-section" id="scope"><div class="shell"><div class="section-header"><h2>${scopeTitle}</h2></div>
    ${body}${checklist ? `<details class="scope-checklist"><summary>${checklist[0]}</summary><ul>${checklist[1].map(([label, copy]) => `<li><strong>${label}.</strong> ${copy}</li>`).join('')}</ul></details>` : ''}</div></section>`;
}

function detailedServiceSections(item) {
  const { detail, slug, quiz } = item;
  const mode = quiz || 'brief';
  return `<section class="section scenarios-section" id="scenarios"><div class="shell">
    <div class="section-header"><h2>${detail.scenarioTitle}</h2></div>
    <div class="scope-grid scenario-grid">${detail.scenarios.map(([scenario, title, copy, action]) => `<article>
      <h3>${title}</h3><p>${copy}</p>
      ${button(action, mode, slug, 'outline', scenario)}
    </article>`).join('')}</div>
  </div></section>
  ${scopeSection(detail)}
  ${works(item.images.filter(([file]) => file !== item.example[0]).map(image => ({ image })), item)}
  ${reviews(slug)}<section class="section process-section" id="process"><div class="shell">
    <div class="section-header"><h2>${detail.processTitle}</h2></div>
    <ol class="process-grid">${detail.process.map(([title, copy]) => `<li><h3>${title}</h3><p>${copy}</p></li>`).join('')}</ol>
  </div></section>
  ${faq(item.faq)}`;
}

function servicePage(item) {
  const { detail, slug, quiz } = item;
  const mode = quiz || 'brief';
  return `<section class="hero service-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${home}">Главная</a><span aria-hidden="true">/</span><a href="${home}#services">Услуги</a><span aria-hidden="true">/</span><span aria-current="page">${item.nav}</span></nav>
    <div class="hero-layout"><div class="hero-copy"><p class="kicker">КАВКАЗСКИЕ МИНЕРАЛЬНЫЕ ВОДЫ</p><h1>${item.title}</h1>
    <p class="hero-intro">${item.intro}</p><p class="service-offer">${detail.offer}</p>
    <div class="actions">${button(item.action, mode, slug)}${detail.projectAction ? button(detail.projectAction, 'project', slug, 'outline') : ''}</div>
    ${detail.actionNote ? `<p class="action-note">${detail.actionNote}</p>` : ''}<div class="hero-routes" role="group" aria-label="Уточнить задачу">${detail.shortScenarios.map((text, index) => button(text, mode, slug, 'outline', detail.scenarios[index][0])).join('')}</div>
    <div class="hero-links"><a class="service-works-link" href="#quiz">Ответить на вопросы</a><a class="service-works-link" href="#works">Смотреть работы</a></div></div>
    <figure class="hero-media">${photo(item.images[0], { priority: true })}</figure></div></div></section>
    ${inlineQuiz(item)}
    ${detailedServiceSections(item)}`;
}

function legalPage(document) {
  const date = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(legalDate));
  return `<article class="section shell legal-page">
    <h1>${document.title}</h1>
    <p class="legal-date">Редакция от <time datetime="${legalDate}">${date}</time></p>
    ${document.body}
  </article>`;
}

function footer() {
  return `<footer class="site-footer"><div class="shell footer-layout">
    <a class="wordmark" href="${home}" aria-label="DART — главная"><span class="brand-mark" aria-hidden="true"></span>DART</a>
    <span>Ремонт и строительство на Кавминводах</span><a href="${home}#services">Услуги</a><a href="mailto:${contacts.email}">${contacts.email}</a>
    <div class="footer-legal">
      <span>${operator.shortName}, ИНН ${operator.inn}</span>
      <nav aria-label="Документы"><a href="./privacy.html">Политика обработки персональных данных</a><a href="./consent.html">Согласие на обработку персональных данных</a></nav>
    </div>
  </div></footer>`;
}

function page(service, { preview = false, legal = null } = {}) {
  const title = legal ? `${legal.title} | DART` : preview ? 'Варианты первого экрана | DART' : service ? `${service.title} на Кавминводах | DART` : 'DART — ремонт и строительство на Кавминводах';
  const mainContent = legal ? legalPage(legal) : preview ? heroPreview() : `${service ? servicePage(service) : homePage()}${contact(service)}`;
  return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${production ? '' : '<meta name="robots" content="noindex, nofollow">'}
<meta name="description" content="${legal ? `${legal.title} сайта dart26.ru` : service?.intro || 'DART. Ремонт квартир, строительство домов и коммерческих объектов, инженерные коммуникации на Кавказских Минеральных Водах.'}">
${legal ? `<link rel="canonical" href="${siteUrl}/${legal.file}">` : ''}
<title>${title}</title><link rel="icon" href="data:,"><link rel="stylesheet" href="./style.css?v=short-forms"><script defer src="./interactive.js?v=requests"></script>
</head><body>
${header(service, preview || Boolean(legal))}
<main id="content">${mainContent}</main>
${maxLink('floating')}
${footer()}
<dialog id="request-dialog" aria-labelledby="request-heading" data-max="${contacts.max}" data-consent-version="${legalVersion}"${production ? ' data-lead-endpoint="./lead.php"' : ''}><div class="dialog-layout"><div class="dialog-toolbar"><button type="button" class="dialog-close" aria-label="Закрыть">×</button></div><div id="request-content"></div></div></dialog>
</body></html>\n`;
}

const documents = legalDocuments(contacts, production);
await mkdir(root, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', root), page()),
  ...(production ? [] : [writeFile(new URL('hero-variants.html', root), page(undefined, { preview: true }))]),
  ...services.map(item => writeFile(new URL(item.slug + '.html', root), page(item))),
  ...documents.map(legal => writeFile(new URL(legal.file, root), page(undefined, { legal })))
]);
console.log(`Generated ${services.length + documents.length + (production ? 1 : 2)} pages in ${fileURLToPath(root)}`);
