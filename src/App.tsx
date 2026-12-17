import { useEffect, useState } from 'react'
import './App.css'

type Language = 'KZ' | 'RU'
type Analysis = {
  level: 'high' | 'medium' | 'low'
  reasons: string[]
  advice: string[]
}
type PasswordCheck = { key: string; passed: boolean }
type PasswordResult = {
  level: 'weak' | 'medium' | 'strong'
  checks: PasswordCheck[]
}

type LinkResult = {
  level: 'high' | 'medium' | 'low'
  url: string
  reasons: string[]
}

type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

type Question = {
  question: string
  options: string[]
  correct: number
  explanation: string
}

const gameData = {
  scenario: {
    KZ: [
      {
        question: 'Саған банк атынан «Картаңыз бұғатталды. Сілтемеге өтіңіз» деген SMS келді. Не істейсің?',
        options: ['Сілтемені ашып, деректерімді енгіземін', 'Банктің ресми қосымшасы арқылы тексеремін', 'SMS-ті достарыма жіберемін'],
        correct: 1,
        explanation: 'Дұрыс! Ақпаратты банктің ресми қосымшасы немесе нөмірі арқылы тексер.',
      },
      {
        question: 'Бейтаныс адам телефонға келген SMS-кодты сұрап тұр. Не істейсің?',
        options: ['Кодты жіберемін', 'Тек жартысын айтамын', 'Ешкімге бермеймін'],
        correct: 2,
        explanation: 'Дұрыс! Растау кодтарын ешкімге беруге болмайды.',
      },
      {
        question: 'Әлеуметтік желіде танысың ақша сұрап жазды. Не істейсің?',
        options: ['Бірден ақша жіберемін', 'Онымен басқа байланыс арнасы арқылы сөйлесемін', 'Банк картамның деректерін жіберемін'],
        correct: 1,
        explanation: 'Дұрыс! Оның аккаунты бұзылған болуы мүмкін. Жеке өзі екенін тексер.',
      },
    ],
    RU: [
      {
        question: 'Тебе пришло SMS якобы от банка: «Карта заблокирована. Перейдите по ссылке». Что сделаешь?',
        options: ['Открою ссылку и введу данные', 'Проверю через официальное приложение банка', 'Перешлю SMS друзьям'],
        correct: 1,
        explanation: 'Верно! Проверяй информацию через официальное приложение или номер банка.',
      },
      {
        question: 'Незнакомец просит SMS-код, пришедший на телефон. Что сделаешь?',
        options: ['Отправлю код', 'Назову половину кода', 'Никому не сообщу'],
        correct: 2,
        explanation: 'Верно! Никому нельзя сообщать коды подтверждения.',
      },
      {
        question: 'Знакомый просит деньги в социальной сети. Что сделаешь?',
        options: ['Сразу переведу деньги', 'Свяжусь с ним другим способом', 'Отправлю данные карты'],
        correct: 1,
        explanation: 'Верно! Его аккаунт могли взломать. Сначала убедись, что это действительно он.',
      },
    ],
  },
  truefalse: {
    KZ: [
      { question: 'Сенімді құпиясөзді досыңа жіберуге болады.', options: ['Шындық', 'Жалған'], correct: 1, explanation: 'Жалған! Құпиясөзді ешкіммен бөліспе.' },
      { question: 'Бейтаныс сілтемелерді ашу қауіпті болуы мүмкін.', options: ['Шындық', 'Жалған'], correct: 0, explanation: 'Дұрыс! Жалған сайттар деректеріңді ұрлауы мүмкін.' },
      { question: 'Әр аккаунтқа бірдей құпиясөз қолданған дұрыс.', options: ['Шындық', 'Жалған'], correct: 1, explanation: 'Жалған! Әр аккаунтқа бөлек құпиясөз қолдан.' },
      { question: 'Екі факторлы тексеру аккаунтты қосымша қорғайды.', options: ['Шындық', 'Жалған'], correct: 0, explanation: 'Дұрыс! 2FA аккаунтқа қосымша қорғаныс қабатын қосады.' },
    ],
    RU: [
      { question: 'Надёжный пароль можно отправить другу.', options: ['Правда', 'Ложь'], correct: 1, explanation: 'Ложь! Никогда не делись паролем.' },
      { question: 'Открывать неизвестные ссылки может быть опасно.', options: ['Правда', 'Ложь'], correct: 0, explanation: 'Верно! Поддельные сайты могут украсть твои данные.' },
      { question: 'Лучше использовать один пароль для всех аккаунтов.', options: ['Правда', 'Ложь'], correct: 1, explanation: 'Ложь! Используй отдельный пароль для каждого аккаунта.' },
      { question: 'Двухфакторная проверка дополнительно защищает аккаунт.', options: ['Правда', 'Ложь'], correct: 0, explanation: 'Верно! 2FA добавляет дополнительный уровень защиты.' },
    ],
  },
  timed: {
    KZ: [
      { question: 'http://kaspi-bonus.example.com', options: ['Қауіпті', 'Қауіпсіз'], correct: 0, explanation: 'Күмәнді домен. Банк атауы оның ресми екенін білдірмейді.' },
      { question: 'https://www.gov.kz', options: ['Қауіпті', 'Қауіпсіз'], correct: 1, explanation: 'Бұл мемлекеттік сайттың ресми домені.' },
      { question: 'http://halyk-secure.example.net', options: ['Қауіпті', 'Қауіпсіз'], correct: 0, explanation: 'Бұл ресми банк домені емес, күмәнді мекенжай.' },
      { question: 'https://www.egov.kz', options: ['Қауіпті', 'Қауіпсіз'], correct: 1, explanation: 'Бұл eGov порталының ресми домені.' },
      { question: 'http://kaspi-gift.example.org', options: ['Қауіпті', 'Қауіпсіз'], correct: 0, explanation: 'Күмәнді домен және сыйлық уәдесі — қауіп белгісі.' },
      { question: 'https://www.youtube.com', options: ['Қауіпті', 'Қауіпсіз'], correct: 1, explanation: 'Бұл YouTube платформасының ресми домені.' },
      { question: 'http://egov-login.example.com', options: ['Қауіпті', 'Қауіпсіз'], correct: 0, explanation: 'Ресми сайтқа ұқсатып жасалған басқа домен.' },
      { question: 'https://www.wikipedia.org', options: ['Қауіпті', 'Қауіпсіз'], correct: 1, explanation: 'Бұл Wikipedia сайтының ресми домені.' },
      { question: 'http://bank-prize.example.net', options: ['Қауіпті', 'Қауіпсіз'], correct: 0, explanation: 'Күмәнді домен. Сыйлық туралы уәдеге сақ бол.' },
      { question: 'https://www.microsoft.com', options: ['Қауіпті', 'Қауіпсіз'], correct: 1, explanation: 'Бұл Microsoft компаниясының ресми домені.' },
    ],
    RU: [
      { question: 'http://kaspi-bonus.example.com', options: ['Опасная', 'Безопасная'], correct: 0, explanation: 'Подозрительный домен. Название банка не делает его официальным.' },
      { question: 'https://www.gov.kz', options: ['Опасная', 'Безопасная'], correct: 1, explanation: 'Это официальный домен государственного сайта.' },
      { question: 'http://halyk-secure.example.net', options: ['Опасная', 'Безопасная'], correct: 0, explanation: 'Это не официальный домен банка.' },
      { question: 'https://www.egov.kz', options: ['Опасная', 'Безопасная'], correct: 1, explanation: 'Это официальный домен портала eGov.' },
      { question: 'http://kaspi-gift.example.org', options: ['Опасная', 'Безопасная'], correct: 0, explanation: 'Подозрительный домен и обещание подарка — признаки риска.' },
      { question: 'https://www.youtube.com', options: ['Опасная', 'Безопасная'], correct: 1, explanation: 'Это официальный домен YouTube.' },
      { question: 'http://egov-login.example.com', options: ['Опасная', 'Безопасная'], correct: 0, explanation: 'Другой домен, который пытается выглядеть как официальный сайт.' },
      { question: 'https://www.wikipedia.org', options: ['Опасная', 'Безопасная'], correct: 1, explanation: 'Это официальный домен Wikipedia.' },
      { question: 'http://bank-prize.example.net', options: ['Опасная', 'Безопасная'], correct: 0, explanation: 'Подозрительный домен. Будь осторожна с обещаниями подарков.' },
      { question: 'https://www.microsoft.com', options: ['Опасная', 'Безопасная'], correct: 1, explanation: 'Это официальный домен Microsoft.' },
    ],
  },
  links: {
    KZ: [
      { question: 'Қай мекенжай күмәнді?', options: ['https://www.gov.kz', 'http://egov-kz.example.com', 'https://www.egov.kz'], correct: 1, explanation: 'egov-kz.example.com — ресми egov.kz домені емес.' },
      { question: 'Қай мекенжай күмәнді?', options: ['https://kaspi.kz', 'https://www.gov.kz', 'http://kaspi-prize.example.net'], correct: 2, explanation: 'Бұл ресми Kaspi домені емес. Сыйлық туралы уәдеге сақ бол.' },
      { question: 'Қай мекенжай күмәнді?', options: ['https://www.microsoft.com', 'http://microsoft-login.example.org', 'https://www.youtube.com'], correct: 1, explanation: 'microsoft-login.example.org — Microsoft-тың ресми домені емес.' },
    ],
    RU: [
      { question: 'Какой адрес подозрительный?', options: ['https://www.gov.kz', 'http://egov-kz.example.com', 'https://www.egov.kz'], correct: 1, explanation: 'egov-kz.example.com — не официальный домен egov.kz.' },
      { question: 'Какой адрес подозрительный?', options: ['https://kaspi.kz', 'https://www.gov.kz', 'http://kaspi-prize.example.net'], correct: 2, explanation: 'Это не официальный домен Kaspi. Будь осторожна с обещаниями подарков.' },
      { question: 'Какой адрес подозрительный?', options: ['https://www.microsoft.com', 'http://microsoft-login.example.org', 'https://www.youtube.com'], correct: 1, explanation: 'microsoft-login.example.org — не официальный домен Microsoft.' },
    ],
  },
}

