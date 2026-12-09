import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/sections.css';

import { initDialogs } from './dialogs.js';
import { initI18n } from './i18n.js';
import { initInteractive, renderProfile } from './interactive.js';
import { initLetterA3D } from './letterA3d.js';
import { initScrollAnimations } from './scroll.js';
import { initStarfield } from './starfield.js';

initDialogs();
initInteractive();
initI18n(() => {
  renderProfile();
});
initStarfield();
initLetterA3D();
initScrollAnimations();
