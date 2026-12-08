/**
 * GPU-Accelerated Zero Point Shockwave Shader (WebGL1 + Canvas 2D Fallback)
 * Reproduces the dense, glossy concentric violet-pink and electric-cyan/blue
 * refraction rings, overlapping lensing arcs, shimmering outer mist, and glowing
 * micro-orbs radiating continuously from the Hero Zero Point across pure black.
 */

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 u_res;
uniform vec2 u_origin;
uniform float u_orbR;
uniform float u_time;
uniform float u_scrollFade;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  float safeR = max(1.0, u_orbR);
  vec2 p = (gl_FragCoord.xy - u_origin) / safeR;
  float r = length(p);
  float a = atan(p.y, p.x);

  // Subtle organic ripple warp so rings feel alive & refracted
  float angularWarp =
    0.045 * sin(a * 2.0 - u_time * 0.42) +
    0.025 * cos(a * 3.0 + u_time * 0.31) +
    0.015 * sin(a * 5.0 - r * 3.2 + u_time * 0.55);

  // Dense concentric shockwave phase expanding continuously outward
  float rw = pow(max(0.001, r), 0.78) * 10.5 - u_time * 0.85 + angularWarp;

  // 1. Alternating glossy Pink-White-Lavender & Electric Cyan-Blue rings
  float sPink = sin(rw * 6.2831853);
  float pinkBand = smoothstep(0.12, 0.90, sPink);
  float whiteHot = pow(max(0.0, sPink), 8.0);

  float sCyan = sin((rw + 0.48) * 6.2831853 + 0.28 * sin(a * 4.0 - u_time * 0.48));
  float cyanBand = smoothstep(0.08, 0.88, sCyan);
  float deepBlue = smoothstep(-0.25, 0.75, sCyan);

  // Crisp dark valleys between dense rings
  float groove = mix(0.28, 1.0, max(pinkBand, cyanBand * 0.88));

  vec3 col = vec3(0.0);
  col += vec3(0.74, 0.42, 1.0) * pinkBand * 0.92;
  col += vec3(1.0, 0.91, 1.0) * whiteHot * 1.15;
  col += vec3(0.06, 0.74, 0.98) * cyanBand * 0.82;
  col += vec3(0.07, 0.34, 0.92) * deepBlue * 0.55;
  col *= groove;

  // 2. Overlapping eccentric curved lensing arcs sweeping across outer rings
  vec2 p2 = p + 0.08 * vec2(cos(u_time * 0.32), sin(u_time * 0.27));
  float r2 = length(p2);
  float rw2 = pow(max(0.001, r2), 0.82) * 7.8 - u_time * 0.65 +
    0.16 * sin(a * 3.0 + r * 2.2 - u_time * 0.45);
  float arcMask = smoothstep(0.15, 0.95, 0.5 + 0.5 * sin(a * 2.0 + r * 1.9 - u_time * 0.38));
  float arcCrest = pow(max(0.0, sin(rw2 * 6.2831853)), 5.0) * arcMask;
  vec3 arcCol = mix(
    vec3(0.76, 0.48, 1.0),
    vec3(0.22, 0.82, 1.0),
    0.5 + 0.5 * sin(a * 3.0 + u_time * 0.5)
  );
  col += arcCol * arcCrest * 0.75;

  // 3. Outer shimmering violet-blue energy mist with fine polar cosmic grain
  vec2 mistUv = vec2(r * 14.0 - u_time * 0.95, a * 18.0 + r * 3.0);
  float grainFine = valueNoise(mistUv * 2.4) * 0.6 + valueNoise(mistUv * 5.2 + 7.1) * 0.4;
  float mistEnvelope = smoothstep(0.75, 1.25, r) * exp(-max(0.0, r - 1.1) * 1.05);
  col += vec3(0.24, 0.30, 0.64) * mistEnvelope * (0.45 + 0.95 * grainFine) * 0.85;

  // 4. 10 soft glowing cyan & white micro-orbs drifting outward in the outer ring zone
  vec3 orbGlow = vec3(0.0);
  for (int i = 0; i < 10; i++) {
    float fi = float(i);
    float speed = 0.055 + 0.025 * fract(fi * 0.37);
    float prog = fract(fi * 0.17 + u_time * speed);
    float orbR = 0.95 + prog * 1.25;
    float orbA = fi * 2.39996 + u_time * (0.08 + 0.03 * mod(fi, 3.0)) * (mod(fi, 2.0) < 0.5 ? 1.0 : -1.0);
    vec2 orbPos = vec2(cos(orbA), sin(orbA)) * orbR;
    float d = length(p - orbPos);
    float size = 0.012 + 0.008 * fract(fi * 0.61);
    float life = sin(prog * 3.14159265);
    float core = exp(- (d * d) / (size * size));
    float halo = exp(- (d * d) / (size * size * 10.0)) * 0.45;
    vec3 dotColor = mod(fi, 3.0) < 1.0
      ? vec3(0.86, 0.97, 1.0)
      : vec3(0.32, 0.86, 1.0);
    orbGlow += dotColor * (core + halo) * life * 0.95;
  }
  col += orbGlow;

  // 5. Seamless radial envelope: picks up smoothly inside zeropoint-hero.jpg's outer rings
  float innerFade = smoothstep(0.46, 0.72, r);
  float outerFade = exp(-max(0.0, r - 0.72) * 0.78);
  vec3 finalCol = col * innerFade * outerFade * u_scrollFade;

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

