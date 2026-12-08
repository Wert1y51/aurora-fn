const STORAGE_KEY = 'aurora-color-scheme';

function getMeta() {
  return document.querySelector('meta[name="color-scheme"]');
}

function getEffectiveScheme() {
  const content = getMeta()?.content || 'light';
  if (content === 'dark' || content === 'light') return content;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyScheme(value) {
  const meta = getMeta();
  if (meta) meta.content = value;
  try {
    if (value === 'light' || value === 'dark') {
      localStorage.setItem(STORAGE_KEY, value);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  const updateLabel = () => {
    const current = getEffectiveScheme();
    const isRu = document.documentElement.lang !== 'en';
    toggleBtn.setAttribute(
      'aria-label',
      current === 'dark'
        ? (isRu ? 'Включить светлую тему Daylight Frost' : 'Switch to Daylight Frost light theme')
        : (isRu ? 'Включить тёмную тему Polar Night' : 'Switch to Polar Night dark theme'),
    );
  };

  updateLabel();

  toggleBtn.addEventListener('click', () => {
    const next = getEffectiveScheme() === 'dark' ? 'light' : 'dark';
    applyScheme(next);
    updateLabel();
  });

  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    const meta = getMeta();
    if (meta) meta.content = event.newValue || 'light';
    updateLabel();
  });
}
