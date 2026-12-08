/**
 * Radial Zero Point Energy Waves — emanates organic rippling cyan/violet
 * shockwaves and drifting energy motes directly out of the Hero Zero Point on pure black.
 */
export function initZeroPointWaves() {
  const canvas = document.getElementById('zp-waves');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroOrb = document.getElementById('zp-hero-img');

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

  // Pointer parallax for the Zero Point orb & subtle wave sway
  let mouseX = 0;
  let mouseY = 0;
  let smoothX = 0;
  let smoothY = 0;

  window.addEventListener(
    'pointermove',
    (e) => {
      mouseX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    },
    { passive: true },
  );

  // Rippling radial wave rings emitted from the Zero Point
  const WAVE_COUNT = 8;
  const waves = Array.from({ length: WAVE_COUNT }, (_, i) => ({
    phase: i / WAVE_COUNT,
    hue: i % 3 === 0 ? '56, 232, 255' : i % 3 === 1 ? '168, 85, 247' : '59, 130, 246',
    wobbleFreq: 4 + (i % 4),
    wobbleAmp: 5 + (i % 3) * 3.5,
    thickness: i % 2 === 0 ? 1.8 : 1.15,
  }));

  // Outward drifting energy sparks
  const SPARK_COUNT = 54;
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: Math.random(),
    speed: 0.055 + Math.random() * 0.085,
    size: 1.1 + Math.random() * 2.1,
    color: Math.random() > 0.45 ? '125, 232, 255' : '192, 132, 252',
  }));

  const getOrigin = () => {
    if (heroOrb) {
      const rect = heroOrb.getBoundingClientRect();
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        baseR: Math.min(rect.width, rect.height) * 0.24,
      };
    }
    return { x: width * 0.5, y: height * 0.46, baseR: 130 };
  };

  const drawFrame = (timeSec) => {
    ctx.clearRect(0, 0, width, height);

    smoothX += (mouseX - smoothX) * 0.05;
    smoothY += (mouseY - smoothY) * 0.05;

    // Gentle living mouse-reactive float on the huge Zero Point photo
    if (heroOrb && !prefersReduced) {
      const tx = smoothX * 14;
      const ty = smoothY * 10;
      const breathe = 1 + Math.sin(timeSec * 1.35) * 0.022;
      heroOrb.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`;
    }

    const origin = getOrigin();
    const maxRadius = Math.hypot(width, height) * 0.68;

    // Only draw intense radial waves when the orb is reasonably near the viewport
    const fadeByScroll = Math.max(0.18, 1 - Math.max(0, window.scrollY - 220) / 950);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. Expanding organic ripple waves emanating from the Zero Point
    for (let i = 0; i < waves.length; i++) {
      const w = waves[i];
      const progress = (w.phase + timeSec * 0.145) % 1;
      const eased = 1 - Math.pow(1 - progress, 1.45);
      const radius = origin.baseR + eased * maxRadius;

      // Fade in quickly near core, fade out gracefully at edges
      const fadeIn = Math.min(1, progress * 5.5);
      const fadeOut = Math.pow(1 - progress, 1.75);
      const alpha = fadeIn * fadeOut * 0.48 * fadeByScroll;
      if (alpha <= 0.005) continue;

      ctx.beginPath();
      const segments = 96;
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        const ripple =
          Math.sin(theta * w.wobbleFreq + timeSec * 1.4 + i) * w.wobbleAmp * (0.4 + progress) +
          Math.cos(theta * (w.wobbleFreq + 2) - timeSec * 0.9) * (w.wobbleAmp * 0.45);
        const r = radius + ripple;
        const px = origin.x + Math.cos(theta) * r;
        const py = origin.y + Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Soft outer glow stroke + crisp inner energy filament
      ctx.strokeStyle = `rgba(${w.hue}, ${(alpha * 0.42).toFixed(3)})`;
      ctx.lineWidth = w.thickness * 4.5;
      ctx.stroke();

      ctx.strokeStyle = `rgba(${w.hue}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = w.thickness;
      ctx.stroke();
    }

    // 2. Drifting Zero Point sparks flying outward along the waves
    for (const sp of sparks) {
      const p = (sp.dist + timeSec * sp.speed) % 1;
      const r = origin.baseR * 0.9 + p * maxRadius * 0.85;
      const swirlAngle = sp.angle + p * 0.45 + smoothX * 0.15;
      const x = origin.x + Math.cos(swirlAngle) * r;
      const y = origin.y + Math.sin(swirlAngle) * r;
      const alpha = Math.sin(p * Math.PI) * 0.72 * fadeByScroll;
      if (alpha <= 0.01) continue;

      ctx.fillStyle = `rgba(${sp.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  if (prefersReduced) {
    drawFrame(0.8);
    return;
  }

  const start = performance.now();
  const tick = (now) => {
    window.requestAnimationFrame(tick);
    drawFrame((now - start) * 0.001);
  };
  window.requestAnimationFrame(tick);
}
