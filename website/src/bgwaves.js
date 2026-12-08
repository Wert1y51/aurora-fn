/**
 * Minimalist animated silk-wave background synchronized with scroll and pointer movement.
 * Designed for a crisp white theme — calm, architectural, low-contrast sapphire & sky waves.
 */
export function initWaveBackground() {
  const canvas = document.getElementById('bg-waves');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  let mouseY = 0.5;
  let smoothMouseY = 0.5;
  let scrollOffset = 0;
  let smoothScroll = 0;

  window.addEventListener(
    'pointermove',
    (e) => {
      mouseY = e.clientY / Math.max(1, height);
    },
    { passive: true },
  );

  window.addEventListener(
    'scroll',
    () => {
      scrollOffset = window.scrollY;
    },
    { passive: true },
  );

  const layers = [
    {
      yRatio: 0.24,
      amp: 28,
      freq: 0.0022,
      speed: 0.42,
      phase: 0.0,
      fill: 'rgba(22, 100, 255, 0.036)',
      stroke: 'rgba(22, 100, 255, 0.12)',
    },
    {
      yRatio: 0.38,
      amp: 36,
      freq: 0.0017,
      speed: -0.34,
      phase: 1.7,
      fill: 'rgba(14, 165, 233, 0.042)',
      stroke: 'rgba(14, 165, 233, 0.14)',
    },
    {
      yRatio: 0.56,
      amp: 32,
      freq: 0.0025,
      speed: 0.31,
      phase: 3.2,
      fill: 'rgba(59, 130, 246, 0.032)',
      stroke: 'rgba(59, 130, 246, 0.11)',
    },
    {
      yRatio: 0.72,
      amp: 42,
      freq: 0.0015,
      speed: -0.26,
      phase: 4.9,
      fill: 'rgba(99, 102, 241, 0.034)',
      stroke: 'rgba(99, 102, 241, 0.10)',
    },
    {
      yRatio: 0.86,
      amp: 26,
      freq: 0.0021,
      speed: 0.38,
      phase: 2.4,
      fill: 'rgba(14, 165, 233, 0.048)',
      stroke: 'rgba(2, 132, 199, 0.13)',
    },
  ];

  const drawFrame = (timeSec) => {
    ctx.clearRect(0, 0, width, height);

    smoothMouseY += (mouseY - smoothMouseY) * 0.04;
    smoothScroll += (scrollOffset - smoothScroll) * 0.06;

    const mouseShift = (smoothMouseY - 0.5) * 26;
    const scrollPhase = smoothScroll * 0.0018;

    for (let idx = 0; idx < layers.length; idx++) {
      const layer = layers[idx];
      const baseY = height * layer.yRatio + mouseShift * (0.4 + idx * 0.15) - (smoothScroll * (0.04 + idx * 0.015)) % 140;

      ctx.beginPath();
      const step = 28;
      for (let x = -step; x <= width + step; x += step) {
        const t = timeSec * layer.speed + layer.phase + scrollPhase * (idx % 2 === 0 ? 1 : -1);
        const y =
          baseY +
          Math.sin(x * layer.freq + t) * layer.amp +
          Math.cos(x * layer.freq * 1.9 - t * 0.7) * (layer.amp * 0.42);
        if (x === -step) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      // Crisp architectural hairline crest
      ctx.strokeStyle = layer.stroke;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // Soft translucent wave fill flowing to the bottom
      ctx.lineTo(width + step, height + 40);
      ctx.lineTo(-step, height + 40);
      ctx.closePath();
      ctx.fillStyle = layer.fill;
      ctx.fill();
    }
  };

  if (prefersReduced) {
    drawFrame(1.2);
    return;
  }

  let start = performance.now();
  const tick = (now) => {
    window.requestAnimationFrame(tick);
    drawFrame((now - start) * 0.001);
  };
  window.requestAnimationFrame(tick);
}
