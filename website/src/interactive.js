import { closeTopLayer } from './dialogs.js';
import { t } from './i18n.js';

const PROFILE_KEY = 'aurora-profile';
const PROFILE_META_PREFIX = 'aurora-profile-meta-';
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadMeta(id) {
  if (!id) return null;
  try {
    const raw = localStorage.getItem(`${PROFILE_META_PREFIX}${id}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveProfile(profile) {
  try {
    if (profile) {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      if (profile.id) {
        localStorage.setItem(`${PROFILE_META_PREFIX}${profile.id}`, JSON.stringify(profile));
      }
    } else {
      localStorage.removeItem(PROFILE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function formatRemaining(ms) {
  if (ms <= 0) return '';
  const totalMinutes = Math.ceil(ms / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `Через ${days} д. ${hours} ч.`;
  if (hours > 0) return `Через ${hours} ч. ${minutes} мин.`;
  return `Через ${minutes} мин.`;
}

function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function renderProfile() {
  const profile = loadProfile();
  const headerBtn = document.getElementById('header-auth-btn');
  const heroAuthBtn = document.getElementById('hero-auth-btn');
  const guestView = document.getElementById('auth-guest-view');
  const profileView = document.getElementById('auth-profile-view');

  const avatarImg = document.getElementById('profile-avatar-img');
  const avatarFallback = document.getElementById('profile-avatar-fallback');
  const avatarTrigger = document.getElementById('profile-avatar-trigger');
  const avatarBtn = document.getElementById('profile-avatar-btn');
  const avatarCooldown = document.getElementById('profile-avatar-cooldown');
  const profileDisplayName = document.getElementById('profile-display-name');

  const dlOpenAuthBtn = document.getElementById('dl-open-auth-btn');
  const dlReadyBox = document.getElementById('dl-ready-box');
  const dlReadyText = document.getElementById('dl-ready-text');

  const nickInput = document.getElementById('profile-nick-input');
  const nickSave = document.getElementById('profile-nick-save');
  const nickCooldown = document.getElementById('profile-nick-cooldown');

  const bioInput = document.getElementById('profile-bio-input');
  const bioSave = document.getElementById('profile-bio-save');
  const bioCooldown = document.getElementById('profile-bio-cooldown');

  if (profile) {
    if (headerBtn) headerBtn.textContent = profile.name;
    if (heroAuthBtn) heroAuthBtn.textContent = profile.name;
    if (profileDisplayName) profileDisplayName.textContent = profile.name;
    if (guestView) guestView.hidden = true;
    if (profileView) profileView.hidden = false;

    if (dlOpenAuthBtn) dlOpenAuthBtn.hidden = true;
    if (dlReadyBox) dlReadyBox.hidden = false;
    if (dlReadyText) {
      dlReadyText.textContent = `Вы вошли как ${profile.name} — можно запускать лаунчер`;
    }

    if (avatarImg && avatarFallback) {
      if (profile.avatar) {
        avatarImg.src = profile.avatar;
        avatarImg.hidden = false;
        avatarFallback.hidden = true;
      } else {
        avatarImg.hidden = true;
        avatarFallback.hidden = false;
        avatarFallback.textContent = (profile.name || 'A').charAt(0).toUpperCase();
      }
    }

    if (nickInput) nickInput.value = profile.name || '';
    if (bioInput) bioInput.value = profile.bio || '';

    const now = Date.now();
    const avatarLeft = (profile.avatarChangedAt || 0) + WEEK_MS - now;
    const nickLeft = (profile.nickChangedAt || 0) + WEEK_MS - now;
    const bioLeft = (profile.bioChangedAt || 0) + DAY_MS - now;

    if (avatarBtn) avatarBtn.disabled = avatarLeft > 0;
    if (avatarTrigger) avatarTrigger.disabled = avatarLeft > 0;
    if (avatarCooldown) {
      avatarCooldown.textContent = avatarLeft > 0 ? formatRemaining(avatarLeft) : 'Раз в неделю';
    }

    if (nickSave) nickSave.disabled = nickLeft > 0;
    if (nickInput) nickInput.disabled = nickLeft > 0;
    if (nickCooldown) {
      nickCooldown.textContent = nickLeft > 0 ? formatRemaining(nickLeft) : 'Раз в неделю';
    }

    if (bioSave) bioSave.disabled = bioLeft > 0;
    if (bioInput) bioInput.disabled = bioLeft > 0;
    if (bioCooldown) {
      bioCooldown.textContent = bioLeft > 0 ? formatRemaining(bioLeft) : 'Раз в день';
    }
  } else {
    if (headerBtn) headerBtn.textContent = t('header.auth');
    if (heroAuthBtn) heroAuthBtn.textContent = t('hero.auth');
    if (guestView) guestView.hidden = false;
    if (profileView) profileView.hidden = true;
    if (dlOpenAuthBtn) dlOpenAuthBtn.hidden = false;
    if (dlReadyBox) dlReadyBox.hidden = true;
  }
}

export function initInteractive() {
  const urlParams = new URLSearchParams(window.location.search);
  const discordUserParam = urlParams.get('discord_user');
  if (discordUserParam) {
    try {
      const base64 = discordUserParam.replace(/-/g, '+').replace(/_/g, '/');
      const json = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
          .join('')
      );
      const parsed = JSON.parse(json);
      if (parsed?.name) {
        const existing = loadMeta(parsed.id) || loadProfile();
        const sameUser = existing && (!parsed.id || existing.id === parsed.id);
        saveProfile({
          id: parsed.id,
          provider: 'discord',
          name: sameUser && existing.name ? existing.name : String(parsed.name).slice(0, 24),
          avatar: sameUser && existing.avatar ? existing.avatar : parsed.avatar || '',
          bio: sameUser && existing.bio ? existing.bio : '',
          avatarChangedAt: sameUser ? existing.avatarChangedAt || 0 : 0,
          nickChangedAt: sameUser ? existing.nickChangedAt || 0 : 0,
          bioChangedAt: sameUser ? existing.bioChangedAt || 0 : 0,
        });
      }
    } catch {
      // Ignore malformed callback payload
    }
    window.history.replaceState({}, '', window.location.pathname);
  }

  const headerBtn = document.getElementById('header-auth-btn');
  const heroAuthBtn = document.getElementById('hero-auth-btn');
  const authDialog = document.getElementById('auth-dialog');
  const dlDialog = document.getElementById('download-dialog');
  const dlOpenAuthBtn = document.getElementById('dl-open-auth-btn');
  const discordForm = document.getElementById('discord-auth-form');
  const discordBtn = document.getElementById('discord-auth-btn');
  const errorEl = document.getElementById('auth-error');
  const logoutBtn = document.getElementById('logout-btn');

  const avatarInput = document.getElementById('profile-avatar-input');
  const avatarTrigger = document.getElementById('profile-avatar-trigger');
  const avatarBtn = document.getElementById('profile-avatar-btn');
  const nickInput = document.getElementById('profile-nick-input');
  const nickSave = document.getElementById('profile-nick-save');
  const bioInput = document.getElementById('profile-bio-input');
  const bioSave = document.getElementById('profile-bio-save');
  const statusEl = document.getElementById('profile-status');

  const setStatus = (msg) => {
    if (statusEl) statusEl.textContent = msg;
  };

  const openAuthOrRedirect = () => {
    const profile = loadProfile();
    if (!profile) {
      window.location.href = '/api/auth/discord';
      return;
    }
    setStatus('');
    renderProfile();
    if (authDialog && !authDialog.open) authDialog.showModal();
  };

  headerBtn?.addEventListener('click', openAuthOrRedirect);
  heroAuthBtn?.addEventListener('click', openAuthOrRedirect);

  dlOpenAuthBtn?.addEventListener('click', async () => {
    await closeTopLayer(dlDialog);
    openAuthOrRedirect();
  });

  const openAvatarPicker = () => {
    const profile = loadProfile();
    if (!profile || (profile.avatarChangedAt || 0) + WEEK_MS > Date.now()) return;
    avatarInput?.click();
  };

  avatarBtn?.addEventListener('click', openAvatarPicker);
  avatarTrigger?.addEventListener('click', openAvatarPicker);

  avatarInput?.addEventListener('change', async () => {
    const file = avatarInput.files?.[0];
    avatarInput.value = '';
    if (!file) return;
    const profile = loadProfile();
    if (!profile) return;
    const now = Date.now();
    if ((profile.avatarChangedAt || 0) + WEEK_MS > now) return;

    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      saveProfile({ ...profile, avatar: dataUrl, avatarChangedAt: now });
      renderProfile();
      setStatus('Аватар обновлён.');
    } catch {
      setStatus('Не удалось загрузить изображение.');
    }
  });

  nickSave?.addEventListener('click', () => {
    const profile = loadProfile();
    if (!profile || !nickInput) return;
    const now = Date.now();
    if ((profile.nickChangedAt || 0) + WEEK_MS > now) return;
    const clean = nickInput.value.trim().slice(0, 24);
    if (clean.length < 2) {
      setStatus('Никнейм должен содержать минимум 2 символа.');
      return;
    }
    saveProfile({ ...profile, name: clean, nickChangedAt: now });
    renderProfile();
    setStatus('Никнейм обновлён.');
  });

  bioSave?.addEventListener('click', () => {
    const profile = loadProfile();
    if (!profile || !bioInput) return;
    const now = Date.now();
    if ((profile.bioChangedAt || 0) + DAY_MS > now) return;
    const cleanBio = bioInput.value.trim().slice(0, 160);
    saveProfile({ ...profile, bio: cleanBio, bioChangedAt: now });
    renderProfile();
    setStatus('Описание сохранено.');
  });

  logoutBtn?.addEventListener('click', () => {
    saveProfile(null);
    if (errorEl) errorEl.textContent = '';
    setStatus('');
    renderProfile();
    closeTopLayer(authDialog);
  });

  discordForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (discordBtn) discordBtn.disabled = true;
    window.location.href = '/api/auth/discord';
  });

  renderProfile();
}
