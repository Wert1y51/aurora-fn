/**
 * Season X Living Sky — minimalist deep-space canvas featuring:
 * 1. Season X rift nebula backdrop (deep indigo, rift violet, icy cyan)
 * 2. 125 drifting twinkling stars with smooth scroll parallax
 * 3. Iconic crystalline Season X sky rifts pulsing gently in the sky
 * 4. Animated suspended Season X Meteor with glowing magma/rift veins,
 *    plasma smoke tail, zero-gravity floating debris shards, and embers
 * 5. Graceful diagonal shooting meteors
 * Zero mouse-move listeners — rock-steady and hypnotic.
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

  // 2. Two Season X Sky Rifts (Разломы) with crystalline side branches & sparkles
  const rifts = [
    {
      nx: 0.14,
      ny: 0.21,
      scale: 1.0,
      rot: -0.28,
      phase: 0.2,
      parallax: 0.14,
      spine: [
        [-28, -34],
        [-12, -16],
        [-19, -2],
        [4, 12],
        [-3, 28],
        [18, 42],
        [10, 56],
      ],
      branches: [
        [
          [-12, -16],
          [8, -26],
          [18, -22],
        ],
        [
          [4, 12],
          [26, 4],
          [36, 14],
        ],
        [
          [-3, 28],
          [-22, 34],
        ],
      ],
    },
    {
      nx: 0.87,
      ny: 0.76,
      scale: 0.82,
      rot: 0.42,
      phase: 2.6,
      parallax: 0.1,
      spine: [
        [-22, -28],
        [-6, -10],
        [-15, 4],
        [6, 16],
        [-2, 32],
        [14, 44],
      ],
      branches: [
        [
          [-6, -10],
          [14, -18],
        ],
        [
          [6, 16],
          [24, 12],
          [32, 22],
        ],
      ],
    },
  ];

  // 3. Suspended Season X Meteor geometry + zero-gravity debris shards + embers
  const meteorPolygon = [
    [-34, -10],
    [-22, -30],
    [4, -34],
    [28, -20],
    [35, 4],
    [22, 27],
    [-6, 33],
    [-29, 20],
  ];

  const magmaCracks = [
    [
      [-24, -14],
      [-6, -4],
      [14, -12],
      [27, -4],
    ],
    [
      [-6, -4],
      [-10, 14],
      [6, 26],
    ],
    [
      [14, -12],
      [18, 8],
      [25, 18],
    ],
  ];

  const riftCracks = [
    [
      [-18, 12],
      [-4, 4],
      [10, 12],
    ],
    [
      [-4, -24],
      [4, -12],
    ],
  ];

  const debrisShards = [
    { ox: 46, oy: -38, size: 7.5, bobAmp: 4.5, speed: 0.85, phase: 0.3, rot: 0.4 },
    { ox: 64, oy: -54, size: 5.0, bobAmp: 5.5, speed: 1.05, phase: 1.4, rot: 1.1 },
    { ox: 34, oy: -58, size: 4.2, bobAmp: 3.8, speed: 0.92, phase: 2.2, rot: -0.6 },
    { ox: 78, oy: -26, size: 4.8, bobAmp: 5.0, speed: 0.78, phase: 3.1, rot: 0.9 },
    { ox: -44, oy: 24, size: 5.5, bobAmp: 4.0, speed: 0.88, phase: 4.0, rot: -1.2 },
    { ox: -22, oy: 44, size: 3.6, bobAmp: 4.2, speed: 1.12, phase: 0.9, rot: 0.3 },
    { ox: 52, oy: 20, size: 3.8, bobAmp: 3.5, speed: 0.96, phase: 2.7, rot: 1.5 },
    { ox: 88, oy: -66, size: 3.2, bobAmp: 6.0, speed: 0.7, phase: 5.1, rot: -0.4 },
    { ox: -48, oy: -18, size: 3.4, bobAmp: 3.6, speed: 1.02, phase: 1.9, rot: 0.7 },
    { ox: 18, oy: 48, size: 3.0, bobAmp: 4.4, speed: 0.82, phase: 3.8, rot: -0.9 },
  ];

  const embers = Array.from({ length: 26 }, () => ({
    prog: Math.random(),
    speed: 0.14 + Math.random() * 0.18,
    spread: (Math.random() - 0.5) * 38,
    size: 0.9 + Math.random() * 1.7,
    isRift: Math.random() > 0.65,
  }));

  // 4. Shooting meteors & occasional distant Season X rocket contrails
  const meteors = [];
  let nextMeteorAt = 1.4 + Math.random() * 2.0;

  const rockets = [];
  let nextRocketAt = 4.2 + Math.random() * 3.0;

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

  const strokePolyline = (pts) => {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
      else ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
  };

  const drawSkyRift = (rift, t, scrollY) => {
    const x = width * rift.nx;
    const y = height * rift.ny - scrollY * rift.parallax;
    if (y < -120 || y > height + 120) return;

    const pulse = 0.38 + 0.2 * Math.sin(t * 1.2 + rift.phase);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rift.rot);
    ctx.scale(rift.scale, rift.scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Soft cyan atmospheric halo around rift
    const glow = ctx.createRadialGradient(0, 10, 4, 0, 10, 72);
    glow.addColorStop(0, `rgba(92, 230, 255, ${(pulse * 0.32).toFixed(3)})`);
    glow.addColorStop(0.55, `rgba(145, 110, 255, ${(pulse * 0.14).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 10, 72, 0, Math.PI * 2);
    ctx.fill();

    // Outer cyan bloom on spine & branches
    ctx.strokeStyle = `rgba(92, 230, 255, ${(pulse * 0.65).toFixed(3)})`;
    ctx.lineWidth = 4.2;
    strokePolyline(rift.spine);
    ctx.lineWidth = 2.6;
    for (const br of rift.branches) strokePolyline(br);

    // Crisp icy-white rift fracture core
    ctx.strokeStyle = `rgba(235, 252, 255, ${(pulse * 1.35).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    strokePolyline(rift.spine);
    ctx.lineWidth = 0.85;
    for (const br of rift.branches) strokePolyline(br);

    // Tiny rift ice sparkles drifting softly out
    for (let s = 0; s < 4; s++) {
      const sp = (t * 0.22 + s * 0.25 + rift.phase) % 1;
      const sx = Math.sin(s * 2.1 + rift.phase) * 26 * (0.4 + sp);
      const sy = 10 + Math.cos(s * 1.7 + rift.phase) * 32 * (0.4 + sp);
      const sa = Math.sin(sp * Math.PI) * pulse * 1.2;
      ctx.fillStyle = `rgba(185, 246, 255, ${sa.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const drawSuspendedMeteor = (t, scrollY) => {
    const isNarrow = width < 760;
    const baseX = width * (isNarrow ? 0.84 : 0.82);
    const baseY = height * (isNarrow ? 0.16 : 0.23) - scrollY * 0.22;
    if (baseY < -240 || baseY > height + 200) return;

    const mScale = isNarrow ? 0.62 : Math.min(1.06, Math.max(0.78, width / 1280));
    const bobY = Math.sin(t * 0.72) * 6.0;
    const mx = baseX;
    const my = baseY + bobY;

    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(mScale, mScale);

    // A. Atmospheric plasma + ionized violet/ember tail streaming up-right
    const tailAngle = -0.74;
    ctx.save();
    ctx.rotate(tailAngle);

    const tailGrad = ctx.createLinearGradient(0, 0, 230, 0);
    tailGrad.addColorStop(0, 'rgba(255, 136, 56, 0.34)');
    tailGrad.addColorStop(0.28, 'rgba(167, 123, 255, 0.18)');
    tailGrad.addColorStop(0.65, 'rgba(92, 230, 255, 0.06)');
    tailGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.quadraticCurveTo(95, -18, 235, -3);
    ctx.lineTo(235, 3);
    ctx.quadraticCurveTo(95, 20, -12, 26);
    ctx.closePath();
    ctx.fill();

    // Inner bright ionized filament along the tail
    const coreTailGrad = ctx.createLinearGradient(0, 0, 145, 0);
    coreTailGrad.addColorStop(0, 'rgba(255, 198, 118, 0.42)');
    coreTailGrad.addColorStop(0.45, 'rgba(255, 120, 58, 0.14)');
    coreTailGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreTailGrad;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(145, -1);
    ctx.lineTo(145, 1);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // B. Soft ambient glow behind meteor rock
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 74);
    aura.addColorStop(0, 'rgba(255, 130, 58, 0.24)');
    aura.addColorStop(0.5, 'rgba(130, 92, 225, 0.11)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    // C. Drifting ember sparks along the tail
    const dirX = Math.cos(tailAngle);
    const dirY = Math.sin(tailAngle);
    const perpX = -dirY;
    const perpY = dirX;

    for (const em of embers) {
      const p = (em.prog + t * em.speed) % 1;
      const dist = 18 + p * 185;
      const sway = em.spread * (0.4 + p * 0.9) + Math.sin(t * 1.4 + p * 6) * 4;
      const ex = dirX * dist + perpX * sway;
      const ey = dirY * dist + perpY * sway;
      const ea = Math.sin(p * Math.PI) * 0.72;
      if (ea <= 0.02) continue;

      ctx.fillStyle = em.isRift
        ? `rgba(110, 232, 255, ${ea.toFixed(3)})`
        : `rgba(255, 166, 78, ${ea.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ex, ey, em.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // D. Faceted basalt/obsidian meteor rock body
    const bodyGrad = ctx.createLinearGradient(-32, 24, 30, -28);
    bodyGrad.addColorStop(0, '#0f1628');
    bodyGrad.addColorStop(0.55, '#191b2a');
    bodyGrad.addColorStop(1, '#31232b');

    ctx.beginPath();
    for (let i = 0; i < meteorPolygon.length; i++) {
      const [vx, vy] = meteorPolygon[i];
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // Subtle directional rim highlight facing the Zero Point & hot atmospheric edge
    ctx.strokeStyle = 'rgba(130, 224, 255, 0.34)';
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // E. Glowing molten magma fissures + icy rift crystal veins inside the meteor
    const magmaPulse = 0.68 + 0.32 * Math.sin(t * 2.1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = `rgba(255, 118, 42, ${(0.55 * magmaPulse).toFixed(3)})`;
    ctx.lineWidth = 4.2;
    for (const crack of magmaCracks) strokePolyline(crack);

    ctx.strokeStyle = `rgba(255, 212, 112, ${(0.9 * magmaPulse).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    for (const crack of magmaCracks) strokePolyline(crack);

    const riftPulse = 0.65 + 0.35 * Math.cos(t * 1.7);
    ctx.strokeStyle = `rgba(92, 230, 255, ${(0.75 * riftPulse).toFixed(3)})`;
    ctx.lineWidth = 2.0;
    for (const rcrack of riftCracks) strokePolyline(rcrack);

    // E2. Subtle metallic capsule cocoon tucked inside the lower-left meteor fracture
    ctx.save();
    ctx.translate(-9, 10);
    ctx.rotate(-0.48);
    ctx.fillStyle = '#202b3d';
    ctx.strokeStyle = `rgba(155, 195, 235, ${(0.45 + 0.2 * riftPulse).toFixed(3)})`;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7.5, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = `rgba(92, 230, 255, ${(0.55 + 0.35 * riftPulse).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(4, 0);
    ctx.stroke();
    ctx.restore();

    // F. 10 Zero-Gravity floating debris shards frozen around the meteor
    for (const sh of debrisShards) {
      const sy = sh.oy + Math.sin(t * sh.speed + sh.phase) * sh.bobAmp;
      const sx = sh.ox + Math.cos(t * sh.speed * 0.6 + sh.phase) * 1.8;
      const s = sh.size;

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sh.rot + Math.sin(t * 0.35 + sh.phase) * 0.14);

      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.35);
      ctx.lineTo(s * 0.3, -s * 0.9);
      ctx.lineTo(s, s * 0.25);
      ctx.lineTo(-s * 0.2, s * 0.85);
      ctx.closePath();

      ctx.fillStyle = '#181c2b';
      ctx.fill();
      ctx.strokeStyle = 'rgba(130, 224, 255, 0.32)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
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

    // 2b. Distant Season X Rift Beacon horizon beams (ultra-subtle vertical pillars)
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

    // 3. Season X Sky Rifts
    for (const rift of rifts) {
      drawSkyRift(rift, t, scrollY);
    }

    // 4. Suspended Season X Meteor + Debris + Embers
    drawSuspendedMeteor(t, scrollY);

    // 5. Graceful shooting meteors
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

    // 6. Occasional distant Season X Rocket contrail arcing into the sky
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