function App() {
  const [language, setLanguage] = useState<Language>('KZ')
  const [activePage, setActivePage] = useState('home')
  const [message, setMessage] = useState('')
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [linkUrl, setLinkUrl] = useState('')
const [linkResult, setLinkResult] = useState<LinkResult | null>(null)
const [vtMessage, setVtMessage] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordResult, setPasswordResult] = useState<PasswordResult | null>(null)

const [tutorQuestion, setTutorQuestion] = useState('')
const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
const [tutorLoading, setTutorLoading] = useState(false)

  const [game, setGame] = useState('')
  const [gameIndex, setGameIndex] = useState(0)
  const [gameScore, setGameScore] = useState(0)
  const [gameAnswer, setGameAnswer] = useState<number | null>(null)
  const [seconds, setSeconds] = useState(60)
  const [gameFinished, setGameFinished] = useState(false)
  const [matchSelected, setMatchSelected] = useState<number | null>(null)
  const [matchOrder, setMatchOrder] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [matchMessage, setMatchMessage] = useState('')

  const t = {
    KZ: {
      subtitle: 'Жеке киберқауіпсіздік көмекшісі',
      home: 'Басты бет', scan: 'Алаяқтықты тексеру',
      password: 'Құпиясөз қауіпсіздігі', tutor: 'Киберкеңесші',
      quiz: 'Білімді тексеру', welcome: 'Цифрлық әлемде өзіңді қорға.',
      description: 'Интернеттегі қауіптерді анықта, жеке деректеріңді қорға және киберқауіпсіздік біліміңді арттыр.',
      start: 'Жұмысты бастау', modules: 'Қауіпсіздік құралдары',
      status: 'Жүйе белсенді', homeTitle: 'Қош келдің!',
      scanTitle: 'Күмәнді хабарламаны тексер',
      scanDescription: 'SMS, WhatsApp хабарламасын немесе сілтемені енгіз. ScamLens оның қауіпті белгілерін анықтауға көмектеседі.',
      placeholder: 'Мысалы: Сіздің картаңыз бұғатталды. Оны ашу үшін мына сілтемеге өтіңіз...',
      analyze: 'Тексеруді бастау', clear: 'Тазарту',
      inputLabel: 'Хабарлама немесе сілтеме', result: 'Талдау нәтижесі',
      high: 'ЖОҒАРЫ ҚАУІП', medium: 'ОРТАША ҚАУІП', low: 'ТӨМЕН ҚАУІП',
      reasons: 'Күмәнді белгілер', advice: 'Ұсыныстар',
      empty: 'Алдымен хабарлама немесе сілтеме енгіз.',
      short: 'Талдау үшін кемінде 5 таңба енгіз.',
      noReasons: 'Белгілі күмәнді белгілер анықталған жоқ. Бұл хабарламаның толық қауіпсіз екенін білдірмейді.',
      adviceItems: ['Күмәнді сілтемелерді ашпа.', 'Құпиясөзді, SMS-кодты немесе банк деректерін ешкімге берме.', 'Ақпаратты ұйымның ресми сайты немесе телефоны арқылы тексер.'],
      statusLabel: 'Қорғалған орта',
      passTitle: 'Құпиясөзің қаншалықты қауіпсіз?',
      passDescription: 'Құпиясөзді енгіз. PassScope оның беріктігін бағалап, әлсіз тұстарын көрсетеді.',
      passInput: 'Құпиясөз', passPlaceholder: 'Құпиясөзіңді енгіз...',
      passAnalyze: 'Құпиясөзді тексеру', passGenerate: 'Қауіпсіз құпиясөз жасау',
      passClear: 'Тазарту', passWeak: 'ӘЛСІЗ', passMedium: 'ОРТАША',
      passStrong: 'КҮШТІ', passResult: 'Құпиясөзді бағалау',
      passChecks: 'Қауіпсіздік талаптары', passAdvice: 'Ұсыныстар',
      passEmpty: 'Алдымен құпиясөз енгіз.',
      checkLength: 'Кемінде 12 таңба', checkUpper: 'Бас әріп бар',
      checkLower: 'Кіші әріп бар', checkNumber: 'Сан бар',
      checkSymbol: 'Арнайы таңба бар', checkCommon: 'Кең таралған құпиясөз емес',
      checkRepeat: 'Қайталанатын немесе тізбекті таңбалар аз',
      passTip: 'Құпиясөз тек осы құрылғыда тексеріледі. Ол серверге жіберілмейді.',
      passAdviceWeak: 'Құпиясөзді ұзартып, бас және кіші әріптерді, сандар мен арнайы таңбаларды араластыр.',
      passAdviceCommon: '123456, password немесе qwerty сияқты кең таралған құпиясөздерді қолданба.',
      passAdviceStrong: 'Әр аккаунтқа жеке құпиясөз қолдан. Оларды құпиясөз менеджерінде сақта.',
      passGenerated: 'Жаңа құпиясөз жасалды. Оны қауіпсіз жерге сақта.',
      tutorTitle: 'Киберқауіпсіздік туралы сұрағың бар ма?',
      tutorDescription: 'CyberTutor интернеттегі қауіптерді түсінуге және жеке деректеріңді қорғауға көмектеседі.',
      tutorAsk: 'Сұрағыңды жаз', tutorPlaceholder: 'Мысалы: Фишинг деген не және одан қалай қорғанамын?',
      tutorSend: 'Сұрау', tutorSuggestionsTitle: 'Мына тақырыптардан бастауға болады:',
      tutorAnswerTitle: 'CyberTutor жауабы',
      tutorEmpty: 'Алдымен сұрағыңды жаз.',
      tutorDisclaimer: 'Бұл кеңестер ақпараттық мақсатта беріледі. Күмәнді жағдайларда ресми ұйымдарға тікелей хабарлас.',
      tutorSuggestions: ['Фишинг деген не?', 'Аккаунтымды қалай қорғаймын?', 'Екі факторлы тексеру деген не?', 'Қоғамдық Wi-Fi қауіпсіз бе?'],
      gamesTitle: 'Киберқауіпсіздік ойындары',
      gamesDescription: 'Ойын арқылы киберқауіптерді танып, дұрыс шешім қабылдауды үйрен.',
      play: 'Ойнау', back: 'Ойындарға қайту', question: 'Сұрақ',
      next: 'Келесі', correct: 'Дұрыс жауап!', wrong: 'Қате жауап.',
      finished: 'Ойын аяқталды!', score: 'Дұрыс жауаптар саны:',
      time: 'Уақыт', seconds: 'секунд', matchInstruction: 'Сол жақтағы ұғымды оң жақтағы анықтамамен сәйкестендір.',
      matchDone: 'Барлық ұғым дұрыс сәйкестендірілді!', retry: 'Қайта ойнау',
    },
    RU: {
      subtitle: 'Персональный помощник по кибербезопасности',
      home: 'Главная', scan: 'Проверка мошенничества',
      password: 'Безопасность пароля', tutor: 'Киберконсультант',
      quiz: 'Проверка знаний', welcome: 'Защити себя в цифровом мире.',
      description: 'Выявляй интернет-угрозы, защищай личные данные и повышай свою грамотность в кибербезопасности.',
      start: 'Начать работу', modules: 'Инструменты безопасности',
      status: 'Система активна', homeTitle: 'Добро пожаловать!',
      scanTitle: 'Проверь подозрительное сообщение',
      scanDescription: 'Вставь SMS, сообщение из WhatsApp или ссылку. ScamLens поможет выявить подозрительные признаки.',
      placeholder: 'Например: Ваша карта заблокирована. Перейдите по ссылке, чтобы восстановить доступ...',
      analyze: 'Начать проверку', clear: 'Очистить',
      inputLabel: 'Сообщение или ссылка', result: 'Результат анализа',
      high: 'ВЫСОКИЙ РИСК', medium: 'СРЕДНИЙ РИСК', low: 'НИЗКИЙ РИСК',
      reasons: 'Подозрительные признаки', advice: 'Рекомендации',
      empty: 'Сначала введи сообщение или ссылку.',
      short: 'Введи не менее 5 символов для анализа.',
      noReasons: 'Известных подозрительных признаков не обнаружено. Это не гарантирует безопасность сообщения.',
      adviceItems: ['Не открывай подозрительные ссылки.', 'Не сообщай никому пароли, SMS-коды и банковские данные.', 'Проверяй информацию через официальный сайт или телефон организации.'],
      statusLabel: 'Защищённая среда',
      passTitle: 'Насколько надёжен твой пароль?',
      passDescription: 'Введи пароль. PassScope оценит его надёжность и покажет слабые места.',
      passInput: 'Пароль', passPlaceholder: 'Введи свой пароль...',
      passAnalyze: 'Проверить пароль', passGenerate: 'Создать надёжный пароль',
      passClear: 'Очистить', passWeak: 'СЛАБЫЙ', passMedium: 'СРЕДНИЙ',
      passStrong: 'СИЛЬНЫЙ', passResult: 'Оценка пароля',
      passChecks: 'Требования безопасности', passAdvice: 'Рекомендации',
      passEmpty: 'Сначала введи пароль.',
      checkLength: 'Не менее 12 символов', checkUpper: 'Есть заглавная буква',
      checkLower: 'Есть строчная буква', checkNumber: 'Есть цифра',
      checkSymbol: 'Есть специальный символ', checkCommon: 'Пароль не является распространённым',
      checkRepeat: 'Мало повторяющихся или последовательных символов',
      passTip: 'Пароль проверяется только на этом устройстве. Он не отправляется на сервер.',
      passAdviceWeak: 'Увеличь длину пароля и смешай заглавные и строчные буквы, цифры и специальные символы.',
      passAdviceCommon: 'Не используй распространённые пароли вроде 123456, password или qwerty.',
      passAdviceStrong: 'Используй отдельный пароль для каждого аккаунта. Храни их в менеджере паролей.',
      passGenerated: 'Новый пароль создан. Сохрани его в безопасном месте.',
      tutorTitle: 'Есть вопрос о кибербезопасности?',
      tutorDescription: 'CyberTutor поможет разобраться в интернет-угрозах и защитить личные данные.',
      tutorAsk: 'Задай свой вопрос', tutorPlaceholder: 'Например: Что такое фишинг и как от него защититься?',
      tutorSend: 'Спросить', tutorSuggestionsTitle: 'Можешь начать с этих тем:',
      tutorAnswerTitle: 'Ответ CyberTutor',
      tutorEmpty: 'Сначала напиши свой вопрос.',
      tutorDisclaimer: 'Советы предоставляются в информационных целях. В сомнительных ситуациях обращайся напрямую в официальные организации.',
      tutorSuggestions: ['Что такое фишинг?', 'Как защитить свой аккаунт?', 'Что такое двухфакторная проверка?', 'Безопасен ли общественный Wi-Fi?'],
      gamesTitle: 'Игры по кибербезопасности',
      gamesDescription: 'Учись распознавать киберугрозы и принимать правильные решения через игру.',
      play: 'Играть', back: 'Назад к играм', question: 'Вопрос',
      next: 'Далее', correct: 'Правильный ответ!', wrong: 'Неправильный ответ.',
      finished: 'Игра завершена!', score: 'Правильных ответов:',
      time: 'Время', seconds: 'сек.', matchInstruction: 'Соедини термин слева с определением справа.',
      matchDone: 'Все термины сопоставлены правильно!', retry: 'Играть снова',
    },
  }[language]

  const modules = [
    { id: 'scan', number: '01', name: 'ScamLens', description: language === 'KZ' ? 'Күмәнді сілтемелер мен хабарламаларды тексеру' : 'Проверка подозрительных ссылок и сообщений', icon: '⌕' },
    { id: 'password', number: '02', name: 'PassScope', description: language === 'KZ' ? 'Құпиясөздің беріктігін бағалау және генерациялау' : 'Оценка надёжности и генерация паролей', icon: '◈' },
    { id: 'tutor', number: '03', name: 'CyberTutor', description: language === 'KZ' ? 'Киберқауіпсіздік бойынша жеке кеңесші' : 'Персональный помощник по кибербезопасности', icon: '⌘' },
    { id: 'quiz', number: '04', name: 'HumanFirewall', description: language === 'KZ' ? 'Интерактивті ойындар арқылы біліміңді тексер' : 'Проверь знания с помощью интерактивных игр', icon: '◎' },
  ]

  const games = [
    { id: 'matching', title: language === 'KZ' ? 'Сәйкестендіру ойыны' : 'Игра на соответствие', description: language === 'KZ' ? 'Киберқауіпсіздік ұғымдарын мағынасымен сәйкестендір.' : 'Соедини термины с их значениями.', icon: '◈' },
    { id: 'scenario', title: language === 'KZ' ? 'Ситуациялық ойын' : 'Ситуационная игра', description: language === 'KZ' ? 'Өмірлік жағдайларда дұрыс шешім қабылда.' : 'Принимай решения в реальных ситуациях.', icon: '◎' },
    { id: 'timed', title: language === 'KZ' ? 'Жылдамдық ойыны' : 'Игра на скорость', description: language === 'KZ' ? '60 секундта күмәнді сілтемелерді анықта.' : 'Определи подозрительные ссылки за 60 секунд.', icon: '◷' },
    { id: 'truefalse', title: language === 'KZ' ? 'Шындық па, жалған ба?' : 'Правда или ложь?', description: language === 'KZ' ? 'Киберқауіпсіздік туралы тұжырымдарды тексер.' : 'Проверь утверждения о кибербезопасности.', icon: '✓' },
    { id: 'links', title: language === 'KZ' ? 'Қауіпті сілтемені тап' : 'Найди опасную ссылку', description: language === 'KZ' ? 'Жалған сайт мекенжайларын ажырат.' : 'Научись отличать поддельные адреса сайтов.', icon: '⌕' },
  ]

