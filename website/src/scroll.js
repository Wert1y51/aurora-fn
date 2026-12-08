/**
 * Silky Inertial Smooth Scroll (Lenis-style) + Bidirectional Staggered Reveal
 * Delivers weighted, buttery smooth mouse-wheel, anchor, and scroll-to-top motion
 * at any refresh rate (60Hz–240Hz) while cleanly respecting modals and reduced motion.
 */
export function initScrollAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scroll-progress');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const navLinks = Array.from(document.querySelectorAll('.header-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    scrollTopBtn?.addEventListener('click', () => window.scrollTo(0, 0));
    return;
  }

  // =========================================================
  // 1. Inertial Smooth Wheel & Anchor Scroll Engine
  // =========================================================
  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let isAnimating = false;
  let lastTime = 0;

  const getMaxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const clampY = (val) => Math.max(0, Math.min(getMaxScroll(), val));

  const updateChrome = (y) => {
    header?.classList.toggle('is-scrolled', y > 20);
    scrollTopBtn?.classList.toggle('is-shown', y > 320);

    if (progressBar) {
      const maxScroll = Math.max(1, getMaxScroll());
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      progressBar.style.transform = `scaleX(${progress})`;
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

    // Frame-rate-independent exponential damping (silky weighted deceleration)
    const ease = 1 - Math.exp(-7.8 * dt);
    const diff = targetY - currentY;

    if (Math.abs(diff) < 0.45) {
      currentY = targetY;
      window.scrollTo(0, currentY);
      updateChrome(currentY);
      isAnimating = false;
      lastTime = 0;
      return;
    }

    currentY += diff * ease;
    window.scrollTo(0, currentY);
    updateChrome(currentY);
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

  // Smooth mouse wheel scrolling (skip when a modal dialog is open or zooming with Ctrl)
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || document.querySelector('dialog[open]')) return;
      e.preventDefault();

      // Normalize pixel/line/page wheel deltas across mice and Windows trackpads
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 32;
      else if (e.deltaMode === 2) delta *= window.innerHeight * 0.85;

      const base = isAnimating ? targetY : window.scrollY;
      smoothScrollTo(base + delta * 1.05);
    },
    { passive: false },
  );

  // Keep engine synced if user drags scrollbar, uses keyboard, or swipes on touch
  window.addEventListener(
    'scroll',
    () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
        updateChrome(currentY);
      }
    },
    { passive: true },
  );

  window.addEventListener(
    'resize',
    () => {
      targetY = clampY(targetY);
      updateChrome(window.scrollY);
    },
    { passive: true },
  );

  // Smooth anchor links (#about, #game, #top)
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
  // 2. Bidirectional Staggered Block Reveal (Scroll Down & Up)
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
      rootMargin: '0px 0px -8% 0px',
    },
  );

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const isHero = Boolean(el.closest('.hero'));
    if (isHero) {
      // Let hero elements animate smoothly in on first paint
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

  updateChrome(window.scrollY);
}
