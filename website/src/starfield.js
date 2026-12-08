/**
 * Serene Deep-Space Starfield — whisper-soft cosmic depth clouds, slowly drifting
 * twinkling stars with scroll parallax, and rare delicate shooting stars over pure black.
 * Completely independent of mouse movement.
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

  // 115 minimalist drifting & twinkling stars across 3 depth tiers
  const STAR_COUNT = 115;
  const pickStarColor = (r) => {
    if (r < 0.8) return '255, 255, 255';
    if (r < 0.92) return '175, 232, 255';
    return '216, 190, 255';
  };

  const stars = Array.from({ length: STAR_COUNT }, () => {
    const tier = Math.random();
    const depth = 0.25 + tier * 0.75;
    return {
      x: Math.random(),
      y: Math.random(),
      depth,
      size: 0.6 + tier * 1.2,
      vy: -(3 + tier * 11),
      vx: (Math.random() - 0.5) * (1.2 + tier * 2.2),
      baseAlpha: 0.16 + Math.random() * 0.48,
      twinkleSpeed: 0.7 + Math.random() * 1.9,
      twinklePhase: Math.random() * Math.PI * 2,
      color: pickStarColor(Math.random()),
    };
  });

  // Rare delicate shooting stars
  const meteors = [];
  let nextMeteorAt = 1.6 + Math.random() * 2.5;

  const spawnMeteor = (nowSec) => {
    const startX = width * (0.15 + Math.random() * 0.7);
    const startY = height * (0.04 + Math.random() * 0.36);
    const goRight = Math.random() > 0.45;
    const angle = goRight ? 0.42 + Math.random() * 0.22 : Math.PI - (0.42 + Math.random() * 0.22);
    const speed = 520 + Math.random() * 260;

    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 90 + Math.random() * 70,
      duration: 0.9 + Math.random() * 0.5,
      bornAt: nowSec,
    });
  };

  let lastTime = performance.now();

  const drawFrame = (nowMs) => {
    window.requestAnimationFrame(drawFrame);

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTime) * 0.001));
    lastTime = nowMs;
    const t = nowMs * 0.001;
    const scrollY = window.scrollY;

    ctx.clearRect(0, 0, width, height);

    // 1. Two whisper-soft drifting cosmic depth clouds
    const c1x = width * (0.28 + Math.sin(t * 0.045) * 0.08);
    const c1y = height * (0.34 + Math.cos(t * 0.038) * 0.07);
    const c1r = Math.max(width, height) * 0.56;
    const g1 = ctx.createRadialGradient(c1x, c1y, 0, c1x, c1y, c1r);
    g1.addColorStop(0, 'rgba(40, 80, 170, 0.062)');
    g1.addColorStop(0.55, 'rgba(40, 80, 170, 0.02)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const c2x = width * (0.74 + Math.cos(t * 0.04) * 0.08);
    const c2y = height * (0.68 + Math.sin(t * 0.034) * 0.07);
    const c2r = Math.max(width, height) * 0.52;
    const g2 = ctx.createRadialGradient(c2x, c2y, 0, c2x, c2y, c2r);
    g2.addColorStop(0, 'rgba(95, 52, 165, 0.052)');
    g2.addColorStop(0.55, 'rgba(95, 52, 165, 0.018)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    // 2. Drifting twinkling stars with smooth scroll depth parallax
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x = (s.x + (s.vx * dt) / safeW + 1) % 1;
      s.y = (s.y + (s.vy * dt) / safeH + 1) % 1;

      const px = s.x * safeW;
      const rawY = s.y * safeH - scrollY * s.depth * 0.08;
      const py = ((rawY % safeH) + safeH) % safeH;

      const twinkle = 0.55 + 0.45 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      const alpha = Math.min(0.78, Math.max(0.12, s.baseAlpha * twinkle));

      ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Rare delicate shooting stars
    if (t >= nextMeteorAt) {
      spawnMeteor(t);
      nextMeteorAt = t + 3.5 + Math.random() * 3.0;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      const age = t - m.bornAt;
      if (age >= m.duration) {
        meteors.splice(i, 1);
        continue;
      }

      const life = age / m.duration;
      const alpha = Math.sin(life * Math.PI) * 0.55;
      const headX = m.x + m.vx * age;
      const headY = m.y + m.vy * age;
      const speedLen = Math.hypot(m.vx, m.vy) || 1;
      const tailX = headX - (m.vx / speedLen) * m.length;
      const tailY = headY - (m.vy / speedLen) * m.length;

      const grad = ctx.createLinearGradient(headX, headY, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(185, 232, 255, ${(alpha * 0.45).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(185, 232, 255, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(headX, headY);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }
  };

  window.requestAnimationFrame(drawFrame);
}