const pageNames: Record<string, string> = {
  home: t.homeTitle,
  scan: 'ScamLens',
links: language === 'KZ' ? 'Сілтемені тексеру' : 'Проверка ссылок',  password: 'PassScope',
  tutor: 'CyberTutor',
  quiz: 'HumanFirewall',
}

  function analyzeMessage() {
    const text = message.trim().toLowerCase()
    if (!text) { alert(t.empty); return }
    if (text.length < 5) { alert(t.short); return }

    const rules = [
      { pattern: /http:\/\/|https:\/\//i, kz: 'Хабарламада веб-сілтеме бар.', ru: 'В сообщении присутствует веб-ссылка.', points: 1 },
      { pattern: /bit\.ly|tinyurl|t\.co|cutt\.ly|is\.gd|rb\.gy/i, kz: 'Қысқартылған сілтеме қолданылған. Нақты мекенжай жасырын болуы мүмкін.', ru: 'Использована сокращённая ссылка. Настоящий адрес может быть скрыт.', points: 2 },
      { pattern: /пароль|құпиясөз|password|код|кодты|sms|otp|cvv|pin/i, kz: 'Құпиясөз, растау коды немесе банк деректері сұралуы мүмкін.', ru: 'Возможно, запрашиваются пароль, код подтверждения или банковские данные.', points: 2 },
      { pattern: /шұғыл|тез арада|дереу|срочно|немедленно|сегодня|сейчас|urgent|immediately/i, kz: 'Асықтыру немесе шұғыл әрекет етуге қысым жасау байқалады.', ru: 'Обнаружено давление с требованием срочно действовать.', points: 2 },
      { pattern: /ұтыс|жеңдіңіз|сыйлық|бонус|вы выиграли|подарок|приз|розыгрыш|выигрыш/i, kz: 'Күтпеген ұтыс немесе сыйлық туралы уәде берілген.', ru: 'Обнаружено обещание неожиданного выигрыша или подарка.', points: 2 },
      { pattern: /бұғатталды|блокирован|заблокирован|аккаунт жабылады|есептік жазба/i, kz: 'Аккаунтты немесе картаны бұғаттау арқылы қорқыту белгісі бар.', ru: 'Есть признак запугивания блокировкой аккаунта или карты.', points: 2 },
      { pattern: /банк|карта|kaspi|halyk|jusan|forte|egov/i, kz: 'Банк немесе ресми қызмет атауы қолданылған. Жіберушінің шынайылығын тексер.', ru: 'Упоминается банк или официальный сервис. Проверь подлинность отправителя.', points: 1 },
    ]

    let score = 0
    const reasons: string[] = []
    rules.forEach((rule) => {
      if (rule.pattern.test(text)) {
        reasons.push(language === 'KZ' ? rule.kz : rule.ru)
        score += rule.points
      }
    })
    setAnalysis({
      level: score >= 4 ? 'high' : score >= 2 ? 'medium' : 'low',
      reasons,
      advice: t.adviceItems,
    })
  }
async function analyzeLink() {
  const value = linkUrl.trim()

  if (!value) {
    setVtMessage('Алдымен сілтеме енгізіңіз.')
    return
  }

  const normalizedUrl = /^https?:\/\//i.test(value)
    ? value
    : `https://${value}`

  setLinkResult(null)
  setVtMessage('Сілтеме VirusTotal жүйесіне жіберілуде...')

  try {
    const submitResponse = await fetch(
      'http://localhost:3001/api/scan-url',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: normalizedUrl }),
      }
    )

    const submission = await submitResponse.json()

    if (!submitResponse.ok) {
      throw new Error(submission.error || 'Сілтемені жіберу қатесі')
    }

    setVtMessage('VirusTotal талдап жатыр...')

    for (let attempt = 0; attempt < 3; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 15000))

      const resultResponse = await fetch(
        `http://localhost:3001/api/scan-result/${encodeURIComponent(submission.analysisId)}`
      )

      const result = await resultResponse.json()

      if (!resultResponse.ok) {
        throw new Error(result.error || 'Нәтижені алу қатесі')
      }

      if (result.status === 'completed') {
        const stats = result.stats || {}
        const malicious = stats.malicious || 0
        const suspicious = stats.suspicious || 0

        const level: LinkResult['level'] =
          malicious > 0 ? 'high' :
          suspicious > 0 ? 'medium' : 'low'

        setLinkResult({
          level,
          url: normalizedUrl,
          reasons: [
            `Зиянды деп белгіленгені: ${malicious}`,
            `Күмәнді деп белгіленгені: ${suspicious}`,
            `Қауіпсіз деп белгіленгені: ${stats.harmless || 0}`,
            `Белгісіз нәтижелер: ${stats.undetected || 0}`,
          ],
        })

        setVtMessage('VirusTotal талдауы аяқталды.')
        return
      }
    }

    setVtMessage('Талдау әлі аяқталған жоқ. Кейін қайта тексеріңіз.')

  } catch (error) {
    setVtMessage(
      error instanceof Error ? error.message : 'Белгісіз қате'
    )
  }
}

  function clearAnalysis() { setMessage(''); setAnalysis(null) }

  function analyzePassword() {
    if (!password) { alert(t.passEmpty); return }
    const common = ['123456', '12345678', '123456789', 'password', 'qwerty', 'qwerty123', 'admin', 'admin123', 'letmein', 'welcome', 'iloveyou', '111111', 'пароль', 'qazwsx']
    const lower = password.toLowerCase()
    const sequence = /0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwer|asdf/i.test(password)
    const repeated = /(.)\1{2,}/.test(password)
    const checks: PasswordCheck[] = [
      { key: 'length', passed: password.length >= 12 },
      { key: 'upper', passed: /[A-ZА-ЯЁ]/.test(password) },
      { key: 'lower', passed: /[a-zа-яё]/.test(password) },
      { key: 'number', passed: /\d/.test(password) },
      { key: 'symbol', passed: /[^A-Za-zА-Яа-яЁё0-9]/.test(password) },
      { key: 'common', passed: !common.includes(lower) },
      { key: 'pattern', passed: !sequence && !repeated },
    ]
    const score = checks.filter((item) => item.passed).length
    setPasswordResult({ level: score >= 6 ? 'strong' : score >= 4 ? 'medium' : 'weak', checks })
  }

  function generatePassword() {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
    const lower = 'abcdefghijkmnopqrstuvwxyz'
    const numbers = '23456789'
    const symbols = '!@#$%&*?'
    const all = upper + lower + numbers + symbols
    const randomIndex = (max: number) => {
      const values = new Uint32Array(1)
      window.crypto.getRandomValues(values)
      return values[0] % max
    }
    const chars = [
      upper[randomIndex(upper.length)],
      lower[randomIndex(lower.length)],
      numbers[randomIndex(numbers.length)],
      symbols[randomIndex(symbols.length)],
    ]
    while (chars.length < 16) chars.push(all[randomIndex(all.length)])
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1)
      ;[chars[i], chars[j]] = [chars[j], chars[i]]
    }
    setPassword(chars.join(''))
    setPasswordResult(null)
    setShowPassword(true)
    alert(t.passGenerated)
  }

  function clearPassword() { setPassword(''); setPasswordResult(null); setShowPassword(false) }

