import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/sections.css';

import { initDialogs } from './dialogs.js';
import { initI18n } from './i18n.js';
import { initInteractive, renderProfile } from './interactive.js';
import { initScrollAnimations } from './scroll.js';
import { initWaveBackground } from './bgwaves.js';
import { initZeroPoint3D } from './zeropoint3d.js';

initDialogs();
initInteractive();
initI18n(() => {
  renderProfile();
});
initWaveBackground();
initScrollAnimations();
initZeroPoint3D();
