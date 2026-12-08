let supportsDisplayTransition;

function canTransitionDisplay() {
  if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
  if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) {
    return false;
  }
  const probe = document.createElement('div');
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
  document.body.appendChild(probe);
  getComputedStyle(probe).display;
  probe.style.display = 'none';
  supportsDisplayTransition = getComputedStyle(probe).display === 'block';
  probe.remove();
  return supportsDisplayTransition;
}

function supportsTopLayerExit() {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay();
}

export async function closeTopLayer(dialog) {
  if (!dialog || !dialog.open) return;

  if (!supportsTopLayerExit()) {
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
  const authDialog = document.getElementById('auth-dialog');
  if (!authDialog) return;

  // Polyfill/fallback for browsers without Invoker Commands (`commandfor`)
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
  }

  // Ensure close button animates cleanly even when Invoker Commands are native
  const closeBtn = document.getElementById('auth-close-btn');
  if (closeBtn && 'commandForElement' in HTMLButtonElement.prototype) {
    closeBtn.addEventListener('click', (event) => {
      event.preventDefault();
      closeTopLayer(authDialog);
    });
  }

  // Route Esc cancel through animated close helper
  authDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeTopLayer(authDialog);
  });

  // Reset returnValue on close
  authDialog.addEventListener('close', () => {
    authDialog.returnValue = '';
    authDialog.removeAttribute('data-closing');
  });

  // Fallback click-outside light dismiss where closedBy is absent
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    authDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, authDialog);
    });
    authDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, authDialog)) {
        closeTopLayer(authDialog);
      }
      pressedOutside = false;
    });
  }
}