async function askCyberTutor(question = tutorQuestion) { //////////////////
    const text = question.trim()

    if (!text) {
      alert(t.tutorEmpty)
      return
    }

    if (tutorLoading) return

    const updatedMessages: ChatMessage[] = [
      ...chatMessages,
      { role: 'user', content: text },
    ]

    setChatMessages(updatedMessages)
    setTutorQuestion('')
    setTutorLoading(true)

    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'AI көмекшісімен байланысу қатесі')
      }

      if (!data.reply) {
        throw new Error('AI бос жауап қайтарды. Қайта байқап көріңіз.')
      }

      setChatMessages((previous) => [
        ...previous,
        { role: 'assistant', content: data.reply },
      ])
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Белгісіз қате пайда болды.'

      setChatMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: `Қате: ${errorMessage}`,
        },
      ])
    } finally {
      setTutorLoading(false)
    }
  }   /////////////


  const checkLabels: Record<string, string> = {
    length: t.checkLength, upper: t.checkUpper, lower: t.checkLower,
    number: t.checkNumber, symbol: t.checkSymbol, common: t.checkCommon,
    pattern: t.checkRepeat,
  }

  function startGame(id: string) {
    setGame(id)
    setGameIndex(0)
    setGameScore(0)
    setGameAnswer(null)
    setGameFinished(false)
    setSeconds(60)
    setMatchSelected(null)
    setMatched([])
    setMatchMessage('')
    setMatchOrder([2, 4, 1, 3, 0])
  }

  function getQuestions(): Question[] {
    if (game === 'scenario') return gameData.scenario[language]
    if (game === 'truefalse') return gameData.truefalse[language]
    if (game === 'timed') return gameData.timed[language]
    if (game === 'links') return gameData.links[language]
    return []
  }

  function answerGame(index: number) {
    if (gameAnswer !== null) return
    const current = getQuestions()[gameIndex]
    if (!current) return
    setGameAnswer(index)
    if (index === current.correct) setGameScore((score) => score + 1)
  }

  function nextGameQuestion() {
    if (gameIndex + 1 >= getQuestions().length) {
      setGameFinished(true)
    } else {
      setGameIndex((index) => index + 1)
      setGameAnswer(null)
    }
  }

