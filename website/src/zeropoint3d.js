import * as THREE from 'three';

function createCloudSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich Season X cobalt-sapphire reflections that look vivid on white
  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#0b1e54');
  grad.addColorStop(0.45, '#1d4ed8');
  grad.addColorStop(0.75, '#0284c7');
  grad.addColorStop(1, '#172554');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 52; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 32 + Math.random() * 76;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const alpha = 0.18 + Math.random() * 0.28;
    g.addColorStop(0, `rgba(240, 249, 255, ${alpha})`);
    g.addColorStop(0.55, `rgba(125, 211, 252, ${alpha * 0.55})`);
    g.addColorStop(1, 'rgba(30, 64, 175, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCurvedShardGeometry(centerDir, verticesOnSphere, innerR, outerR, shrink = 0.84) {
  const dirs = verticesOnSphere.map((v) => v.clone().lerp(centerDir, 1 - shrink).normalize());

  const upRef = Math.abs(centerDir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const tangentX = new THREE.Vector3().crossVectors(upRef, centerDir).normalize();
  const tangentY = new THREE.Vector3().crossVectors(centerDir, tangentX).normalize();

  dirs.sort((a, b) => {
    const da = a.clone().sub(centerDir);
    const db = b.clone().sub(centerDir);
    return Math.atan2(da.dot(tangentY), da.dot(tangentX)) - Math.atan2(db.dot(tangentY), db.dot(tangentX));
  });

  const n = dirs.length;
  const positions = [];
  const uvs = [];
  const groups = { outer: [], innerAndSides: [] };

  const pushTri = (bucket, a, b, c, uvA, uvB, uvC) => {
    const base = positions.length / 3;
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    uvs.push(uvA[0], uvA[1], uvB[0], uvB[1], uvC[0], uvC[1]);
    bucket.push(base, base + 1, base + 2);
  };

  const toUV = (dir) => [
    0.5 + Math.atan2(dir.z, dir.x) / (Math.PI * 2),
    0.5 - Math.asin(Math.max(-1, Math.min(1, dir.y))) / Math.PI,
  ];

  const outerCenter = centerDir.clone().multiplyScalar(outerR);
  const innerCenter = centerDir.clone().multiplyScalar(innerR);
  const uvCenter = toUV(centerDir);

  for (let i = 0; i < n; i++) {
    const d1 = dirs[i];
    const d2 = dirs[(i + 1) % n];

    const o1 = d1.clone().multiplyScalar(outerR);
    const o2 = d2.clone().multiplyScalar(outerR);
    const i1 = d1.clone().multiplyScalar(innerR);
    const i2 = d2.clone().multiplyScalar(innerR);

    const uv1 = toUV(d1);
    const uv2 = toUV(d2);

    pushTri(groups.outer, outerCenter, o1, o2, uvCenter, uv1, uv2);
    pushTri(groups.innerAndSides, innerCenter, i2, i1, uvCenter, uv2, uv1);
    pushTri(groups.innerAndSides, o1, i1, i2, uv1, uv1, uv2);
    pushTri(groups.innerAndSides, o1, i2, o2, uv1, uv2, uv2);
  }

  const indices = [...groups.outer, ...groups.innerAndSides];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.addGroup(0, groups.outer.length, 0);
  geo.addGroup(groups.outer.length, groups.innerAndSides.length, 1);
  geo.computeVertexNormals();
  return geo;
}

function buildZeroPointShards(shellMat, edgeMat) {
  const baseGeo = new THREE.IcosahedronGeometry(1, 1);
  const posAttr = baseGeo.attributes.position;

  const uniqueVerts = [];
  const vertKeyMap = new Map();
  const keyOf = (v) => `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;

  const getVertIndex = (v) => {
    const k = keyOf(v);
    if (vertKeyMap.has(k)) return vertKeyMap.get(k);
    const idx = uniqueVerts.length;
    uniqueVerts.push(v.clone().normalize());
    vertKeyMap.set(k, idx);
    return idx;
  };

  const adjCentroids = new Map();
  for (let i = 0; i < posAttr.count; i += 3) {
    const v0 = new THREE.Vector3().fromBufferAttribute(posAttr, i);
    const v1 = new THREE.Vector3().fromBufferAttribute(posAttr, i + 1);
    const v2 = new THREE.Vector3().fromBufferAttribute(posAttr, i + 2);
    const centroid = v0.clone().add(v1).add(v2).divideScalar(3).normalize();
    for (const idx of [getVertIndex(v0), getVertIndex(v1), getVertIndex(v2)]) {
      if (!adjCentroids.has(idx)) adjCentroids.set(idx, []);
      adjCentroids.get(idx).push(centroid);
    }
  }
  baseGeo.dispose();

  const shards = [];
  let seed = 1040;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  uniqueVerts.forEach((centerDir, idx) => {
    const ring = adjCentroids.get(idx);
    if (!ring || ring.length < 4) return;

    const rRoll = rand();
    if (rRoll < 0.13) return;

    const isDetached = rRoll > 0.83;
    const shrink = isDetached ? 0.68 + rand() * 0.12 : 0.78 + rand() * 0.12;
    const baseOffset = isDetached ? 0.3 + rand() * 0.24 : 0.04 + rand() * 0.07;

    const geo = createCurvedShardGeometry(centerDir, ring, 1.01, 1.13, shrink);
    const mesh = new THREE.Mesh(geo, [shellMat, edgeMat]);
    mesh.position.copy(centerDir).multiplyScalar(baseOffset);

    shards.push({
      mesh,
      dir: centerDir.clone(),
      baseOffset,
      amp: isDetached ? 0.075 : 0.026,
      speed: 0.75 + rand() * 0.9,
      phase: rand() * Math.PI * 2,
      rotAmp: isDetached ? 0.06 : 0.015,
    });
  });

  return shards;
}

export function initZeroPoint3D() {
  const container = document.getElementById('zeropoint-stage');
  if (!container) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 5.15);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight('#dbeafe', 1.25);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight('#0ea5e9', 10, 14);
  rimLight.position.set(-3.5, 2.5, 3);
  scene.add(rimLight);

  const deepLight = new THREE.PointLight('#2563eb', 8, 14);
  deepLight.position.set(3.5, -3, -2);
  scene.add(deepLight);

  const orbGroup = new THREE.Group();
  scene.add(orbGroup);

  // 1. Luminous Zero Point Core tuned to shine crisply on a white canvas
  const coreUniforms = { uTime: { value: 0 } };
  const coreMat = new THREE.ShaderMaterial({
    uniforms: coreUniforms,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vPos;
      void main() {
        vPos = position;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vPos;
      void main() {
        float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.0);
        float wave = 0.5 + 0.5 * sin(vPos.x * 6.0 + uTime * 2.2) * cos(vPos.y * 6.0 - uTime * 1.7);
        vec3 whiteCore = vec3(0.97, 0.99, 1.0);
        vec3 cyanEnergy = vec3(0.22, 0.78, 1.0);
        vec3 cobaltEdge = vec3(0.09, 0.36, 0.96);
        vec3 col = mix(whiteCore, cyanEnergy, fresnel * 0.75 + wave * 0.16);
        col = mix(col, cobaltEdge, pow(fresnel, 2.6) * 0.7);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(0.99, 48, 48), coreMat);
  orbGroup.add(coreMesh);

  // 2. Soft Sapphire Aura Halo (NormalBlending so it visibly glows on white!)
  const haloMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(max(0.0, 0.64 - dot(vNormal, vViewDir)), 2.5);
        vec3 glow = mix(vec3(0.09, 0.42, 0.98), vec3(0.22, 0.78, 0.98), rim);
        gl_FragColor = vec4(glow, rim * 0.32);
      }
    `,
  });
  const haloMesh = new THREE.Mesh(new THREE.SphereGeometry(1.56, 36, 36), haloMat);
  orbGroup.add(haloMesh);

  // 3. Fractured 3D Cobalt-Blue Shell Shards with Luminous Ice-White Edges
  const cloudTex = createCloudSkyTexture();
  const shellMat = new THREE.MeshStandardMaterial({
    map: cloudTex,
    color: new THREE.Color('#2563eb'),
    emissive: new THREE.Color('#0c2564'),
    emissiveIntensity: 0.38,
    metalness: 0.32,
    roughness: 0.18,
  });

  const edgeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#e0f4ff'),
  });

  const shards = buildZeroPointShards(shellMat, edgeMat);
  shards.forEach((s) => orbGroup.add(s.mesh));

  // 4. Floating Sapphire Rift Motes (visible on white!)
  const sparkCount = 72;
  const sparkPositions = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const r = 1.68 + Math.random() * 1.25;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    sparkPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    sparkPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    sparkPositions[i * 3 + 2] = r * Math.cos(phi);
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: '#1664ff',
    size: 0.042,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  scene.add(sparks);

  const resize = () => {
    const w = container.clientWidth || 440;
    const h = container.clientHeight || 440;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  let targetMouseX = 0;
  let targetMouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let dragRotX = 0;
  let dragRotY = 0;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  window.addEventListener(
    'pointermove',
    (e) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = (e.clientY / window.innerHeight) * 2 - 1;
      if (isDragging) {
        dragRotY += (e.clientX - prevX) * 0.0085;
        dragRotX += (e.clientY - prevY) * 0.0085;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    },
    { passive: true },
  );

  container.addEventListener('pointerdown', (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
    container.classList.add('is-dragging');
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
    container.classList.remove('is-dragging');
  });

  const clock = new THREE.Clock();
  const animate = () => {
    window.requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    coreUniforms.uTime.value = t;

    smoothMouseX += (targetMouseX - smoothMouseX) * 0.06;
    smoothMouseY += (targetMouseY - smoothMouseY) * 0.06;
    const scrollTwist = (window.scrollY || 0) * 0.0014;

    if (!prefersReduced) {
      orbGroup.rotation.y = t * 0.18 + smoothMouseX * 0.72 + dragRotY + scrollTwist;
      orbGroup.rotation.x = smoothMouseY * 0.48 + dragRotX + Math.sin(t * 0.4) * 0.08;
      sparks.rotation.y = -t * 0.06 + smoothMouseX * 0.22;
      sparks.rotation.x = smoothMouseY * 0.14;

      for (const s of shards) {
        const wave = Math.sin(t * s.speed + s.phase);
        s.mesh.position.copy(s.dir).multiplyScalar(s.baseOffset + wave * s.amp);
        s.mesh.rotation.z = wave * s.rotAmp;
      }

      coreMesh.scale.setScalar(1 + Math.sin(t * 2.1) * 0.015);
    }

    renderer.render(scene, camera);
  };

  animate();
}
