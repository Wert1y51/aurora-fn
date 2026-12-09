/**
 * Season X Living Sky — minimalist deep-space ambient canvas featuring:
 * 1. Season X rift nebula backdrop (deep indigo, rift violet, icy cyan)
 * 2. 125 drifting twinkling stars with smooth scroll parallax
 * 3. Subtle distant vertical Rift Beacon horizon beams
 * 4. Graceful burning & cyan shooting meteors + occasional rocket contrails
 * Zero mouse-move listeners — rock-steady and hypnotic alongside the official PNG assets.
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

  // 1. 125 drifting & twinkling stars across 3 depth tiers
  const STAR_COUNT = 125;
  const pickStarColor = (r) => {
    if (r < 0.72) return '255, 255, 255';
    if (r < 0.89) return '92, 230, 255';
    return '186, 148, 255';
  };

  const stars = Array.from({ length: STAR_COUNT }, () => {
    const tier = Math.random();
    const depth = 0.25 + tier * 0.75;
    return {
      x: Math.random(),
      y: Math.random(),
      depth,
      size: 0.6 + tier * 1.2,
      vy: -(3 + tier * 10),
      vx: (Math.random() - 0.5) * (1.1 + tier * 2.0),
      baseAlpha: 0.16 + Math.random() * 0.5,
      twinkleSpeed: 0.7 + Math.random() * 1.9,
      twinklePhase: Math.random() * Math.PI * 2,
      color: pickStarColor(Math.random()),
    };
  });

  // 2. Shooting meteors & occasional distant Season X rocket contrails
  const meteors = [];
  let nextMeteorAt = 1.4 + Math.random() * 2.0;

  const rockets = [];
  let nextRocketAt = 4.2 + Math.random() * 3.0;

  const spawnShootingMeteor = (nowSec) => {
    const startX = width * (0.18 + Math.random() * 0.68);
    const startY = height * (0.04 + Math.random() * 0.34);
    const goRight = Math.random() > 0.55;
    const angle = goRight ? 0.44 + Math.random() * 0.18 : Math.PI - (0.44 + Math.random() * 0.18);
    const speed = 560 + Math.random() * 260;

    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 100 + Math.random() * 75,
      duration: 0.85 + Math.random() * 0.45,
      bornAt: nowSec,
      warm: Math.random() > 0.5,
    });
  };

  const spawnRocketTrail = (nowSec) => {
    const startX = width * (0.16 + Math.random() * 0.68);
    const startY = height * 0.96;
    const endX = startX + (Math.random() - 0.5) * width * 0.14;
    const endY = height * (0.14 + Math.random() * 0.22);
    rockets.push({
      startX,
      startY,
      ctrlX: (startX + endX) * 0.5 + (Math.random() - 0.5) * 90,
      ctrlY: (startY + endY) * 0.5 - 40,
      endX,
      endY,
      duration: 3.4 + Math.random() * 1.4,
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

    // 1. Season X Rift Nebula Backdrop (indigo, Season X violet, subtle cyan)
    const n1x = width * (0.24 + Math.sin(t * 0.04) * 0.07);
    const n1y = height * (0.3 + Math.cos(t * 0.035) * 0.06);
    const n1r = Math.max(width, height) * 0.58;
    const g1 = ctx.createRadialGradient(n1x, n1y, 0, n1x, n1y, n1r);
    g1.addColorStop(0, 'rgba(32, 62, 150, 0.088)');
    g1.addColorStop(0.55, 'rgba(32, 62, 150, 0.028)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const n2x = width * (0.76 + Math.cos(t * 0.038) * 0.07);
    const n2y = height * (0.64 + Math.sin(t * 0.032) * 0.06);
    const n2r = Math.max(width, height) * 0.55;
    const g2 = ctx.createRadialGradient(n2x, n2y, 0, n2x, n2y, n2r);
    g2.addColorStop(0, 'rgba(108, 52, 185, 0.082)');
    g2.addColorStop(0.55, 'rgba(108, 52, 185, 0.024)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    const n3x = width * 0.5;
    const n3y = height * 0.22 - scrollY * 0.05;
    const n3r = Math.max(width, height) * 0.42;
    const g3 = ctx.createRadialGradient(n3x, n3y, 0, n3x, n3y, n3r);
    g3.addColorStop(0, 'rgba(24, 130, 175, 0.055)');
    g3.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, width, height);

    // 2. Drifting twinkling stars with scroll parallax
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x = (s.x + (s.vx * dt) / safeW + 1) % 1;
      s.y = (s.y + (s.vy * dt) / safeH + 1) % 1;

      const px = s.x * safeW;
      const rawY = s.y * safeH - scrollY * s.depth * 0.09;
      const py = ((rawY % safeH) + safeH) % safeH;

      const twinkle = 0.52 + 0.48 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      const alpha = Math.min(0.82, Math.max(0.14, s.baseAlpha * twinkle));

      ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Distant Season X Rift Beacon horizon beams (ultra-subtle vertical pillars)
    const beaconPositions = [0.14, 0.87];
    for (let b = 0; b < beaconPositions.length; b++) {
      const bx = width * beaconPositions[b];
      const beamAlpha = 0.065 + 0.035 * Math.sin(t * 0.9 + b * 2.1);
      const beamH = height * 0.72;
      const beamGrad = ctx.createLinearGradient(bx, height, bx, height - beamH);
      beamGrad.addColorStop(0, `rgba(92, 230, 255, ${beamAlpha.toFixed(3)})`);
      beamGrad.addColorStop(0.55, `rgba(167, 123, 255, ${(beamAlpha * 0.5).toFixed(3)})`);
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, height);
      ctx.lineTo(bx, height - beamH);
      ctx.stroke();
    }

    // 4. Graceful shooting meteors
    if (t >= nextMeteorAt) {
      spawnShootingMeteor(t);
      nextMeteorAt = t + 3.0 + Math.random() * 2.5;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      const age = t - m.bornAt;
      if (age >= m.duration) {
        meteors.splice(i, 1);
        continue;
      }

      const life = age / m.duration;
      const alpha = Math.sin(life * Math.PI) * 0.65;
      const headX = m.x + m.vx * age;
      const headY = m.y + m.vy * age;
      const speedLen = Math.hypot(m.vx, m.vy) || 1;
      const tailX = headX - (m.vx / speedLen) * m.length;
      const tailY = headY - (m.vy / speedLen) * m.length;

      const grad = ctx.createLinearGradient(headX, headY, tailX, tailY);
      if (m.warm) {
        grad.addColorStop(0, `rgba(255, 240, 215, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.32, `rgba(255, 155, 84, ${(alpha * 0.55).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 155, 84, 0)');
      } else {
        grad.addColorStop(0, `rgba(240, 252, 255, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(92, 230, 255, ${(alpha * 0.52).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(92, 230, 255, 0)');
      }

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.35;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(headX, headY);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(headX, headY, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Occasional distant Season X Rocket contrail arcing into the sky
    if (t >= nextRocketAt) {
      spawnRocketTrail(t);
      nextRocketAt = t + 7.0 + Math.random() * 4.0;
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      const age = t - rk.bornAt;
      if (age >= rk.duration) {
        rockets.splice(i, 1);
        continue;
      }

      const p = age / rk.duration;
      const alpha = Math.sin(p * Math.PI) * 0.48;
      const ptAt = (u) => {
        const inv = 1 - u;
        return {
          x: inv * inv * rk.startX + 2 * inv * u * rk.ctrlX + u * u * rk.endX,
          y: inv * inv * rk.startY + 2 * inv * u * rk.ctrlY + u * u * rk.endY,
        };
      };

      const head = ptAt(p);
      const tailP = Math.max(0, p - 0.18);
      const tail = ptAt(tailP);

      const rkGrad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
      rkGrad.addColorStop(0, `rgba(235, 252, 255, ${alpha.toFixed(3)})`);
      rkGrad.addColorStop(0.5, `rgba(92, 230, 255, ${(alpha * 0.45).toFixed(3)})`);
      rkGrad.addColorStop(1, 'rgba(92, 230, 255, 0)');

      ctx.strokeStyle = rkGrad;
      ctx.lineWidth = 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const pt = ptAt(tailP + ((p - tailP) * s) / steps);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 1.2).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(head.x, head.y, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  window.requestAnimationFrame(drawFrame);
}