useEffect(() => {
  if (game !== 'timed' || gameFinished) return

  const timer = window.setInterval(() => {
    setSeconds((prev) => {
      if (prev <= 1) return 0
      return prev - 1
    })
  }, 1000)

  return () => window.clearInterval(timer)
}, [game, gameFinished])

useEffect(() => {
  if (game === 'timed' && seconds === 0 && !gameFinished) {
    setGameFinished(true)
  }
}, [game, seconds, gameFinished])

function chooseMatch(index: number) {
  if (gameFinished || matched.includes(index)) return

  setMatchSelected(index)
  setMatchMessage('')
}

  const matchPairs = language === 'KZ'
    ? [
        ['Фишинг', 'Жалған хабарламамен дерек ұрлау'],
        ['2FA', 'Екі факторлы растау'],
        ['VPN', 'Желідегі байланысты қорғау'],
        ['Антивирус', 'Зиянды бағдарламаларды анықтау'],
        ['Құпиясөз', 'Аккаунтты қорғау коды'],
      ]
    : [
        ['Фишинг', 'Кража данных через поддельные сообщения'],
        ['2FA', 'Двухфакторное подтверждение'],
        ['VPN', 'Защита сетевого соединения'],
        ['Антивирус', 'Обнаружение вредоносных программ'],
        ['Пароль', 'Код для защиты аккаунта'],
      ]

