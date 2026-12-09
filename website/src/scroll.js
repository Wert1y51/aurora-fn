/**
 * Silky Weighted Inertial Smooth Scroll + Seamless Cinema-Grade Chapter Focus Transitions
 * + Bidirectional Reveal + Smooth Animated FAQ Accordion
 */
export function initScrollAnimations() {
  const header = document.querySelector('.site-header');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const heroContent = document.querySelector('.hero-content');
  const heroLetterWrap = document.querySelector('.hero-letter-wrap');
  const chapterSections = Array.from(document.querySelectorAll('.chapter-section'));
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const navLinks = Array.from(document.querySelectorAll('.header-nav a.nav-link'));
  const chapterDots = Array.from(document.querySelectorAll('.chapter-dot'));

  // =========================================================
  // 1. Smooth Animated FAQ Accordion
  // =========================================================
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    trigger?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  });

  // =========================================================
  // 2. Silky Inertial Scroll + Continuous Chapter Transitions
  // =========================================================
  let currentY = window.scrollY;
  let targetY = window.scrollY;
  let isAnimating = false;
  let lastTime = 0;

  const getMaxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const clampY = (val) => Math.max(0, Math.min(getMaxScroll(), val));

  const updateScrollDrivenUI = (y) => {
    const vh = Math.max(1, window.innerHeight);
    header?.classList.toggle('is-scrolled', y > 20);
    scrollTopBtn?.classList.toggle('is-shown', y > 280);

    // Continuous Hero exit/return transition on scroll
    const heroRatio = Math.min(1, Math.max(0, y / (vh * 0.78)));
    if (heroContent) {
      const liftY = -heroRatio * 68;
      const fade = 1 - heroRatio * 0.92;
      const scale = 1 - heroRatio * 0.04;
      heroContent.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      heroContent.style.opacity = fade.toFixed(3);
    }

    if (heroLetterWrap) {
      const letterLift = -heroRatio * 48;
      const letterScale = 1 - heroRatio * 0.08;
      const letterFade = 1 - heroRatio * 0.86;
      heroLetterWrap.style.transform = `translate3d(0, ${letterLift.toFixed(1)}px, 0) scale(${letterScale.toFixed(4)})`;
      heroLetterWrap.style.opacity = letterFade.toFixed(3);
    }

    // Continuous seamless cinema focus fade & scale across chapters (zero lines needed)
    for (const sec of chapterSections) {
      const rect = sec.getBoundingClientRect();
      const center = rect.top + rect.height * 0.5;
      const signedDist = (center - vh * 0.5) / (vh * 0.9);
      const absDist = Math.min(1, Math.abs(signedDist));
      const smooth = Math.pow(Math.max(0, 1 - absDist), 1.35);

      const opacity = 0.22 + 0.78 * smooth;
      const scale = 0.975 + 0.025 * smooth;
      const shiftY = signedDist * 16;

      sec.style.opacity = opacity.toFixed(3);
      sec.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    }

    // Header nav & right-edge chapter rail active indicator
    const probe = y + vh * 0.38;
    let activeNavId = '';
    for (const item of navLinks) {
      const id = item.getAttribute('href')?.slice(1);
      const sec = id ? document.getElementById(id) : null;
      if (sec && sec.getBoundingClientRect().top + y <= probe) {
        activeNavId = id;
      }
    }
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeNavId}`);
    });

    let activeDotId = 'top';
    for (const dot of chapterDots) {
      const id = dot.getAttribute('href')?.slice(1);
      const sec = id ? document.getElementById(id) : null;
      if (sec && sec.getBoundingClientRect().top + y <= probe) {
        activeDotId = id;
      }
    }
    chapterDots.forEach((dot) => {
      dot.classList.toggle('is-active', dot.getAttribute('href') === `#${activeDotId}`);
    });
  };

  const stepSmoothScroll = (now) => {
    const dt = lastTime ? Math.min(0.05, (now - lastTime) * 0.001) : 0.016;
    lastTime = now;

    // Weighted silky exponential ease across 60Hz–240Hz
    const ease = 1 - Math.exp(-6.2 * dt);
    const diff = targetY - currentY;

    if (Math.abs(diff) < 0.35) {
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
      smoothScrollTo(base + delta * 1.12);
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
        const top = targetEl.getBoundingClientRect().top + window.scrollY - 72;
        smoothScrollTo(top);
      }
    });
  });

  scrollTopBtn?.addEventListener('click', () => {
    smoothScrollTo(0);
  });

  // =========================================================
  // 3. Bidirectional Staggered Reveal (Scroll Down & Up)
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
      threshold: 0.1,
      rootMargin: '0px 0px -5% 0px',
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
