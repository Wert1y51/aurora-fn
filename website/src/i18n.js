const TRANSLATIONS = {
  ru: {
    'nav.ecosystem': 'Экосистема',
    'nav.seasonx': 'Сезон X',
    'nav.account': 'Aurora ID',
    'nav.roadmap': 'Этапы',
    'header.auth': 'Aurora ID',
    'hero.eyebrow': 'FORTNITE 10.40 · CHAPTER 1 · SEASON X',
    'hero.title': 'Десятый сезон Fortnite. <span class="hero-title-accent">Чистый взгляд</span> на классику.',
    'hero.lead': 'Независимая экосистема для билда 10.40 без визуального шума: воздушный интерфейс Daylight Frost, единый Windows-лаунчер и аккуратное оформление прямо внутри игрового лобби.',
    'hero.ctaPrimary': 'Создать Aurora ID',
    'hero.ctaSecondary': 'Обзор лаунчера',
    'hero.m1': 'CL-9127471 · UE 4.23',
    'hero.m2': 'Discord + Email вход',
    'hero.m3': 'Без доната и pay-to-win',
    'hero.cardTitle': 'ZERO POINT · STAGE 01',
    'hero.cardBadge': 'Сайт готов · Билд 10.40 в планах',
    'eco.eyebrow': 'ЕДИНАЯ СИСТЕМА',
    'eco.title': 'Сайт, лаунчер и игра в одном ритме',
    'eco.lead': 'Переключай вкладки ниже, чтобы посмотреть интерактивный макет будущего лаунчера и то, как оформление Aurora будет выглядеть прямо внутри лобби 10.40.',
    'eco.tabLauncher': 'Лаунчер Aurora',
    'eco.tabIngame': 'Внутри игры 10.40',
    'eco.tabArch': 'Архитектура',
    'launcher.prelaunch': 'Pre-Launch',
    'launcher.navHome': 'Главная 10.40',
    'launcher.navLocker': 'Шкафчик',
    'launcher.navServers': 'Серверы EU',
    'launcher.navSettings': 'Запуск и DLL',
    'launcher.accountLabel': 'Профиль',
    'launcher.homeTitle': 'Fortnite Chapter 1 — Season X',
    'launcher.launchDisabled': 'Ожидает билд 10.40',
    'launcher.homeDesc': 'Клиент на базе .NET 10 проверит целостность файлов 10.40, автоматически подтянет одноразовый код входа от Aurora ID и запустит игру с выбранными флагами производительности.',
    'launcher.statBuild': 'Целевой билд',
    'launcher.statEngine': 'Рендер',
    'launcher.statStatus': 'Статус запуска',
    'launcher.statPlanned': 'Этап 02 (в планах)',
    'launcher.lockerTitle': 'Синхронизация шкафчика 10.40',
    'launcher.lockerDesc': 'Все предметы Chapter 1 (вплоть до 10-го сезона) доступны бесплатно в профиле Athena. Избранные пресеты сохраняются в базе Aurora.',
    'launcher.serversTitle': 'Игровые узлы (Планируемая топология)',
    'launcher.serversDesc': 'На этапе запуска планируется выделенный EU-кластер для минимального пинга в Европе и СНГ, плюс отдельный XMPP-узел для пати и матчмейкера.',
    'launcher.settingsTitle': 'Универсальный запуск и аргументы UE 4.23',
    'launcher.settingsDesc': 'Встроенная поддержка любой Redirect DLL для 10.40 с проверкой SHA-256. Нажми на флаги ниже, чтобы проверить интерактивную сборку командной строки:',
    'launcher.statusLeft': 'Токены синхронизированы с brand/tokens.json',
    'ingame.motdTitle': 'Добро пожаловать в Aurora 10.40',
    'ingame.motdBody': 'Бэкенд подменяет стандартные баннеры и фон лобби на фирменный Daylight Frost. Чистые новости патчей, без визуального мусора.',
    'arch.c1Title': 'Общие токены brand/tokens.json',
    'arch.c1Body': 'Один источник правды для цветов, радиусов, редкостей 10.40 и типографики. Сайт и будущий лаунчер выглядят как единый продукт.',
    'arch.c2Title': 'Чистый лаунчер на .NET 10',
    'arch.c2Body': 'Лёгкий клиент без тяжёлых 3D-шейдеров в фоне. Быстрая проверка файлов 10.40, выбор флагов UE 4.23 и безопасный обмен токена запуска.',
    'arch.c3Title': 'MCP + XMPP + CloudStorage',
    'arch.c3Body': 'Полноценная серверная обвязка под 10.40: шкафчик, друзья, пати, кастомные новости MOTD и настройка плейлистов Season X.',
    'sx.eyebrow': 'КАРТА И БАЛАНС 10.40',
    'sx.title': 'Зоны Разлома и арсенал Season X',
    'sx.lead': 'Билд 10.40 — финальная и самая выверенная точка Первой главы. Выбери локацию на острове или отфильтруй предметы по редкости.',
    'sx.lootTitle': 'Курируемый лут 10.40',
    'sx.lootSub': 'Классический баланс без лишнего спама',
    'sx.filterAll': 'Все',
    'acc.eyebrow': 'АВТОРИЗАЦИЯ ДЛЯ ИГРОКОВ',
    'acc.title': 'Единый Aurora ID без лишних барьеров',
    'acc.lead': 'Для обычных игроков лучший баланс удобства и простоты — вход через Discord в один клик как основной вариант и классический Email + пароль для тех, кто не пользуется Discord.',
    'acc.r1Title': 'Discord OAuth2 — основной вход',
    'acc.r1Desc': 'Никаких паролей и писем подтверждения: ник, аватар и доступ к бета-тесту подтягиваются сразу.',
    'acc.r2Title': 'Email + пароль — запасной вход',
    'acc.r2Desc': 'Полный доступ к лаунчеру и статистике даже без привязки Discord.',
    'pass.kicker': 'AURORA ID · SEASON X PASS',
    'pass.build': 'Билд',
    'pass.tag': 'Резерв ID',
    'pass.statusLabel': 'Статус',
    'pass.statusWait': 'Ожидает входа',
    'pass.statusActive': 'Активен (Demo)',
    'pass.openAuth': 'Протестировать вход',
    'pass.changeAuth': 'Сменить профиль',
    'pass.logout': 'Выйти из демо',
    'road.eyebrow': 'ПЛАН ЗАПУСКА',
    'road.title': 'Поэтапная сборка Aurora FN',
    'road.lead': 'Двигаемся чисто и последовательно: сначала сайт и визуальная система, затем нативный лаунчер и сервер 10.40.',
    'road.done': 'Готово',
    'road.next': 'Следующий',
    'road.plan': 'В плане',
    'road.release': 'Релиз',
    'road.s1Title': 'Сайт и система стиля',
    'road.s1Desc': 'Daylight Frost Minimal, токены brand/tokens.json, превью лаунчера и интерактив Season X.',
    'road.s2Title': 'Windows-лаунчер (.NET 10)',
    'road.s2Desc': 'Верификация билда 10.40, выбор флагов UE 4.23 и универсальный слот под Redirect DLL.',
    'road.s3Title': 'Бэкенд 10.40 & MOTD',
    'road.s3Desc': 'MCP-профили, XMPP-пати, шкафчик Season X и кастомный экран новостей внутри игры.',
    'road.s4Title': 'Закрытый тест и EU-узлы',
    'road.s4Desc': 'Выделенный игровой сервер под 10.40, баланс лута и публичное открытие лаунчера.',
    'footer.legal': 'Не связано с Epic Games, Inc. Aurora FN — независимый некоммерческий проект сообщества для сохранения атмосферы Fortnite Chapter 1 (10.40).',
    'dialog.title': 'Вход в Aurora ID',
    'dialog.sub': 'Pre-Launch Demo: выбери удобный способ, чтобы зарезервировать профиль и увидеть живой Player Pass.',
    'dialog.nickLabel': 'Игровой никнейм для 10.40',
    'dialog.discordBtn': 'Продолжить через Discord (Demo)',
    'dialog.or': 'или по Email',
    'dialog.passLabel': 'Пароль',
    'dialog.emailBtn': 'Войти по Email (Demo)',
    'dialog.note': 'Реальный Discord OAuth2 и база игроков подключатся на Этапе 03 при развёртывании бэкенда 10.40. Сейчас данные демо-профиля хранятся только локально в браузере.',
  },
  en: {
    'nav.ecosystem': 'Ecosystem',
    'nav.seasonx': 'Season X',
    'nav.account': 'Aurora ID',
    'nav.roadmap': 'Roadmap',
    'header.auth': 'Aurora ID',
    'hero.eyebrow': 'FORTNITE 10.40 · CHAPTER 1 · SEASON X',
    'hero.title': 'Fortnite Season X. <span class="hero-title-accent">A clean take</span> on a classic.',
    'hero.lead': 'An independent ecosystem built for 10.40 without visual clutter: airy Daylight Frost UI, a unified Windows launcher, and tailored in-game lobby styling.',
    'hero.ctaPrimary': 'Create Aurora ID',
    'hero.ctaSecondary': 'Explore Launcher',
    'hero.m1': 'CL-9127471 · UE 4.23',
    'hero.m2': 'Discord + Email login',
    'hero.m3': 'Zero pay-to-win',
    'hero.cardTitle': 'ZERO POINT · STAGE 01',
    'hero.cardBadge': 'Website ready · 10.40 build planned',
    'eco.eyebrow': 'UNIFIED SYSTEM',
    'eco.title': 'Website, launcher, and game in sync',
    'eco.lead': 'Switch tabs below to inspect the interactive launcher concept and see how Aurora styling carries directly into the 10.40 in-game lobby.',
    'eco.tabLauncher': 'Aurora Launcher',
    'eco.tabIngame': 'In-Game 10.40',
    'eco.tabArch': 'Architecture',
    'launcher.prelaunch': 'Pre-Launch',
    'launcher.navHome': 'Home 10.40',
    'launcher.navLocker': 'Locker',
    'launcher.navServers': 'EU Servers',
    'launcher.navSettings': 'Launch & DLL',
    'launcher.accountLabel': 'Profile',
    'launcher.homeTitle': 'Fortnite Chapter 1 — Season X',
    'launcher.launchDisabled': 'Awaiting 10.40 Build',
    'launcher.homeDesc': 'The .NET 10 client verifies 10.40 files via SHA-256, requests a one-time Aurora ID exchange code, and launches UE 4.23 with your preferred flags.',
    'launcher.statBuild': 'Target Build',
    'launcher.statEngine': 'Renderer',
    'launcher.statStatus': 'Launch State',
    'launcher.statPlanned': 'Stage 02 (Planned)',
    'launcher.lockerTitle': '10.40 Locker Sync',
    'launcher.lockerDesc': 'All Chapter 1 cosmetics up through Season X are unlocked in the Athena profile for free, with favorite presets stored in Aurora.',
    'launcher.serversTitle': 'Game Nodes (Planned Topology)',
    'launcher.serversDesc': 'Launch targets a dedicated EU cluster for low ping across Europe and CIS, paired with a persistent XMPP service for parties and matchmaking.',
    'launcher.settingsTitle': 'Universal Launch & UE 4.23 Flags',
    'launcher.settingsDesc': 'Supports any 10.40 Redirect DLL with SHA-256 verification. Toggle flags below to preview the generated launch command:',
    'launcher.statusLeft': 'Tokens synced with brand/tokens.json',
    'ingame.motdTitle': 'Welcome to Aurora 10.40',
    'ingame.motdBody': 'The backend serves custom Daylight Frost lobby backgrounds and clean MOTD patch briefings directly inside Fortnite 10.40.',
    'arch.c1Title': 'Shared brand/tokens.json',
    'arch.c1Body': 'Single source of truth for Frost Daylight colors, 10.40 rarities, radii, and typography across web and desktop.',
    'arch.c2Title': 'Clean .NET 10 Launcher',
    'arch.c2Body': 'Lightweight client without heavy background shaders. Fast 10.40 file checks, UE 4.23 flags, and safe exchange-code handoff.',
    'arch.c3Title': 'MCP + XMPP + CloudStorage',
    'arch.c3Body': 'Full 10.40 backend orchestration: locker profiles, friends, parties, custom MOTD news, and Season X playlists.',
    'sx.eyebrow': '10.40 MAP & BALANCE',
    'sx.title': 'Rift Zones and Season X Arsenal',
    'sx.lead': 'Build 10.40 is the crispest snapshot of Chapter 1. Pick an island POI or filter curated Season X items by rarity.',
    'sx.lootTitle': 'Curated 10.40 Loot',
    'sx.lootSub': 'Classic balance without bloat',
    'sx.filterAll': 'All',
    'acc.eyebrow': 'PLAYER AUTHENTICATION',
    'acc.title': 'One Aurora ID without friction',
    'acc.lead': 'For everyday players, 1-click Discord OAuth2 gives the fastest onboarding, backed by classic Email + Password login for anyone without Discord.',
    'acc.r1Title': 'Discord OAuth2 — Primary',
    'acc.r1Desc': 'No passwords or email verification loops: nickname, avatar, and beta access sync automatically.',
    'acc.r2Title': 'Email + Password — Fallback',
    'acc.r2Desc': 'Full launcher and profile access even without linking a Discord account.',
    'pass.kicker': 'AURORA ID · SEASON X PASS',
    'pass.build': 'Build',
    'pass.tag': 'Reserved ID',
    'pass.statusLabel': 'Status',
    'pass.statusWait': 'Awaiting sign-in',
    'pass.statusActive': 'Active (Demo)',
    'pass.openAuth': 'Test Sign-In',
    'pass.changeAuth': 'Switch Profile',
    'pass.logout': 'Sign Out Demo',
    'road.eyebrow': 'EXECUTION PLAN',
    'road.title': 'Phased Aurora FN Rollout',
    'road.lead': 'Clean, sequential delivery: brand & website first, followed by the native launcher and 10.40 backend.',
    'road.done': 'Done',
    'road.next': 'Next',
    'road.plan': 'Planned',
    'road.release': 'Release',
    'road.s1Title': 'Website & Design System',
    'road.s1Desc': 'Daylight Frost Minimal, brand/tokens.json, launcher preview, and Season X interactive vault.',
    'road.s2Title': 'Windows Launcher (.NET 10)',
    'road.s2Desc': '10.40 build verification, UE 4.23 flags, and universal Redirect DLL slot.',
    'road.s3Title': '10.40 Backend & MOTD',
    'road.s3Desc': 'MCP profiles, XMPP party support, Season X locker, and custom in-game news screen.',
    'road.s4Title': 'Closed Beta & EU Cluster',
    'road.s4Desc': 'Dedicated 10.40 gameserver, loot tuning, and public launcher release.',
    'footer.legal': 'Not affiliated with Epic Games, Inc. Aurora FN is an independent, non-commercial community project preserving Fortnite Chapter 1 (10.40).',
    'dialog.title': 'Sign in to Aurora ID',
    'dialog.sub': 'Pre-Launch Demo: choose a login method to reserve your profile and inspect the live Player Pass.',
    'dialog.nickLabel': 'In-game nickname for 10.40',
    'dialog.discordBtn': 'Continue with Discord (Demo)',
    'dialog.or': 'or with Email',
    'dialog.passLabel': 'Password',
    'dialog.emailBtn': 'Sign in with Email (Demo)',
    'dialog.note': 'Real Discord OAuth2 and the player database connect in Stage 03 alongside the 10.40 backend. Demo profile data stays local in your browser.',
  },
};

let currentLang = 'ru';

export function getLang() {
  return currentLang;
}

export function t(key) {
  return TRANSLATIONS[currentLang]?.[key] ?? TRANSLATIONS.ru[key] ?? key;
}

export function applyLanguage(lang, onApplied) {
  currentLang = lang === 'en' ? 'en' : 'ru';
  document.documentElement.lang = currentLang;

  try {
    localStorage.setItem('aurora-lang', currentLang);
  } catch {
    // Ignore
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    const text = t(key);
    if (key === 'hero.title') {
      el.innerHTML = text;
    } else {
      el.textContent = text;
    }
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLang));
  });

  if (onApplied) onApplied(currentLang);
}

export function initI18n(onApplied) {
  let initial = 'ru';
  try {
    const saved = localStorage.getItem('aurora-lang');
    if (saved === 'en' || saved === 'ru') initial = saved;
  } catch {
    // Ignore
  }

  applyLanguage(initial, onApplied);

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.dataset.lang, onApplied);
    });
  });
}