export function initZeroPointWaves() {
  const canvas = document.getElementById('zp-waves');
  if (!canvas) return;

  const heroOrb = document.getElementById('zp-hero-img');

  let width = 0;
  let height = 0;
  let dpr = 1;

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

  const updateHeroOrbTransform = (timeSec) => {
    smoothX += (mouseX - smoothX) * 0.06;
    smoothY += (mouseY - smoothY) * 0.06;

    const scrollY = window.scrollY;
    const heroRatio = Math.min(1, Math.max(0, scrollY / Math.max(1, height)));

    if (heroOrb) {
      const tx = smoothX * 14;
      const ty = smoothY * 10 - heroRatio * 140;
      const breathe = 1 + Math.sin(timeSec * 1.55) * 0.018 + heroRatio * 0.14;
      heroOrb.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${breathe.toFixed(4)})`;
    }

    return scrollY;
  };

  const getOrbMetrics = () => {
    if (heroOrb) {
      const rect = heroOrb.getBoundingClientRect();
      return {
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        r: Math.min(rect.width, rect.height) * 0.5,
      };
    }
    return { x: width * 0.5, y: height * 0.46, r: 340 };
  };

  // Try WebGL1 first for crisp high-FPS volumetric shockwave bands
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });

  if (gl) {
    const prog = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (prog) {
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );

      const posLoc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(prog, 'u_res');
      const uOrigin = gl.getUniformLocation(prog, 'u_origin');
      const uOrbR = gl.getUniformLocation(prog, 'u_orbR');
      const uTime = gl.getUniformLocation(prog, 'u_time');
      const uScrollFade = gl.getUniformLocation(prog, 'u_scrollFade');

      const resizeGl = () => {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resizeGl();
      window.addEventListener('resize', resizeGl, { passive: true });

      const start = performance.now();
      const renderGl = (now) => {
        window.requestAnimationFrame(renderGl);
        const timeSec = (now - start) * 0.001;
        const scrollY = updateHeroOrbTransform(timeSec);
        const orb = getOrbMetrics();
        const scrollFade = Math.max(0.26, 1 - Math.max(0, scrollY - 220) / 1450);

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uOrigin, orb.x * dpr, (height - orb.y) * dpr);
        gl.uniform1f(uOrbR, orb.r * dpr);
        gl.uniform1f(uTime, timeSec);
        gl.uniform1f(uScrollFade, scrollFade);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      window.requestAnimationFrame(renderGl);
      return;
    }
  }

  // Graceful Canvas 2D fallback (dense alternating violet & cyan concentric rings)
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize2d = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize2d();
  window.addEventListener('resize', resize2d, { passive: true });

  const RINGS = 14;
  const start = performance.now();
  const render2d = (now) => {
    window.requestAnimationFrame(render2d);
    const timeSec = (now - start) * 0.001;
    const scrollY = updateHeroOrbTransform(timeSec);
    const orb = getOrbMetrics();
    const scrollFade = Math.max(0.26, 1 - Math.max(0, scrollY - 220) / 1450);
    const maxRadius = Math.hypot(width, height) * 0.84;

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (let i = 0; i < RINGS; i++) {
      const p = (i / RINGS + timeSec * 0.1) % 1;
      const r = orb.r * 0.5 + Math.pow(p, 0.82) * maxRadius;
      const alpha = Math.min(1, p * 6) * Math.pow(1 - p, 1.35) * 0.72 * scrollFade;
      if (alpha <= 0.01) continue;

      const isPink = i % 2 === 0;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = isPink
        ? `rgba(214, 146, 255, ${(alpha * 0.75).toFixed(3)})`
        : `rgba(48, 198, 255, ${(alpha * 0.7).toFixed(3)})`;
      ctx.lineWidth = isPink ? 7 : 5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(orb.x, orb.y, r, 0, Math.PI * 2);
      ctx.strokeStyle = isPink
        ? `rgba(255, 232, 255, ${(alpha * 0.9).toFixed(3)})`
        : `rgba(180, 245, 255, ${(alpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.restore();
  };
  window.requestAnimationFrame(render2d);
}
