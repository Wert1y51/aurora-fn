import { closeTopLayer } from './dialogs.js';
import { getLang, t } from './i18n.js';

const POI_DATA = {
  lootlake: {
    coords: 'E4 · LOOT LAKE',
    title: 'Loot Lake · Zero Point',
    ru: {
      desc: 'Сфера Zero Point парит над центром озера, создавая купол пониженной гравитации и прямой проход в воздушный разлом для ротации по карте.',
      rule: 'Rift Rule: Low Gravity Sphere',
    },
    en: {
      desc: 'The Zero Point orb hovers above the lake, generating a low-gravity dome and an instant sky-rift portal for map-wide rotations.',
      rule: 'Rift Rule: Low Gravity Sphere',
    },
  },
  dusty: {
    coords: 'F5 · DUSTY DEPOT',
    title: 'Dusty Depot · Visitor Warehouse',
    ru: {
      desc: 'Легендарные три ангара вернулись в прежнем виде рядом с лабораторией Пришельца и ракетой, отсчитывающей финальный ивент 10.40.',
      rule: 'Rift Rule: Classic Chest Spawns',
    },
    en: {
      desc: 'The iconic three warehouses return intact alongside The Visitor’s rocket launchpad counting down the Season X finale.',
      rule: 'Rift Rule: Classic Chest Spawns',
    },
  },
  tilted: {
    coords: 'D5 · TILTED TOWN',
    title: 'Tilted Town · No-Build Zone',
    ru: {
      desc: 'Вестерн-аномалия на месте Tilted Towers: внутри купола отключаются строительство и добыча ресурсов, решают только позиция и стрельба.',
      rule: 'Rift Rule: No Building / Harvesting',
    },
    en: {
      desc: 'A frontier anomaly replacing Tilted Towers: building and harvesting are disabled inside the dome, putting pure aim and positioning first.',
      rule: 'Rift Rule: No Building / Harvesting',
    },
  },
  retail: {
    coords: 'H6 · RETAIL ROW',
    title: 'Retail Row · Rift Spawners',
    ru: {
      desc: 'Торговый квартал под влиянием орд: зачистка кристаллических обелисков быстро приносит синий и эпический лут для всей команды.',
      rule: 'Rift Rule: Horde Loot Drops',
    },
    en: {
      desc: 'A contested commercial district with crystal spawners that reward aggressive teams with quick Rare and Epic upgrades.',
      rule: 'Rift Rule: Horde Loot Drops',
    },
  },
  starry: {
    coords: 'C2 · STARRY SUBURBS',
    title: 'Starry Suburbs · Shooting Stars',
    ru: {
      desc: 'Уютный пригород 10.40, куда падают падающие звёзды с оружием высокой редкости — вплоть до золотого Tactical SMG.',
      rule: 'Rift Rule: Golden Star Drops',
    },
    en: {
      desc: 'A quiet 10.40 neighborhood where shooting stars land with high-tier loot, including the Legendary Tactical SMG.',
      rule: 'Rift Rule: Golden Star Drops',
    },
  },
};

const API_BASE = 'https://aurora-backend-blush.vercel.app';
const PROFILE_KEY = 'aurora-demo-profile';
let activePoi = 'lootlake';

