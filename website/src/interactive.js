import { closeTopLayer } from './dialogs.js';
import { getLang, t } from './i18n.js';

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
  const emailForm = document.getElementById('email-auth-form');
  const nickInput = document.getElementById('nick-input');
  const emailInput = document.getElementById('email-input');
  const passInput = document.getElementById('password-input');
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

  emailForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (emailInput?.value || '').trim();
    const pass = passInput?.value || '';
    const lang = getLang();

    if (!email.includes('@') || !email.includes('.')) {
      if (errorEl) {
        errorEl.textContent =
          lang === 'en' ? 'Enter a valid email address.' : 'Укажи корректный Email.';
      }
      emailInput?.focus();
      return;
    }

    if (pass.length < 6) {
      if (errorEl) {
        errorEl.textContent =
          lang === 'en'
            ? 'Password must be at least 6 characters.'
            : 'Пароль должен быть не короче 6 символов.';
      }
      passInput?.focus();
      return;
    }

    const derivedNick = (nickInput?.value || email.split('@')[0] || 'AuroraPlayer')
      .trim()
      .slice(0, 20);

    let profile = {
      name: derivedNick,
      provider: 'email',
      tag: `#SX-${String(Math.floor(1000 + Math.random() * 8999))}`,
    };

    const submitBtn = emailForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const res = await fetch(`${API_BASE}/api/auth/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, nickname: derivedNick }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (errorEl) {
          errorEl.textContent =
            data.error || (lang === 'en' ? 'Authentication failed.' : 'Ошибка авторизации.');
        }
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
      // Fallback profile when offline
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }

    saveProfile(profile);
    if (errorEl) errorEl.textContent = '';
    renderProfile();
    closeTopLayer(authDialog);
  });

  renderProfile();
}
