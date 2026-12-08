import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/sections.css';

import { initTheme } from './theme.js';
import { initDialogs } from './dialogs.js';
import { initI18n } from './i18n.js';
import { initInteractive, renderPoi, renderProfile } from './interactive.js';
import { initScrollAnimations } from './scroll.js';

initTheme();
initDialogs();
initInteractive();
initI18n(() => {
  renderPoi();
  renderProfile();
});
initScrollAnimations();