function selectMatchDefinition(pairIndex: number) {
  console.log('DEFINITION CLICKED:', pairIndex)
  if (gameFinished || matchSelected === null) return
  if (matched.includes(pairIndex)) return

  const selectedTerm = matchSelected

  if (pairIndex === selectedTerm) {
    const next = [...matched, selectedTerm]
    setMatched(next)
    setMatchMessage(
      language === 'KZ'
        ? '✓ Дұрыс сәйкестік!'
        : '✓ Правильное совпадение!'
    )

    if (next.length === matchPairs.length) {
      setGameScore(matchPairs.length)
      setGameFinished(true)
    }
  } else {
    setMatchMessage(
      language === 'KZ'
        ? 'Қате! Қайта байқап көр.'
        : 'Ошибка! Попробуй ещё раз.'
    )
  }

  setMatchSelected(null)
}
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">V</div>
          <div><h2>VIGIL<span> AI</span></h2><p>{t.subtitle}</p></div>
        </div>
        <div className="menu-label">{language === 'KZ' ? 'МӘЗІР' : 'МЕНЮ'}</div>
<nav>
  {[
    ['home', '⌂', t.home],
    ['scan', '⌕', t.scan],
['links', '↗️', language === 'KZ' ? 'Сілтемені тексеру' : 'Проверка ссылок'],
    ['password', '◈', t.password],
    ['tutor', '⌘', t.tutor],
    ['quiz', '◎', t.quiz],
  ].map(([id, icon, label]) => (
    <button
      key={id}
      className={activePage === id ? 'nav-item active' : 'nav-item'}
      onClick={() => setActivePage(id)}
    >
      <span>{icon}</span>{label}
    </button>
  ))}
</nav>
        <div className="sidebar-bottom">
          <div className="security-status"><span className="status-dot"></span><span>{t.status}</span></div>
          <p>VIGIL AI · 2026</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">VIGIL AI / {pageNames[activePage]}</div>
          <div className="top-actions">
            <span className="online-label"><span className="status-dot"></span>{t.statusLabel}</span>
            <div className="language-switch">
              <button className={language === 'KZ' ? 'selected' : ''} onClick={() => setLanguage('KZ')}>KZ</button>
              <button className={language === 'RU' ? 'selected' : ''} onClick={() => setLanguage('RU')}>RU</button>
            </div>
          </div>
        </header>

        {activePage === 'home' && (
          <div className="dashboard">
            <section className="hero-section">
              <div className="hero-content">
                <div className="eyebrow"><span className="status-dot"></span>PERSONAL CYBERSECURITY ASSISTANT</div>
                <h1>{t.welcome}</h1>
                <p>{t.description}</p>
                <button className="primary-button" onClick={() => setActivePage('scan')}>{t.start} <span>→</span></button>
              </div>
              <div className="hero-visual">
                <div className="orbit orbit-one"></div>
                <div className="orbit orbit-two"></div>
                <div className="shield">⬡</div>
                <div className="shield-core">V</div>
                <div className="orbit-dot"></div>
              </div>
            </section>
            <section className="modules-section">
              <div className="section-heading">
                <div><div className="section-overline">VIGIL AI TOOLS</div><h2>{t.modules}</h2></div>
                <span className="module-count">04 MODULES</span>
              </div>
              <div className="module-grid">
                {modules.map((module) => (
                  <button className="module-card" key={module.id} onClick={() => setActivePage(module.id)}>
                    <div className="module-top"><span className="module-icon">{module.icon}</span><span className="module-number">{module.number}</span></div>
                    <h3>{module.name}</h3><p>{module.description}</p>
                    <div className="module-open">{language === 'KZ' ? 'Ашу' : 'Открыть'} <span>↗️</span></div>
                  </button>
                ))}
              </div>
            </section>
            <footer><span>VIGIL AI © 2026</span><span>Stay Alert. Stay Secure.</span></footer>
          </div>
        )}

        {activePage === 'scan' && (
          <div className="scan-page">
            <div className="scan-heading">
              <div className="section-overline">SCAMLENS · THREAT ANALYSIS</div>
              <h1>{t.scanTitle}</h1><p>{t.scanDescription}</p>
            </div>
            <div className="scan-card">
              <div className="scan-card-title"><span className="scan-icon">⌕</span><div><h2>{t.inputLabel}</h2><p>SCAMLENS ANALYZER</p></div></div>
              <textarea value={message} onChange={(e) => { setMessage(e.target.value); setAnalysis(null) }} placeholder={t.placeholder} maxLength={5000} />
              <div className="scan-card-footer">
                <span>{message.length} / 5000</span>
                <div><button className="clear-button" onClick={clearAnalysis}>{t.clear}</button><button className="primary-button" onClick={analyzeMessage}>{t.analyze} →</button></div>
              </div>
            </div>
            {analysis && (
              <div className="analysis-result">
                <div className="result-header">
                  <div><div className="section-overline">ANALYSIS REPORT</div><h2>{t.result}</h2></div>
                  <span className={`risk-badge ${analysis.level}`}>{analysis.level === 'high' ? t.high : analysis.level === 'medium' ? t.medium : t.low}</span>
                </div>
                <div className={`risk-indicator ${analysis.level}`}><span></span><span></span><span></span></div>
                <h3>{t.reasons}</h3>
                {analysis.reasons.length > 0 ? <ul className="result-list">{analysis.reasons.map((reason, index) => <li key={index}><span>!</span>{reason}</li>)}</ul> : <p className="no-reasons">{t.noReasons}</p>}
                <h3>{t.advice}</h3>
                <ul className="result-list advice-list">{analysis.advice.map((item, index) => <li key={index}><span>✓</span>{item}</li>)}</ul>
                <p className="analysis-note">{language === 'KZ' ? 'Ескерту: бұл автоматты алдын ала талдау. Нәтиже хабарламаның қауіпсіздігіне кепілдік бермейді.' : 'Важно: это автоматический предварительный анализ. Результат не гарантирует безопасность сообщения.'}</p>
              </div>
            )}
          </div>
        )}

