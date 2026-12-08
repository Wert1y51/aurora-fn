/**
 * Silky Inertial Smooth Scroll + Bidirectional Minimalist Reveal
 * Weighted wheel/anchor scrolling paired with clean pointer & scroll polish
 * on the Zero Point centerpiece and smooth bidirectional section reveals.
 */
export function initScrollAnimations() {
  const header = document.querySelector('.site-header');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const heroOrb = document.getElementById('zp-hero-img');
  const heroContent = document.querySelector('.hero-content');
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const navLinks = Array.from(document.querySelectorAll('.header-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  // =========================================================
  // 1. Subtle Living Pointer Parallax on Zero Point Orb
  // =========================================================
  let mouseX = 0;
  let mouseY = 0;
  let smoothX = 0;
  let smoothY = 0;
  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let isAnimating = false;
  let lastTime = 0;

  const applyOrbTransform = (y) => {
    if (!heroOrb) return;
    const vh = Math.max(1, window.innerHeight);
    const heroRatio = Math.min(1, Math.max(0, y / vh));
    const tx = smoothX * 8;
    const ty = smoothY * 6 - heroRatio * 70;
    const scale = 1 + heroRatio * 0.06;
    heroOrb.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  };

  if (heroOrb) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      },
      { passive: true },
    );

    const orbLoop = () => {
      smoothX += (mouseX - smoothX) * 0.06;
      smoothY += (mouseY - smoothY) * 0.06;
      applyOrbTransform(window.scrollY);
      window.requestAnimationFrame(orbLoop);
    };
    window.requestAnimationFrame(orbLoop);
  }

  // =========================================================
  // 2. Silky Inertial Smooth Scroll Engine (Wheel, Anchors, Top)
  // =========================================================
  const getMaxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const clampY = (val) => Math.max(0, Math.min(getMaxScroll(), val));

  const updateScrollDrivenUI = (y) => {
    header?.classList.toggle('is-scrolled', y > 20);
    scrollTopBtn?.classList.toggle('is-shown', y > 280);

    if (heroContent) {
      const vh = Math.max(1, window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / (vh * 0.72)));
      const liftY = -ratio * 56;
      const fade = 1 - ratio * 0.85;
      heroContent.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
      heroContent.style.opacity = fade.toFixed(3);
    }

    const probe = y + 200;
    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= probe) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
    });
  };

  const stepSmoothScroll = (now) => {
    const dt = lastTime ? Math.min(0.05, (now - lastTime) * 0.001) : 0.016;
    lastTime = now;

    const ease = 1 - Math.exp(-7.2 * dt);
    const diff = targetY - currentY;

    if (Math.abs(diff) < 0.4) {
      currentY = targetY;
      window.scrollTo(0, currentY);
      updateScrollDrivenUI(currentY);
      isAnimating = false;
      lastTime = 0;
      return;
    }

    currentY += diff * ease;
    window.scrollTo(0, currentY);
    updateScrollDrivenUI(currentY);
    window.requestAnimationFrame(stepSmoothScroll);
  };

  const smoothScrollTo = (destY) => {
    if (!isAnimating) {
      currentY = window.scrollY;
    }
    targetY = clampY(destY);
    if (!isAnimating) {
      isAnimating = true;
      lastTime = 0;
      window.requestAnimationFrame(stepSmoothScroll);
    }
  };

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || document.querySelector('dialog[open]')) return;
      e.preventDefault();

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 34;
      else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

      const base = isAnimating ? targetY : window.scrollY;
      smoothScrollTo(base + delta * 1.1);
    },
    { passive: false },
  );

  window.addEventListener(
    'scroll',
    () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        updateScrollDrivenUI(currentY);
      }
    },
    { passive: true },
  );

  window.addEventListener(
    'resize',
    () => {
      targetY = clampY(targetY);
      updateScrollDrivenUI(window.scrollY);
    },
    { passive: true },
  );

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      if (href === '#top') {
        e.preventDefault();
        smoothScrollTo(0);
        return;
      }
      const targetEl = document.querySelector(href);
      if (targetEl) {
        e.preventDefault();
        const top = targetEl.getBoundingClientRect().top + window.scrollY - 64;
        smoothScrollTo(top);
      }
    });
  });

  scrollTopBtn?.addEventListener('click', () => {
    smoothScrollTo(0);
  });

  // =========================================================
  // 3. Bidirectional Minimalist Block Reveal (Scroll Down & Up)
  // =========================================================
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          el.removeAttribute('data-exit');
        } else {
          const exitedAbove = entry.boundingClientRect.top < 0;
          el.dataset.exit = exitedAbove ? 'top' : 'bottom';
          el.classList.remove('is-visible');
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -6% 0px',
    },
  );

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const isHero = Boolean(el.closest('.hero'));
    if (isHero) {
      el.dataset.exit = 'bottom';
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          el.classList.add('is-visible');
          el.removeAttribute('data-exit');
        });
      });
    } else if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      el.classList.add('is-visible');
    } else {
      el.dataset.exit = rect.top < 0 ? 'top' : 'bottom';
    }
    observer.observe(el);
  });

  updateScrollDrivenUI(window.scrollY);
}
