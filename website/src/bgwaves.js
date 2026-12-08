/**
 * Volumetric Zero Point Energy Waves — renders lush concentric violet,
 * icy-cyan, and electric-blue shockwave bands + curved energy arcs + sparks
 * seamlessly continuing outward from the Hero Zero Point photo.
 */
export function initZeroPointWaves() {
  const canvas = document.getElementById('zp-waves');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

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

  // Pointer parallax for the Zero Point orb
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

  // Exact Zero Point photo palette: electric lavender-violet, icy cyan, deep neon blue
  const PALETTE = [
    { outer: '164, 72, 255', mid: '214, 146, 255', core: '248, 236, 255' },
    { outer: '28, 188, 255', mid: '88, 236, 255', core: '226, 252, 255' },
    { outer: '48, 118, 255', mid: '116, 186, 255', core: '228, 244, 255' },
  ];

  // 9 continuous volumetric shockwave rings emanating directly from the orb's outer rings
  const WAVE_COUNT = 9;
  const waves = Array.from({ length: WAVE_COUNT }, (_, i) => ({
    phase: i / WAVE_COUNT,
    colors: PALETTE[i % PALETTE.length],
    bandWidth: 34 + (i % 3) * 14,
    wobbleFreq: 3 + (i % 4),
    wobbleAmp: 3.2 + (i % 3) * 2.2,
    spinDir: i % 2 === 0 ? 1 : -1,
  }));

  // 16 curved luminous energy arcs orbiting & expanding outward like the photo's streaks
  const ARC_COUNT = 16;
  const arcs = Array.from({ length: ARC_COUNT }, (_, i) => ({
    phase: (i / ARC_COUNT) + (i % 3) * 0.025,
    angle: (i / ARC_COUNT) * Math.PI * 2,
    span: 0.42 + (i % 4) * 0.24,
    rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 3) * 0.06),
    colors: PALETTE[(i + 1) % PALETTE.length],
    width: 2.6 + (i % 3) * 1.4,
  }));

  // 72 outward energy sparks
  const SPARK_COUNT = 72;
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: Math.random(),
    speed: 0.055 + Math.random() * 0.08,
    size: 1.2 + Math.random() * 2.4,
    color: Math.random() > 0.45 ? '138, 240, 255' : '220, 158, 255',
  }));

  const getOrigin = () => {
    if (heroOrb) {
      const rect = heroOrb.getBoundingClientRect();
      const orbRadius = Math.min(rect.width, rect.height) * 0.5;
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        orbRadius,
        startR: orbRadius * 0.48,
      };
    }
    return { x: width * 0.5, y: height * 0.46, orbRadius: 340, startR: 165 };
  };

  const drawFrame = (timeSec) => {
    ctx.clearRect(0, 0, width, height);

    smoothX += (mouseX - smoothX) * 0.06;
    smoothY += (mouseY - smoothY) * 0.06;

    const scrollY = window.scrollY;
    const heroRatio = Math.min(1, Math.max(0, scrollY / Math.max(1, height)));

    // Living Zero Point float + smooth scroll-up / scroll-down parallax & depth zoom
    if (heroOrb) {
      const tx = smoothX * 14;
      const ty = smoothY * 10 - heroRatio * 140;
      const breathe = 1 + Math.sin(timeSec * 1.55) * 0.02 + heroRatio * 0.14;
      heroOrb.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`;
    }

    const origin = getOrigin();
    const maxRadius = Math.hypot(width, height) * 0.84;
    const scrollFade = Math.max(0.24, 1 - Math.max(0, scrollY - 220) / 1400);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 0. Soft pulsing ambient halo right around the Zero Point edge so waves merge seamlessly
    const haloInner = Math.max(20, origin.orbRadius * 0.55);
    const haloOuter = origin.orbRadius * (1.28 + Math.sin(timeSec * 1.6) * 0.06);
    const haloGrad = ctx.createRadialGradient(
      origin.x,
      origin.y,
      haloInner,
      origin.x,
      origin.y,
      haloOuter,
    );
    haloGrad.addColorStop(0, `rgba(110, 224, 255, ${(0.22 * scrollFade).toFixed(3)})`);
    haloGrad.addColorStop(0.45, `rgba(176, 92, 255, ${(0.16 * scrollFade).toFixed(3)})`);
    haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, haloOuter, 0, Math.PI * 2);
    ctx.fill();

    // 1. Volumetric expanding concentric shockwave bands continuing out of the Zero Point
    for (let i = 0; i < waves.length; i++) {
      const w = waves[i];
      const progress = (w.phase + timeSec * 0.125) % 1;
      const eased = Math.pow(progress, 0.84);
      const radius = origin.startR + eased * maxRadius;

      const fadeIn = Math.min(1, progress * 6.5);
      const fadeOut = Math.pow(1 - progress, 1.28);
      const alpha = fadeIn * fadeOut * 0.92 * scrollFade;
      if (alpha <= 0.01) continue;

      // Volumetric glowing radial gradient band (makes thick painterly waves like the photo!)
      const bw = w.bandWidth * (0.75 + progress * 0.85);
      const innerR = Math.max(1, radius - bw);
      const outerR = radius + bw;
      const bandGrad = ctx.createRadialGradient(
        origin.x,
        origin.y,
        innerR,
        origin.x,
        origin.y,
        outerR,
      );
      bandGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      bandGrad.addColorStop(0.32, `rgba(${w.colors.outer}, ${(alpha * 0.24).toFixed(3)})`);
      bandGrad.addColorStop(0.5, `rgba(${w.colors.mid}, ${(alpha * 0.42).toFixed(3)})`);
      bandGrad.addColorStop(0.68, `rgba(${w.colors.outer}, ${(alpha * 0.2).toFixed(3)})`);
      bandGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = bandGrad;
      ctx.beginPath();
      ctx.arc(origin.x, origin.y, outerR, 0, Math.PI * 2);
      ctx.fill();

      // Organic wavy energy crest riding along the volumetric band
      ctx.beginPath();
      const segments = 128;
      for (let s = 0; s <= segments; s++) {
        const theta = (s / segments) * Math.PI * 2;
        const ripple =
          Math.sin(theta * w.wobbleFreq + timeSec * 1.25 * w.spinDir + i) *
            w.wobbleAmp *
            (0.35 + progress * 1.15) +
          Math.cos(theta * (w.wobbleFreq + 3) - timeSec * 0.85 * w.spinDir) *
            (w.wobbleAmp * 0.42);
        const r = radius + ripple;
        const px = origin.x + Math.cos(theta) * r;
        const py = origin.y + Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Soft neon core band
      ctx.strokeStyle = `rgba(${w.colors.mid}, ${(alpha * 0.55).toFixed(3)})`;
      ctx.lineWidth = 5.5;
      ctx.stroke();

      // Crisp bright refractive filament
      ctx.strokeStyle = `rgba(${w.colors.core}, ${(alpha * 0.88).toFixed(3)})`;
      ctx.lineWidth = 1.65;
      ctx.stroke();
    }

    // 2. Curved luminous orbital shock-arcs sweeping along the waves
    ctx.lineCap = 'round';
    for (let i = 0; i < arcs.length; i++) {
      const a = arcs[i];
      const progress = (a.phase + timeSec * 0.125) % 1;
      const radius = origin.startR + Math.pow(progress, 0.84) * maxRadius * 0.92;
      const fadeIn = Math.min(1, progress * 6.0);
      const fadeOut = Math.pow(1 - progress, 1.38);
      const alpha = fadeIn * fadeOut * 0.82 * scrollFade;
      if (alpha <= 0.01) continue;

      const startAngle = a.angle + timeSec * a.rotSpeed;
      const endAngle = startAngle + a.span;

      ctx.beginPath();
      ctx.arc(origin.x, origin.y, radius, startAngle, endAngle);
      ctx.strokeStyle = `rgba(${a.colors.outer}, ${(alpha * 0.36).toFixed(3)})`;
      ctx.lineWidth = a.width * 5.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(origin.x, origin.y, radius, startAngle, endAngle);
      ctx.strokeStyle = `rgba(${a.colors.core}, ${(alpha * 0.88).toFixed(3)})`;
      ctx.lineWidth = a.width * 1.05;
      ctx.stroke();
    }

    // 3. Drifting Zero Point energy sparks carried outward along the waves
    for (const sp of sparks) {
      const p = (sp.dist + timeSec * sp.speed) % 1;
      const r = origin.startR * 0.8 + p * maxRadius * 0.9;
      const swirlAngle = sp.angle + p * 0.42 + smoothX * 0.14;
      const x = origin.x + Math.cos(swirlAngle) * r;
      const y = origin.y + Math.sin(swirlAngle) * r;
      const alpha = Math.sin(p * Math.PI) * 0.92 * scrollFade;
      if (alpha <= 0.01) continue;

      ctx.fillStyle = `rgba(${sp.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const start = performance.now();
  const tick = (now) => {
    window.requestAnimationFrame(tick);
    drawFrame((now - start) * 0.001);
  };
  window.requestAnimationFrame(tick);
}
