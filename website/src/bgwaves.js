/**
 * Zero Point Continuing Radial Waves — seamlessly extends the concentric violet,
 * electric-blue, and cyan shockwave rings from the Hero Zero Point photo outward
 * across the entire pure-black viewport.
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

  // Subtle pointer parallax for the Zero Point orb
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

  // 10 rich concentric rings matching the photo's violet/cyan/blue shockwaves
  const WAVE_COUNT = 10;
  const PALETTE = [
    { glow: '186, 104, 255', mid: '216, 152, 255', core: '246, 232, 255' }, // Zero Point violet-lavender
    { glow: '46, 212, 255', mid: '98, 238, 255', core: '225, 252, 255' },   // Icy cyan ring
    { glow: '56, 134, 255', mid: '112, 184, 255', core: '220, 240, 255' },  // Electric blue ring
  ];

  const waves = Array.from({ length: WAVE_COUNT }, (_, i) => ({
    phase: i / WAVE_COUNT,
    colors: PALETTE[i % PALETTE.length],
    wobbleFreq: 3 + (i % 4),
    wobbleAmp: 2.4 + (i % 3) * 1.8,
    thickness: i % 2 === 0 ? 2.4 : 1.6,
    spinDir: i % 2 === 0 ? 1 : -1,
  }));

  // Luminous orbital refraction arcs (matching the curved energy streaks in the photo)
  const ARC_COUNT = 14;
  const arcs = Array.from({ length: ARC_COUNT }, (_, i) => ({
    phase: (i / ARC_COUNT) + Math.random() * 0.05,
    angle: (i / ARC_COUNT) * Math.PI * 2,
    span: 0.35 + (i % 4) * 0.22,
    rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.09 + (i % 3) * 0.05),
    colors: PALETTE[(i + 1) % PALETTE.length],
    width: 2.2 + (i % 3) * 1.4,
  }));

  // Bright drifting energy sparks carried outward on the waves
  const SPARK_COUNT = 68;
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: Math.random(),
    speed: 0.05 + Math.random() * 0.075,
    size: 1.2 + Math.random() * 2.2,
    color: Math.random() > 0.45 ? '130, 238, 255' : '216, 152, 255',
  }));

  const getOrigin = () => {
    if (heroOrb) {
      const rect = heroOrb.getBoundingClientRect();
      const orbRadius = Math.min(rect.width, rect.height) * 0.5;
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        // Start right inside the outer rings of the photo so canvas rings seamlessly continue them
        startR: orbRadius * 0.56,
      };
    }
    return { x: width * 0.5, y: height * 0.46, startR: 180 };
  };

  const drawFrame = (timeSec) => {
    ctx.clearRect(0, 0, width, height);

    smoothX += (mouseX - smoothX) * 0.055;
    smoothY += (mouseY - smoothY) * 0.055;

    // Gentle living mouse-reactive float + subtle scroll depth parallax on the Zero Point photo
    if (heroOrb && !prefersReduced) {
      const tx = smoothX * 12;
      const scrollParallaxY = Math.min(window.scrollY * 0.16, 160);
      const ty = smoothY * 9 - scrollParallaxY;
      const breathe = 1 + Math.sin(timeSec * 1.4) * 0.018;
      heroOrb.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`;
    }

    const origin = getOrigin();
    // Expand waves all the way past the corners of the screen
    const maxRadius = Math.hypot(width, height) * 0.78;
    const scrollFade = Math.max(0.28, 1 - Math.max(0, window.scrollY - 260) / 1400);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1. Expanding multi-layered concentric energy waves continuing directly out of the photo
    for (let i = 0; i < waves.length; i++) {
      const w = waves[i];
      const progress = (w.phase + timeSec * 0.115) % 1;
      // Smooth outward expansion (slightly denser near the Zero Point like real concentric ripples)
      const eased = Math.pow(progress, 0.88);
      const radius = origin.startR + eased * maxRadius;

      const fadeIn = Math.min(1, progress * 7.5);
      const fadeOut = Math.pow(1 - progress, 1.38);
      const alpha = fadeIn * fadeOut * 0.82 * scrollFade;
      if (alpha <= 0.008) continue;

      ctx.beginPath();
      const segments = 128;
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        const ripple =
          Math.sin(theta * w.wobbleFreq + timeSec * 1.15 * w.spinDir + i) *
            w.wobbleAmp *
            (0.25 + progress * 1.2) +
          Math.cos(theta * (w.wobbleFreq + 3) - timeSec * 0.75 * w.spinDir) *
            (w.wobbleAmp * 0.4);
        const r = radius + ripple;
        const px = origin.x + Math.cos(theta) * r;
        const py = origin.y + Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Pass 1: Wide atmospheric neon aura
      ctx.strokeStyle = `rgba(${w.colors.glow}, ${(alpha * 0.24).toFixed(3)})`;
      ctx.lineWidth = w.thickness * 9.5;
      ctx.stroke();

      // Pass 2: Vibrant concentric energy band
      ctx.strokeStyle = `rgba(${w.colors.mid}, ${(alpha * 0.58).toFixed(3)})`;
      ctx.lineWidth = w.thickness * 2.6;
      ctx.stroke();

      // Pass 3: Bright crisp refraction filament
      ctx.strokeStyle = `rgba(${w.colors.core}, ${(alpha * 0.88).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.1, w.thickness * 0.75);
      ctx.stroke();
    }

    // 2. Curved luminous orbital refraction arcs sweeping along the expanding waves
    ctx.lineCap = 'round';
    for (let i = 0; i < arcs.length; i++) {
      const a = arcs[i];
      const progress = (a.phase + timeSec * 0.115) % 1;
      const radius = origin.startR + Math.pow(progress, 0.88) * maxRadius * 0.92;
      const fadeIn = Math.min(1, progress * 6.5);
      const fadeOut = Math.pow(1 - progress, 1.5);
      const alpha = fadeIn * fadeOut * 0.72 * scrollFade;
      if (alpha <= 0.01) continue;

      const startAngle = a.angle + timeSec * a.rotSpeed;
      const endAngle = startAngle + a.span;

      ctx.beginPath();
      ctx.arc(origin.x, origin.y, radius, startAngle, endAngle);
      ctx.strokeStyle = `rgba(${a.colors.glow}, ${(alpha * 0.34).toFixed(3)})`;
      ctx.lineWidth = a.width * 4.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(origin.x, origin.y, radius, startAngle, endAngle);
      ctx.strokeStyle = `rgba(${a.colors.core}, ${(alpha * 0.82).toFixed(3)})`;
      ctx.lineWidth = a.width * 0.9;
      ctx.stroke();
    }

    // 3. Drifting Zero Point energy sparks carried outward along the waves
    for (const sp of sparks) {
      const p = (sp.dist + timeSec * sp.speed) % 1;
      const r = origin.startR * 0.85 + p * maxRadius * 0.88;
      const swirlAngle = sp.angle + p * 0.36 + smoothX * 0.12;
      const x = origin.x + Math.cos(swirlAngle) * r;
      const y = origin.y + Math.sin(swirlAngle) * r;
      const alpha = Math.sin(p * Math.PI) * 0.85 * scrollFade;
      if (alpha <= 0.01) continue;

      ctx.fillStyle = `rgba(${sp.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  if (prefersReduced) {
    drawFrame(1.2);
    return;
  }

  const start = performance.now();
  const tick = (now) => {
    window.requestAnimationFrame(tick);
    drawFrame((now - start) * 0.001);
  };
  window.requestAnimationFrame(tick);
}
