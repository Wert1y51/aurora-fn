const DICT = {
  ru: {
    'meta.title': 'Aurora — Сезон X',
    'nav.about': 'О проекте',
    'nav.download': 'Лаунчер',
    'header.auth': 'Войти',

    'hero.subtitle': 'Сезон X',
    'hero.tagline': 'Возвращение финала Первой главы в чистом, современном исполнении.',
    'hero.download': 'Скачать лаунчер',
    'hero.auth': 'Войти в Aurora ID',

    'about.kicker': 'О ПРОЕКТЕ',
    'about.statementMain': 'Aurora FN — независимый проект сообщества,',
    'about.statementMuted':
      'созданный вернуть атмосферу финала Первой главы без визуального шума, лишних экранов и компромиссов.',
    'about.s1Label': 'Оригинальный билд финала Первой главы',
    'about.s2Label': 'Полная коллекция шкафчика и аутентичный темп',
    'about.s3Label': 'Единый аккаунт по Email для профиля и лаунчера',

    'cta.title': 'Готов вернуться в Сезон X?',
    'cta.sub': 'Скачай лёгкий Windows-лаунчер и войди в свой Aurora ID.',
    'cta.btn': 'Скачать лаунчер',

    'footer.legal':
      'Не связано с Epic Games, Inc. Aurora FN — независимый проект сообщества для сохранения атмосферы Первой главы Fortnite.',

    'dl.title': 'Скачать Aurora Launcher',
    'dl.sub': 'Быстрый старт за три простых шага:',
    'dl.s1': 'Создай аккаунт Aurora ID по Email прямо на сайте.',
    'dl.s2': 'Скачай и запусти Aurora Launcher для Windows 10/11 (64-bit).',
    'dl.s3': 'Укажи папку с игрой в лаунчере и нажми «Играть».',
    'dl.btnAuth': 'Войти / Создать Aurora ID',
    'dl.note': 'Системные требования: Windows 10/11 (64-bit), DirectX 11.',

    'dialog.title': 'Aurora ID',
    'dialog.sub': 'Войди или создай аккаунт по Email, чтобы активировать игровой профиль.',
    'dialog.nickLabel': 'Игровой никнейм',
    'dialog.passLabel': 'Пароль',
    'dialog.emailBtn': 'Войти по Email',
    'dialog.note':
      'Аккаунт Aurora ID синхронизирует твой профиль, шкафчик и вход в Windows-лаунчер.',
    'dialog.profileTitle': 'Твой Aurora ID',
    'dialog.profileNote': 'Профиль активен и синхронизирован с Windows-лаунчером.',
    'dialog.logoutBtn': 'Выйти из аккаунта',
  },
  en: {
    'meta.title': 'Aurora — Season X',
    'nav.about': 'About',
    'nav.download': 'Launcher',
    'header.auth': 'Sign In',

    'hero.subtitle': 'Season X',
    'hero.tagline': 'The Chapter 1 finale, restored in a clean, focused form.',
    'hero.download': 'Download Launcher',
    'hero.auth': 'Sign in to Aurora ID',

    'about.kicker': 'ABOUT',
    'about.statementMain': 'Aurora FN is an independent community project',
    'about.statementMuted':
      'built to restore the atmosphere of the Chapter 1 finale without visual noise, clutter, or compromise.',
    'about.s1Label': 'Authentic Chapter 1 final build',
    'about.s2Label': 'Complete locker collection & authentic pacing',
    'about.s3Label': 'Unified Email account for profile & launcher',

    'cta.title': 'Ready to return to Season X?',
    'cta.sub': 'Download the lightweight Windows launcher and sign in with Aurora ID.',
    'cta.btn': 'Download Launcher',

    'footer.legal':
      'Not affiliated with Epic Games, Inc. Aurora FN is an independent community project preserving Fortnite Chapter 1.',

    'dl.title': 'Download Aurora Launcher',
    'dl.sub': 'Jump in with three simple steps:',
    'dl.s1': 'Create your Aurora ID with Email right here.',
    'dl.s2': 'Download and open Aurora Launcher for Windows 10/11 (64-bit).',
    'dl.s3': 'Select your game folder in the launcher and press Play.',
    'dl.btnAuth': 'Sign In / Create Aurora ID',
    'dl.note': 'Requirements: Windows 10/11 (64-bit), DirectX 11.',

    'dialog.title': 'Aurora ID',
    'dialog.sub': 'Sign in or create an account with Email to activate your profile.',
    'dialog.nickLabel': 'In-game nickname',
    'dialog.passLabel': 'Password',
    'dialog.emailBtn': 'Continue with Email',
    'dialog.note':
      'Your Aurora ID syncs your profile, Season X locker, and Windows launcher session.',
    'dialog.profileTitle': 'Your Aurora ID',
    'dialog.profileNote': 'Your profile is active and synced with the Windows launcher.',
    'dialog.logoutBtn': 'Sign Out',
  },
};

const RU_LANGS = new Set(['ru', 'uk', 'be', 'kk']);

function detectBrowserLang() {
  const langs =
    Array.isArray(navigator.languages) && navigator.languages.length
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
  document.title = t('meta.title');

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key);
  });

  if (onChange) onChange(currentLang);
}
