import { closeTopLayer } from './dialogs.js';
import { t } from './i18n.js';

const API_BASE = 'https://aurora-backend-blush.vercel.app';
const PROFILE_KEY = 'aurora-profile';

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
    // Ignore storage errors
  }
}

export function renderProfile() {
  const profile = loadProfile();
  const headerBtn = document.getElementById('header-auth-btn');
  const heroAuthBtn = document.getElementById('hero-auth-btn');
  const guestView = document.getElementById('auth-guest-view');
  const profileView = document.getElementById('auth-profile-view');
  const profileNameEl = document.getElementById('profile-name');
  const profileTagEl = document.getElementById('profile-tag');

  if (profile) {
    if (headerBtn) headerBtn.textContent = `${profile.name} · ${profile.tag}`;
    if (heroAuthBtn) heroAuthBtn.textContent = profile.name;
    if (guestView) guestView.hidden = true;
    if (profileView) profileView.hidden = false;
    if (profileNameEl) profileNameEl.textContent = profile.name;
    if (profileTagEl) profileTagEl.textContent = profile.tag;
  } else {
    if (headerBtn) headerBtn.textContent = t('header.auth');
    if (heroAuthBtn) heroAuthBtn.textContent = t('hero.auth');
    if (guestView) guestView.hidden = false;
    if (profileView) profileView.hidden = true;
  }
}

export function initInteractive() {
  const authDialog = document.getElementById('auth-dialog');
  const dlDialog = document.getElementById('download-dialog');
  const dlOpenAuthBtn = document.getElementById('dl-open-auth-btn');
  const discordForm = document.getElementById('discord-auth-form');
  const discordBtn = document.getElementById('discord-auth-btn');
  const nickInput = document.getElementById('discord-nick-input');
  const errorEl = document.getElementById('auth-error');
  const logoutBtn = document.getElementById('logout-btn');

  dlOpenAuthBtn?.addEventListener('click', async () => {
    await closeTopLayer(dlDialog);
    if (authDialog && !authDialog.open) authDialog.showModal();
  });

  logoutBtn?.addEventListener('click', () => {
    saveProfile(null);
    if (errorEl) errorEl.textContent = '';
    renderProfile();
    closeTopLayer(authDialog);
  });

  const handleDiscordLogin = async () => {
    const cleanNick = (nickInput?.value || 'ZeroFrost').trim().slice(0, 20) || 'ZeroFrost';
    if (discordBtn) discordBtn.disabled = true;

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
      // Offline fallback profile
    } finally {
      if (discordBtn) discordBtn.disabled = false;
    }

    saveProfile(profile);
    if (errorEl) errorEl.textContent = '';
    renderProfile();
    closeTopLayer(authDialog);
  };

  discordForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleDiscordLogin();
  });

  renderProfile();
}
