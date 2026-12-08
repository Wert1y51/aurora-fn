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

  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });

  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  let rafPending = false;

  const updateScrollEffects = () => {
    rafPending = false;
    const y = window.scrollY;

    header?.classList.toggle('is-scrolled', y > 16);
    scrollTopBtn?.classList.toggle('is-shown', y > 340);

    if (progressBar) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxScroll));
      progressBar.style.transform = `scaleX(${progress})`;
    }

    const probe = y + 160;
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

  // Bidirectional reveal — animates cleanly both when scrolling DOWN and when scrolling back UP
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
      threshold: 0.14,
      rootMargin: '0px 0px -6% 0px',
    },
  );

  revealEls.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
      el.classList.add('is-visible');
    } else {
      el.dataset.exit = rect.top < 0 ? 'top' : 'bottom';
    }
    observer.observe(el);
  });

  updateScrollEffects();
}