{activePage === 'links' && (
          <div className="scan-page">
            <div className="scan-heading">
              <div>
                <div className="section-overline">VIGIL AI · LINK SECURITY</div>
                <h1>{language === 'KZ' ? 'Сілтемені тексеру' : 'Проверка ссылок'}</h1>
                <p>
                  {language === 'KZ'
                    ? 'Күмәнді сілтемелерді тексеріп, ықтимал қауіп белгілерін анықта.'
                    : 'Проверяй подозрительные ссылки и выявляй возможные признаки угроз.'}
                </p>
              </div>
              <span className="scan-icon">↗</span>
            </div>

            <div className="scan-card">
              <div className="scan-card-title">
                <span className="scan-icon">🔗</span>
                <div>
                  <h2>
                    {language === 'KZ' ? 'Сілтемені тексеру' : 'Проверка ссылки'}
                  </h2>
                  <p>LINK ANALYZER</p>
                </div>
              </div>

              <input
                type="text"
                value={linkUrl}
                onChange={(e) => {
                  setLinkUrl(e.target.value)
                  setLinkResult(null)
                }}
                placeholder="https://example.com"
              />

              <div className="pass-actions">
                <button
                  className="clear-button"
                  onClick={() => {
                    setLinkUrl('')
                    setLinkResult(null)
                  }}
                >
                  {language === 'KZ' ? 'Тазарту' : 'Очистить'}
                </button>

                <button
                  className="primary-button"
                  onClick={analyzeLink}
                >
                  {language === 'KZ' ? 'Тексеру →' : 'Проверить →'}
                </button>
              </div>

              <p className="pass-privacy">
                🔒 {language === 'KZ'
                  ? 'Сілтеме алдын ала жергілікті ережелер арқылы талданады.'
                  : 'Ссылка предварительно анализируется локальными правилами.'}
              </p>
            </div>
{vtMessage && (
  <p className="analysis-note">{vtMessage}</p>
)}
            {linkResult && (
              <div className="analysis-result">
                <div className="result-header">
                  <div>
                    <div className="section-overline">LINK SECURITY REPORT</div>
                    <h2>
                      {language === 'KZ' ? 'Тексеру нәтижесі' : 'Результат проверки'}
                    </h2>
                  </div>

                  <span className={`risk-badge ${linkResult.level}`}>
                    {linkResult.level === 'high'
                      ? language === 'KZ' ? 'Жоғары қауіп' : 'Высокий риск'
                      : linkResult.level === 'medium'
                        ? language === 'KZ' ? 'Орташа қауіп' : 'Средний риск'
                        : language === 'KZ' ? 'Белгі табылмады' : 'Признаков не найдено'}
                  </span>
                </div>

                <p>
                  <strong>URL:</strong> {linkResult.url || linkUrl}
                </p>

                <h3>
                  {language === 'KZ' ? 'Анықталған белгілер' : 'Обнаруженные признаки'}
                </h3>

                <ul className="result-list">
                  {linkResult.reasons.map((reason, index) => (
                    <li key={index}>{reason}</li>
                  ))}
                </ul>

                <p className="analysis-note">
                  {language === 'KZ'
                    ? 'Ескерту: бұл алдын ала тексеріс. Сайттың толық қауіпсіздігіне кепілдік бермейді.'
                    : 'Внимание: это предварительная проверка. Она не гарантирует полную безопасность сайта.'}
                </p>
              </div>
            )}
          </div>
        )}
          

{activePage === 'password' && (
  <div className="scan-page">
            <div className="scan-heading"><div className="section-overline">PASSSCOPE · PASSWORD SECURITY</div><h1>{t.passTitle}</h1><p>{t.passDescription}</p></div>
            <div className="scan-card">
              <div className="scan-card-title"><span className="scan-icon">◈</span><div><h2>{t.passInput}</h2><p>PASSSCOPE ANALYZER</p></div></div>
              <div className="password-input-wrap">
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); setPasswordResult(null) }} placeholder={t.passPlaceholder} maxLength={128} autoComplete="new-password" />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? '◉' : '◎'}</button>
              </div>
              <div className="pass-actions">
                <button className="clear-button" onClick={clearPassword}>{t.passClear}</button>
                <button className="clear-button" onClick={generatePassword}>✧ {t.passGenerate}</button>
                <button className="primary-button" onClick={analyzePassword}>{t.passAnalyze} →</button>
              </div>
              <p className="pass-privacy">🔒 {t.passTip}</p>
            </div>
            {passwordResult && (
              <div className="analysis-result">
                <div className="result-header"><div><div className="section-overline">PASSWORD REPORT</div><h2>{t.passResult}</h2></div><span className={`password-badge ${passwordResult.level}`}>{passwordResult.level === 'strong' ? t.passStrong : passwordResult.level === 'medium' ? t.passMedium : t.passWeak}</span></div>
                <div className="password-strength">{passwordResult.checks.map((check) => <span key={check.key} className={check.passed ? 'passed' : ''} />)}</div>
                <h3>{t.passChecks}</h3>
                <ul className="password-check-list">{passwordResult.checks.map((check) => <li key={check.key}><span className={check.passed ? 'check-ok' : 'check-fail'}>{check.passed ? '✓' : '×'}</span>{checkLabels[check.key]}</li>)}</ul>
                <h3>{t.passAdvice}</h3>
                <ul className="result-list advice-list">
                  {passwordResult.level !== 'strong' && <li><span>✓</span>{t.passAdviceWeak}</li>}
                  {!passwordResult.checks.find((item) => item.key === 'common')?.passed && <li><span>!</span>{t.passAdviceCommon}</li>}
                  {passwordResult.level === 'strong' && <li><span>✓</span>{t.passAdviceStrong}</li>}
                </ul>
                <p className="analysis-note">{t.passTip}</p>
              </div>
            )}
          </div>
        )}

