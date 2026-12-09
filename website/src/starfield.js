/**
 * Ultra-Minimalist Monochrome Starfield —
 * ~85 crisp pinpoint white stars drifting gently on pure #000000
 * with subtle 3D scroll depth. Zero colors, zero mouse listeners.
 */
export function initStarfield() {
  const canvas = document.getElementById('bg-space');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const STAR_COUNT = 85;
  const stars = Array.from({ length: STAR_COUNT }, () => {
    const tier = Math.random();
    return {
      x: Math.random(),
      y: Math.random(),
      depth: 0.25 + tier * 0.75,
      size: 0.55 + tier * 0.95,
      vy: -(2.5 + tier * 7.5),
      vx: (Math.random() - 0.5) * 1.1,
      baseAlpha: 0.14 + Math.random() * 0.44,
      twinkleSpeed: 0.65 + Math.random() * 1.7,
      twinklePhase: Math.random() * Math.PI * 2,
    };
  });

  let lastTime = performance.now();

  const drawFrame = (nowMs) => {
    window.requestAnimationFrame(drawFrame);

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) * 0.001));
    lastTime = nowMs;
    const t = nowMs * 0.001;
    const scrollY = window.scrollY;
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x = (s.x + (s.vx * dt) / safeW + 1) % 1;
      s.y = (s.y + (s.vy * dt) / safeH + 1) % 1;

      const px = s.x * safeW;
      const rawY = s.y * safeH - scrollY * s.depth * 0.08;
      const py = ((rawY % safeH) + safeH) % safeH;
      const twinkle = 0.5 + 0.5 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      const alpha = Math.min(0.68, Math.max(0.1, s.baseAlpha * twinkle));

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  window.requestAnimationFrame(drawFrame);
}
