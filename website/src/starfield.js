/**
 * Zero Point Rift-Ribbon & Crystal Shard Sky —
 * Recreates the silky, luminous cyan -> violet -> magenta flowing ribbons
 * and tiny faceted floating crystal shards over deep midnight black (#03050c).
 * Zero mouse-move listeners — calm, fluid, and harmonious with the Zero Point.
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

  // 1. 95 pinpoint background stars in white, cyan, and soft pink-lavender
  const STAR_COUNT = 95;
  const pickStarColor = (r) => {
    if (r < 0.65) return '255, 255, 255';
    if (r < 0.85) return '94, 231, 255';
    return '244, 150, 255';
  };

  const stars = Array.from({ length: STAR_COUNT }, () => {
    const tier = Math.random();
    return {
      x: Math.random(),
      y: Math.random(),
      depth: 0.25 + tier * 0.75,
      size: 0.55 + tier * 1.0,
      vy: -(2.5 + tier * 8),
      vx: (Math.random() - 0.5) * 1.4,
      baseAlpha: 0.14 + Math.random() * 0.46,
      twinkleSpeed: 0.7 + Math.random() * 1.8,
      twinklePhase: Math.random() * Math.PI * 2,
      color: pickStarColor(Math.random()),
    };
  });

  // 2. Four silky flowing cyan -> violet -> magenta energy ribbons framing the viewport
  const ribbons = [
    {
      yBase: 0.16,
      xStart: -0.08,
      xEnd: 0.68,
      curveAmp: 0.085,
      freq: 1.35,
      speed: 0.34,
      phase: 0.4,
      parallax: 0.12,
      flipColors: false,
      thickness: 1.0,
    },
    {
      yBase: 0.82,
      xStart: 0.28,
      xEnd: 1.08,
      curveAmp: 0.095,
      freq: 1.2,
      speed: 0.28,
      phase: 2.1,
      parallax: 0.16,
      flipColors: true,
      thickness: 1.1,
    },
    {
      yBase: 0.46,
      xStart: -0.06,
      xEnd: 0.34,
      curveAmp: 0.07,
      freq: 1.6,
      speed: 0.31,
      phase: 4.0,
      parallax: 0.09,
      flipColors: true,
      thickness: 0.82,
    },
    {
      yBase: 0.42,
      xStart: 0.68,
      xEnd: 1.08,
      curveAmp: 0.075,
      freq: 1.5,
      speed: 0.29,
      phase: 1.1,
      parallax: 0.1,
      flipColors: false,
      thickness: 0.85,
    },
  ];

  // 3. 36 tiny faceted floating crystal shards drifting gently through the ribbons
  const SHARD_COLORS = ['135, 240, 255', '210, 155, 255', '255, 215, 252'];
  const shards = Array.from({ length: 36 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    vx: 4 + Math.random() * 10,
    vy: -(2 + Math.random() * 6),
    size: 2.2 + Math.random() * 3.3,
    skew: 0.35 + Math.random() * 0.45,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.42,
    depth: 0.35 + Math.random() * 0.65,
    alpha: 0.32 + Math.random() * 0.48,
    color: SHARD_COLORS[i % SHARD_COLORS.length],
  }));

  const buildRibbonPoints = (rb, t, scrollY, offsetFrac = 0) => {
    const steps = 36;
    const pts = [];
    const scrollOffset = ((scrollY * rb.parallax) % Math.max(1, height));
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = width * (rb.xStart + (rb.xEnd - rb.xStart) * u);
      const wave =
        Math.sin(u * Math.PI * rb.freq * 2 + t * rb.speed + rb.phase + offsetFrac * 2.2) *
          height *
          rb.curveAmp +
        Math.cos(u * Math.PI * 1.4 - t * rb.speed * 0.7 + rb.phase) *
          height *
          (rb.curveAmp * 0.45);
      const y = height * rb.yBase + wave - scrollOffset * 0.25 + offsetFrac * 18;
      pts.push([x, y]);
    }
    return pts;
  };

  const traceSmoothCurve = (pts) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
  };

  const makeRibbonGradient = (pts, alphaScale, flip) => {
    const first = pts[0];
    const last = pts[pts.length - 1];
    const grad = ctx.createLinearGradient(first[0], first[1], last[0], last[1]);
    const stops = flip
      ? [
          [0.0, `rgba(244, 102, 230, 0)`],
          [0.18, `rgba(244, 102, 230, ${(0.9 * alphaScale).toFixed(3)})`],
          [0.48, `rgba(182, 109, 255, ${(alphaScale).toFixed(3)})`],
          [0.8, `rgba(94, 231, 255, ${(0.92 * alphaScale).toFixed(3)})`],
          [1.0, `rgba(94, 231, 255, 0)`],
        ]
      : [
          [0.0, `rgba(94, 231, 255, 0)`],
          [0.2, `rgba(94, 231, 255, ${(0.92 * alphaScale).toFixed(3)})`],
          [0.52, `rgba(182, 109, 255, ${(alphaScale).toFixed(3)})`],
          [0.82, `rgba(244, 102, 230, ${(0.9 * alphaScale).toFixed(3)})`],
          [1.0, `rgba(244, 102, 230, 0)`],
        ];
    for (const [stop, color] of stops) grad.addColorStop(stop, color);
    return grad;
  };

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

    // 1. Subtle Cyan & Magenta ambient cosmic mist
    const c1x = width * (0.22 + Math.sin(t * 0.04) * 0.06);
    const c1y = height * (0.28 + Math.cos(t * 0.035) * 0.05);
    const g1 = ctx.createRadialGradient(c1x, c1y, 0, c1x, c1y, Math.max(width, height) * 0.55);
    g1.addColorStop(0, 'rgba(46, 175, 255, 0.065)');
    g1.addColorStop(0.6, 'rgba(46, 175, 255, 0.018)');
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const c2x = width * (0.78 + Math.cos(t * 0.036) * 0.06);
    const c2y = height * (0.68 + Math.sin(t * 0.032) * 0.05);
    const g2 = ctx.createRadialGradient(c2x, c2y, 0, c2x, c2y, Math.max(width, height) * 0.54);
    g2.addColorStop(0, 'rgba(215, 76, 235, 0.06)');
    g2.addColorStop(0.6, 'rgba(130, 82, 235, 0.02)');
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    // 2. Crisp twinkling background stars with scroll parallax
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.x = (s.x + (s.vx * dt) / safeW + 1) % 1;
      s.y = (s.y + (s.vy * dt) / safeH + 1) % 1;

      const px = s.x * safeW;
      const rawY = s.y * safeH - scrollY * s.depth * 0.08;
      const py = ((rawY % safeH) + safeH) % safeH;
      const twinkle = 0.52 + 0.48 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
      const alpha = Math.min(0.78, Math.max(0.14, s.baseAlpha * twinkle));

      ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Flowing silk Cyan -> Violet -> Magenta Energy Ribbons
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.lineCap = 'round';

    for (const rb of ribbons) {
      const pts = buildRibbonPoints(rb, t, scrollY, 0);
      const compPts = buildRibbonPoints(rb, t, scrollY, 0.85);

      // Pass A: Wide luminous silk aura
      traceSmoothCurve(pts);
      ctx.strokeStyle = makeRibbonGradient(pts, 0.08, rb.flipColors);
      ctx.lineWidth = 22 * rb.thickness;
      ctx.stroke();

      // Pass B: Rich satin plasma band
      traceSmoothCurve(pts);
      ctx.strokeStyle = makeRibbonGradient(pts, 0.28, rb.flipColors);
      ctx.lineWidth = 5.4 * rb.thickness;
      ctx.stroke();

      // Pass C: Crisp bright core filament
      traceSmoothCurve(pts);
      ctx.strokeStyle = makeRibbonGradient(pts, 0.56, rb.flipColors);
      ctx.lineWidth = 1.25 * rb.thickness;
      ctx.stroke();

      // Pass D: Fine offset harmonic companion thread
      traceSmoothCurve(compPts);
      ctx.strokeStyle = makeRibbonGradient(compPts, 0.22, !rb.flipColors);
      ctx.lineWidth = 1.1 * rb.thickness;
      ctx.stroke();
    }

    // 4. Tiny faceted floating crystal shards
    for (const sh of shards) {
      sh.x = (sh.x + (sh.vx * dt) / safeW + 1) % 1;
      sh.y = (sh.y + (sh.vy * dt) / safeH + 1) % 1;
      sh.angle += sh.spin * dt;

      const px = sh.x * safeW;
      const rawY = sh.y * safeH - scrollY * sh.depth * 0.14;
      const py = ((rawY % safeH) + safeH) % safeH;
      const s = sh.size;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(sh.angle);

      ctx.beginPath();
      ctx.moveTo(0, -s * 1.35);
      ctx.lineTo(s * sh.skew, 0);
      ctx.lineTo(0, s * 1.1);
      ctx.lineTo(-s * (sh.skew * 0.78), -s * 0.15);
      ctx.closePath();

      ctx.fillStyle = `rgba(${sh.color}, ${(sh.alpha * 0.55).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 255, 255, ${(sh.alpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 0.65;
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  };

  window.requestAnimationFrame(drawFrame);
}
