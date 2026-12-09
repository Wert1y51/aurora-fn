import * as THREE from 'three';

/**
 * Sculptural 3D Architectural Letter "A" Hero Centerpiece —
 * Machined obsidian-titanium geometry with gleaming beveled studio reflections
 * turning smoothly in pure black space (zero mouse listeners).
 */
function buildStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x050608);

  const makeStrip = (color, intensity, w, h, pos, rot) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  // Bright overhead & angled studio softbox strips for crisp metallic bevel highlights
  makeStrip(0xffffff, 4.2, 16, 4.5, [0, 9, 4], [Math.PI * 0.42, 0, 0]);
  makeStrip(0xdce6ff, 3.2, 5, 14, [-10, 2, 5], [0, Math.PI * 0.38, 0]);
  makeStrip(0xffffff, 2.8, 4.5, 14, [10, -1, 4], [0, -Math.PI * 0.4, 0]);
  makeStrip(0x9fb4d9, 1.8, 12, 3, [0, -8, -4], [-Math.PI * 0.35, 0, 0]);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

function createLetterAGeometry() {
  // Architectural geometric "A" outer silhouette (CCW)
  const shape = new THREE.Shape();
  shape.moveTo(-0.34, 1.45);
  shape.lineTo(-1.28, -1.45);
  shape.lineTo(-0.68, -1.45);
  shape.lineTo(-0.44, -0.58);
  shape.lineTo(0.44, -0.58);
  shape.lineTo(0.68, -1.45);
  shape.lineTo(1.28, -1.45);
  shape.lineTo(0.34, 1.45);
  shape.closePath();

  // Inner triangular aperture (CW)
  const hole = new THREE.Path();
  hole.moveTo(0, 0.72);
  hole.lineTo(0.31, -0.14);
  hole.lineTo(-0.31, -0.14);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.09,
    bevelSegments: 6,
    curveSegments: 12,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

export function initLetterA3D() {
  const canvas = document.getElementById('hero-letter-a');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  scene.environment = buildStudioEnvMap(renderer);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0.05, 6.2);

  // Studio 3-point neutral metallic lighting
  const hemi = new THREE.HemisphereLight(0xf4f7ff, 0x0b0d14, 0.75);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
  keyLight.position.set(-4.5, 6.0, 5.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdce7ff, 2.2);
  rimLight.position.set(5.5, 2.0, -4.5);
  scene.add(rimLight);

  const geometry = createLetterAGeometry();
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x161922,
    metalness: 0.92,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
  });

  const letterMesh = new THREE.Mesh(geometry, material);
  scene.add(letterMesh);

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  resize();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
  }
  window.addEventListener('resize', resize, { passive: true });

  const start = performance.now();
  const render = (now) => {
    window.requestAnimationFrame(render);
    const t = (now - start) * 0.001;

    letterMesh.rotation.y = t * 0.42;
    letterMesh.rotation.x = Math.sin(t * 0.55) * 0.1;
    letterMesh.position.y = Math.sin(t * 0.9) * 0.06;

    renderer.render(scene, camera);
  };
  window.requestAnimationFrame(render);
}
