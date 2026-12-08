let allowDiscreteSupported;

function supportsAllowDiscrete() {
  if (allowDiscreteSupported !== undefined) return allowDiscreteSupported;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const el = document.createElement('div');
  el.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(el);
  getComputedStyle(el).display;
  el.style.display = 'none';
  allowDiscreteSupported = getComputedStyle(el).display === 'block';
  el.remove();
  return allowDiscreteSupported;
}

function supportsNativeExitTransitions() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && supportsAllowDiscrete();
}

export async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return;

  if (!supportsNativeExitTransitions()) {
    dialog.setAttribute('data-closing', '');
    const animations = dialog.getAnimations({ subtree: true });
    if (animations.length > 0) {
      await Promise.race([
        Promise.allSettled(animations.map((a) => a.finished)),
        new Promise((r) => setTimeout(r, 400)),
      ]);
    }
    if (!dialog.hasAttribute('data-closing')) return;
    dialog.removeAttribute('data-closing');
  }

  dialog.close();
}

export function initDialogs() {
  const dialogs = Array.from(document.querySelectorAll('dialog'));
  if (!dialogs.length) return;

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('[command="show-modal"][commandfor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('commandfor'));
        if (target && !target.open) target.showModal();
      });
    });

    document.querySelectorAll('[command="close"][commandfor]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.getAttribute('commandfor'));
        if (target) closeTopLayer(target);
      });
    });
  } else {
    document.querySelectorAll('[command="close"][commandfor]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const target = document.getElementById(btn.getAttribute('commandfor'));
        if (target) {
          e.preventDefault();
          closeTopLayer(target);
        }
      });
    });
  }

  dialogs.forEach((dialog) => {
    dialog.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeTopLayer(dialog);
    });

    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e, el) => {
        const r = el.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let downOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        downOutside = isOutside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (downOutside && isOutside(e, dialog)) closeTopLayer(dialog);
        downOutside = false;
      });
    }
  });
}
