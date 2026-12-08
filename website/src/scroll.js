export function initScrollAnimations() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scroll-progress');
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const navLinks = Array.from(document.querySelectorAll('.header-nav .nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  // If reduced motion is requested, make everything immediately visible
  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  let lastScrollY = window.scrollY;
  let scrollDir = 'down';
  let rafPending = false;

  const updateScrollEffects = () => {
    rafPending = false;
    const y = window.scrollY;
    scrollDir = y >= lastScrollY ? 'down' : 'up';
    lastScrollY = y;

    // 1. Header elevation on scroll
    header?.classList.toggle('is-scrolled', y > 16);

    // 2. Top scroll progress bar
    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      progressBar.style.transform = `scaleX(${progress})`;
    }

    // 3. Subtle bidirectional parallax on featured visuals
    const vh = window.innerHeight;
    for (const el of parallaxEls) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) continue;
      const speed = Number(el.dataset.parallax) || 14;
      const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const shift = Math.max(-speed, Math.min(speed, centerOffset * speed * 1.4));
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.04)`;
    }

    // 4. Active navigation link based on scroll position
    const probe = y + 140;
    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= probe) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', isMatch);
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true },
  );

  // 5. Bidirectional IntersectionObserver (animates smoothly on scroll DOWN and scroll UP)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          el.removeAttribute('data-exit');
        } else {
          // Record whether the element exited above or below viewport so re-entry glides from the right side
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
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      el.classList.add('is-visible');
    } else {
      el.dataset.exit = rect.top < 0 ? 'top' : 'bottom';
    }
    observer.observe(el);
  });

  updateScrollEffects();
}
