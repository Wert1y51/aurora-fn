const DICT = {
  ru: {
    'nav.about': 'О проекте',
    'nav.game': 'Об игре',
    'header.auth': 'Войти',

    'hero.title': 'Аврора',
    'hero.subtitle': 'Сезон X',
    'hero.download': 'Скачать лаунчер',
    'hero.auth': 'Войти в Aurora ID',
    'hero.scrollDown': 'Листай вниз',

    'about.title': 'О проекте',
    'about.p1':
      'Aurora FN — независимый проект сообщества, созданный чтобы вернуть атмосферу и динамику финала Первой главы Fortnite (билд 10.40) в современном, чистом исполнении без визуального шума и лишних элементов.',
    'about.p2':
      'В основе проекта — собственный быстрый бэкенд, лёгкий Windows-лаунчер и единый аккаунт Aurora ID, объединяющий профиль, шкафчик и вход в игру в одну плавную систему.',
    'about.s1Label': 'Оригинальный билд Первой главы (CL-9127471)',
    'about.s2Label': 'Полная коллекция шкафчика Season X',
    'about.s3Label': 'Единый вход через Discord или Email',

    'game.kicker': 'ОБ ИГРЕ',
    'game.title': 'Десятый сезон без компромиссов',
    'game.lead':
      'Аутентичная стрельба, строительство и энергетика Нулевой Точки на оригинальном движке UE 4.23.',
    'game.c1Title': 'Оригинальная механика 10.40',
    'game.c1Body': 'Классическая баллистика, скорость строительства и физика Первой главы без чужеродных правок.',
    'game.c2Title': 'Шкафчик Season X',
    'game.c2Body': 'Экипировки, кирки, дельтапланы и эмоции с первого по десятый сезон синхронизируются с твоим профилем.',
    'game.c3Title': 'Стабильный EU-кластер',
    'game.c3Body': 'Комфортный пинг для Европы и СНГ и быстрый подбор матчей в Solo и Duos.',

    'footer.legal':
      'Не связано с Epic Games, Inc. Aurora FN — независимый проект сообщества для сохранения атмосферы Fortnite Chapter 1 (10.40).',

    'dl.title': 'Скачать Aurora Launcher',
    'dl.sub': 'Быстрый старт за три простых шага:',
    'dl.s1': 'Создай аккаунт Aurora ID через Discord или Email прямо на сайте.',
    'dl.s2': 'Скачай и запусти Aurora Launcher для Windows 10/11 (64-bit).',
    'dl.s3': 'Выбери папку с клиентом 10.40 и нажми «Играть».',
    'dl.btnAuth': 'Войти / Создать Aurora ID',
    'dl.note': 'Системные требования: Windows 10/11 (x64), клиент 10.40 (CL-9127471), DirectX 11.',

    'dialog.title': 'Вход в Aurora ID',
    'dialog.sub': 'Авторизуйся через Discord или Email, чтобы активировать игровой профиль 10.40.',
    'dialog.nickLabel': 'Игровой никнейм',
    'dialog.discordBtn': 'Продолжить через Discord',
    'dialog.or': 'или по Email',
    'dialog.passLabel': 'Пароль',
    'dialog.emailBtn': 'Войти по Email',
    'dialog.note': 'Аккаунт Aurora ID синхронизирует твой профиль, шкафчик и вход в Windows-лаунчер.',
  },
  en: {
    'nav.about': 'About',
    'nav.game': 'The Game',
    'header.auth': 'Sign In',

    'hero.title': 'Aurora',
    'hero.subtitle': 'Season X',
    'hero.download': 'Download Launcher',
    'hero.auth': 'Sign in to Aurora ID',
    'hero.scrollDown': 'Scroll down',

    'about.title': 'About the Project',
    'about.p1':
      'Aurora FN is an independent community project built to bring back the atmosphere and pacing of Fortnite Chapter 1’s finale (Build 10.40) in a clean, focused form without visual clutter.',
    'about.p2':
      'Powered by a fast dedicated backend, a lightweight Windows launcher, and a unified Aurora ID connecting your profile, locker, and game client seamlessly.',
    'about.s1Label': 'Authentic Chapter 1 final build (CL-9127471)',
    'about.s2Label': 'Complete Season X locker collection',
    'about.s3Label': 'Instant Discord or Email sign-in',

    'game.kicker': 'THE GAME',
    'game.title': 'Season X without compromise',
    'game.lead':
      'Authentic gunplay, building, and the energy of the Zero Point on original UE 4.23.',
    'game.c1Title': 'True 10.40 Mechanics',
    'game.c1Body': 'Classic Chapter 1 ballistics, responsive building, and original movement physics.',
    'game.c2Title': 'Season X Locker',
    'game.c2Body': 'Outfits, pickaxes, gliders, and emotes from Seasons 1 through X synced right to your profile.',
    'game.c3Title': 'Dedicated EU Cluster',
    'game.c3Body': 'Low latency across Europe and CIS with fast Solo & Duos matchmaking.',

    'footer.legal':
      'Not affiliated with Epic Games, Inc. Aurora FN is an independent community project preserving Fortnite Chapter 1 (10.40).',

    'dl.title': 'Download Aurora Launcher',
    'dl.sub': 'Jump in with three simple steps:',
    'dl.s1': 'Sign in or create your Aurora ID with Discord or Email.',
    'dl.s2': 'Download and open Aurora Launcher for Windows 10/11 (64-bit).',
    'dl.s3': 'Select your 10.40 build folder and press Play.',
    'dl.btnAuth': 'Sign In / Create Aurora ID',
    'dl.note': 'Requirements: Windows 10/11 (x64), 10.40 client (CL-9127471), DirectX 11.',

    'dialog.title': 'Sign in to Aurora ID',
    'dialog.sub': 'Continue with Discord or Email to activate your 10.40 player profile.',
    'dialog.nickLabel': 'In-game nickname',
    'dialog.discordBtn': 'Continue with Discord',
    'dialog.or': 'or with Email',
    'dialog.passLabel': 'Password',
    'dialog.emailBtn': 'Sign in with Email',
    'dialog.note': 'Your Aurora ID syncs your profile, Season X locker, and Windows launcher session.',
  },
};

const RU_LANGS = new Set(['ru', 'uk', 'be', 'kk']);

function detectBrowserLang() {
  const langs = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : [navigator.language || 'en'];
  for (const raw of langs) {
    const code = String(raw || '').toLowerCase().split('-')[0];
    if (RU_LANGS.has(code)) return 'ru';
    if (code === 'en') return 'en';
  }
  return 'en';
}

let currentLang = 'ru';

export function getLang() {
  return currentLang;
}

export function t(key) {
  return DICT[currentLang]?.[key] ?? DICT.ru[key] ?? key;
}

export function initI18n(onChange) {
  currentLang = detectBrowserLang();
  document.documentElement.lang = currentLang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  if (onChange) onChange(currentLang);
}