{activePage === 'tutor' && (
  <div className="tutor-page">
    <div className="tutor-heading">
      <div className="section-overline">
        VIGIL AI · PERSONAL CYBERSECURITY ASSISTANT
      </div>
      <h1>
        {language === 'KZ'
          ? 'VIGIL AI көмекшісі'
          : 'AI-помощник VIGIL AI'}
      </h1>
      <p>
        {language === 'KZ'
          ? 'Киберқауіпсіздік туралы кез келген сұрағыңды қой. AI көмекшісі жауап береді.'
          : 'Задай любой вопрос о кибербезопасности. AI-помощник ответит тебе.'}
      </p>
    </div>

    <div className="tutor-card">
      <div className="tutor-card-title">
        <span className="tutor-icon">⌘</span>
        <div>
          <h2>VIGIL AI</h2>
          <p>AI CYBERSECURITY ASSISTANT</p>
        </div>
      </div>

      {chatMessages.length === 0 && (
        <div className="tutor-suggestions">
          <p>{t.tutorSuggestionsTitle}</p>
          {t.tutorSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => askCyberTutor(suggestion)}
              disabled={tutorLoading}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {chatMessages.length > 0 && (
        <div className="tutor-answer">
          {chatMessages.map((item, index) => (
            <div
              key={index}
              style={{
                marginBottom: 20,
                padding: 14,
                borderRadius: 12,
                background:
                  item.role === 'user' ? '#eee8ff' : '#f5f3fa',
              }}
            >
              <strong>
                {item.role === 'user'
                  ? language === 'KZ' ? 'Сен' : 'Ты'
                  : '✧ VIGIL AI'}
              </strong>
              <p style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>
                {item.content}
              </p>
            </div>
          ))}

          {tutorLoading && (
            <p className="analysis-note">
              {language === 'KZ'
                ? 'VIGIL AI жауап дайындап жатыр...'
                : 'VIGIL AI готовит ответ...'}
            </p>
          )}
        </div>
      )}

      <div className="tutor-input-area">
        <textarea
          value={tutorQuestion}
          onChange={(e) => setTutorQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              askCyberTutor()
            }
          }}
          placeholder={t.tutorPlaceholder}
          maxLength={1000}
          disabled={tutorLoading}
        />

        <button
          className="tutor-send-button"
          onClick={() => askCyberTutor()}
          disabled={tutorLoading || !tutorQuestion.trim()}
        >
          {tutorLoading
            ? '...'
            : `${t.tutorSend} →`}
        </button>
      </div>

      <div className="tutor-disclaimer">
        {t.tutorDisclaimer}
      </div>
    </div>
  </div>
)}

        {activePage === 'quiz' && (
          <div className="scan-page">
            <div className="scan-heading">
              <div className="section-overline">HUMANFIREWALL · CYBERSECURITY GAMES</div>
              <h1>{t.gamesTitle}</h1><p>{t.gamesDescription}</p>
            </div>

            {!game && (
              <div className="module-grid">
                {games.map((item) => (
                  <button className="module-card" key={item.id} onClick={() => startGame(item.id)}>
                    <div className="module-top"><span className="module-icon">{item.icon}</span><span className="module-number">GAME</span></div>
                    <h3>{item.title}</h3><p>{item.description}</p>
                    <div className="module-open">{t.play} →</div>
                  </button>
                ))}
              </div>
            )}

            {game && (
              <div className="scan-card">
                <button className="clear-button" onClick={() => setGame('')}>← {t.back}</button>
                <div className="scan-card-title" style={{ marginTop: 20 }}>
                  <span className="scan-icon">◎</span>
                  <div><h2>{games.find((item) => item.id === game)?.title}</h2><p>HUMANFIREWALL GAME</p></div>
                </div>

                {game === 'matching' && !gameFinished && (
                  <div style={{ marginTop: 24 }}>
                    <p style={{ marginBottom: 14 }}>{t.matchInstruction}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      <div style={{ display: 'grid', gap: 10 }}>
                        {matchPairs.map((pair, index) => (
                          <button key={pair[0]} className="clear-button" disabled={matched.includes(index)} onClick={() => chooseMatch(index)} style={{ padding: 14, borderRadius: 10, border: '1px solid #e5def5', background: matched.includes(index) ? '#e4f7ed' : matchSelected === index ? '#eee8ff' : '#fff' }}>
                            {matched.includes(index) ? '✓ ' : ''}{pair[0]}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'grid', gap: 10 }}>
                        {matchOrder.map((pairIndex, index) => (
                          <button key={pairIndex} className="clear-button" disabled={matched.includes(pairIndex)} onClick={() => selectMatchDefinition(pairIndex)} style={{ padding: 14, borderRadius: 10, border: '1px solid #e5def5', background: matched.includes(pairIndex) ? '#e4f7ed' : '#fff' }}>
                            {matched.includes(pairIndex) ? '✓ ' : ''}{matchPairs[pairIndex]?.[1]}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p style={{ marginTop: 18 }}>{matchMessage} · {matched.length}/{matchPairs.length}</p>
                  </div>
                )}

                {game === 'timed' && !gameFinished && (
                  <div style={{ fontSize: 20, fontWeight: 700, margin: '20px 0' }}>⏱ {t.time}: {seconds} {t.seconds}</div>
                )}

                {game !== 'matching' && !gameFinished && (
                  <>
                    <p style={{ margin: '24px 0 12px', color: '#777' }}>{t.question} {gameIndex + 1} / {getQuestions().length}</p>
                    <h2 style={{ marginBottom: 22 }}>{getQuestions()[gameIndex]?.question}</h2>
                    <div style={{ display: 'grid', gap: 12 }}>
                      {getQuestions()[gameIndex]?.options.map((option, index) => {
                        const current = getQuestions()[gameIndex]
                        const isChosen = gameAnswer === index
                        const isCorrect = index === current.correct
                        return (
                          <button key={index} className="clear-button" onClick={() => answerGame(index)} disabled={gameAnswer !== null} style={{ padding: 16, textAlign: 'left', border: '1px solid #e5def5', borderRadius: 12, background: isChosen ? (isCorrect ? '#e4f7ed' : '#ffe9e9') : gameAnswer !== null && isCorrect ? '#e4f7ed' : '#fff' }}>
                            {option}
                          </button>
                        )
                      })}
                    </div>
                    {gameAnswer !== null && (
                      <div style={{ marginTop: 20, padding: 16, borderRadius: 12, background: '#f2effb' }}>
                        <strong>{gameAnswer === getQuestions()[gameIndex].correct ? '✓ ' + t.correct : '✕ ' + t.wrong}</strong>
                        <p style={{ marginTop: 8 }}>{getQuestions()[gameIndex].explanation}</p>
                        <button className="primary-button" style={{ marginTop: 16 }} onClick={nextGameQuestion}>{t.next} →</button>
                      </div>
                    )}
                  </>
                )}

                {gameFinished && (
                  <div style={{ textAlign: 'center', padding: 30 }}>
                    <div style={{ fontSize: 48 }}>🏆</div>
                    <h2>{game === 'matching' ? t.matchDone : t.finished}</h2>
                    <p style={{ margin: '15px 0' }}>{t.score} {gameScore} / {game === 'matching' ? matchPairs.length : game === 'timed' ? gameIndex + (gameAnswer !== null ? 1 : 0) : getQuestions().length}</p>
                    <button className="primary-button" onClick={() => startGame(game)}>{t.retry}</button>
                    <button className="clear-button" style={{ marginLeft: 10 }} onClick={() => setGame('')}>{t.back}</button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App