export function renderPoi() {
  const data = POI_DATA[activePoi] ?? POI_DATA.lootlake;
  const lang = getLang();
  const locale = data[lang] ?? data.ru;

  const coordsEl = document.getElementById('poi-coords');
  const titleEl = document.getElementById('poi-title');
  const descEl = document.getElementById('poi-desc');
  const ruleEl = document.getElementById('poi-rule');

  if (coordsEl) coordsEl.textContent = data.coords;
  if (titleEl) titleEl.textContent = data.title;
  if (descEl) descEl.textContent = locale.desc;
  if (ruleEl) ruleEl.textContent = locale.rule;
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  try {
    if (profile) {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(PROFILE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function renderProfile() {
  const profile = loadProfile();
  const avatarEl = document.getElementById('pass-avatar');
  const userEl = document.getElementById('pass-username');
  const badgeEl = document.getElementById('pass-provider-badge');
  const founderEl = document.getElementById('pass-founder-id');
  const statusEl = document.getElementById('pass-status');
  const triggerBtn = document.getElementById('pass-auth-trigger');
  const logoutBtn = document.getElementById('pass-logout-btn');
  const headerBtn = document.getElementById('header-auth-btn');
  const launcherHandle = document.getElementById('launcher-user-handle');

  if (profile) {
    const initial = profile.name.slice(0, 1).toUpperCase() || 'A';
    if (avatarEl) avatarEl.textContent = initial;
    if (userEl) userEl.textContent = profile.name;
    if (badgeEl) badgeEl.textContent = profile.provider === 'discord' ? 'Discord OAuth2' : 'Email ID';
    if (founderEl) founderEl.textContent = profile.tag;
    if (statusEl) statusEl.textContent = t('pass.statusActive');
    if (triggerBtn) triggerBtn.textContent = t('pass.changeAuth');
    if (logoutBtn) logoutBtn.hidden = false;
    if (headerBtn) headerBtn.textContent = profile.name;
    if (launcherHandle) launcherHandle.textContent = profile.name;
  } else {
    if (avatarEl) avatarEl.textContent = 'A';
    if (userEl) userEl.textContent = 'AuroraGuest';
    if (badgeEl) badgeEl.textContent = 'Pre-Launch';
    if (founderEl) founderEl.textContent = '#SX-0042';
    if (statusEl) statusEl.textContent = t('pass.statusWait');
    if (triggerBtn) triggerBtn.textContent = t('pass.openAuth');
    if (logoutBtn) logoutBtn.hidden = true;
    if (headerBtn) headerBtn.textContent = t('header.auth');
    if (launcherHandle) launcherHandle.textContent = 'Guest · Demo';
  }
}

export function initInteractive() {
  // 1. Accessible Ecosystem Tabs
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const activateTab = (tab) => {
    tabs.forEach((btn) => {
      const selected = btn === tab;
      btn.setAttribute('aria-selected', String(selected));
      btn.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (e) => {
      let nextIdx = null;
      if (e.key === 'ArrowRight') nextIdx = (index + 1) % tabs.length;
      if (e.key === 'ArrowLeft') nextIdx = (index - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') nextIdx = 0;
      if (e.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        tabs[nextIdx].focus();
        activateTab(tabs[nextIdx]);
      }
    });
  });

  // 2. Miniature Launcher Sub-Views
  const lNavButtons = document.querySelectorAll('.launcher-nav-btn[data-lview]');
  const lPanels = document.querySelectorAll('.launcher-view[data-lpanel]');
  lNavButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.lview;
      lNavButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      lPanels.forEach((p) => {
        p.hidden = p.dataset.lpanel !== target;
      });
    });
  });

  // 3. Launcher Flag Toggles & Live CLI Preview
  const flagButtons = document.querySelectorAll('.flag-chip[data-flag]');
  const cliPreview = document.getElementById('cli-preview');
  const updateCliPreview = () => {
    if (!cliPreview) return;
    const activeFlags = Array.from(flagButtons)
      .filter((b) => b.getAttribute('aria-pressed') === 'true')
      .map((b) => b.dataset.flag);
    cliPreview.textContent = ['FortniteClient-Win64-Shipping.exe', ...activeFlags].join(' ');
  };

  flagButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      updateCliPreview();
    });
  });

  // 4. Season X Rift Zones Switcher
  const poiButtons = document.querySelectorAll('.poi-pill[data-poi]');
  poiButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePoi = btn.dataset.poi;
      poiButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderPoi();
    });
  });
  renderPoi();

  // 5. Loot Pool Rarity Filter
  const filterButtons = document.querySelectorAll('[data-rarity-filter]');
  const lootItems = document.querySelectorAll('.loot-item[data-rarity]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const rarity = btn.dataset.rarityFilter;
      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      lootItems.forEach((item) => {
        item.hidden = rarity !== 'all' && item.dataset.rarity !== rarity;
      });
    });
  });

  // 6. Demo Auth (Discord & Email) updating Player Pass
  const authDialog = document.getElementById('auth-dialog');
  const discordBtn = document.getElementById('discord-demo-btn');
  const nickInput = document.getElementById('discord-nick-input');
  const emailForm = document.getElementById('email-auth-form');
  const emailInput = document.getElementById('email-input');
  const passInput = document.getElementById('password-input');
  const errorEl = document.getElementById('auth-error');
  const logoutBtn = document.getElementById('pass-logout-btn');

  discordBtn?.addEventListener('click', async () => {
    const cleanNick = (nickInput?.value || 'ZeroFrost').trim().slice(0, 20) || 'ZeroFrost';
    let profile = {
      name: cleanNick,
      provider: 'discord',
      tag: `#SX-${String(Math.floor(1000 + Math.random() * 8999))}`,
    };
    try {
      const res = await fetch(`${API_BASE}/api/auth/discord`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname: cleanNick }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.user) {
          profile = {
            name: data.user.name,
            provider: 'discord',
            tag: data.user.tag,
            token: data.token,
          };
        }
      }
    } catch {
      // Offline/local fallback
    }
    saveProfile(profile);
    if (errorEl) errorEl.textContent = '';
    renderProfile();
    closeTopLayer(authDialog);
  });

  emailForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (emailInput?.value || '').trim();
    const pass = passInput?.value || '';
    const lang = getLang();

    if (!email.includes('@') || !email.includes('.')) {
      if (errorEl) {
        errorEl.textContent = lang === 'en' ? 'Enter a valid email address.' : 'Укажи корректный Email.';
      }
      emailInput?.focus();
      return;
    }

    if (pass.length < 6) {
      if (errorEl) {
        errorEl.textContent = lang === 'en' ? 'Password must be at least 6 characters.' : 'Пароль должен быть не короче 6 символов.';
      }
      passInput?.focus();
      return;
    }

    const derivedNick = (nickInput?.value || email.split('@')[0] || 'AuroraPlayer').trim().slice(0, 20);
    let profile = {
      name: derivedNick,
      provider: 'email',
      tag: `#SX-${String(Math.floor(1000 + Math.random() * 8999))}`,
    };

    try {
      const res = await fetch(`${API_BASE}/api/auth/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nickname: derivedNick }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (errorEl) errorEl.textContent = data.error || (lang === 'en' ? 'Authentication failed.' : 'Ошибка авторизации.');
        return;
      }
      if (data?.user) {
        profile = {
          name: data.user.name,
          provider: 'email',
          tag: data.user.tag,
          token: data.token,
        };
      }
    } catch {
      // Offline/local fallback
    }

    saveProfile(profile);
    if (errorEl) errorEl.textContent = '';
    renderProfile();
    closeTopLayer(authDialog);
  });

  logoutBtn?.addEventListener('click', () => {
    saveProfile(null);
    renderProfile();
  });

  renderProfile();
}
