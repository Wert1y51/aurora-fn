import * as THREE from 'three';

/**
 * Sculptural 3D Architectural Letter "A" Hero Centerpiece —
 * Machined obsidian-titanium geometry with full zenith/nadir + 360° studio softboxes
 * and crisp chamfered edge shimmer so top, bottom, and side bevels gleam at every angle.
 */
function buildStudioEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040507);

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

  // Large zenith ceiling & nadir floor softboxes so straight-up/down bevels ALWAYS gleam
  makeStrip(0xffffff, 5.2, 26, 26, [0, 9, 0], [Math.PI * 0.5, 0, 0]);
  makeStrip(0xeaf0ff, 4.8, 26, 26, [0, -9, 0], [-Math.PI * 0.5, 0, 0]);

  // Angled front & back top/bottom rim strips for continuous metallic sweeps
  makeStrip(0xffffff, 4.2, 18, 5, [0, 7.5, 6], [Math.PI * 0.34, 0, 0]);
  makeStrip(0xe6eeff, 3.8, 18, 5, [0, -7.5, 6], [-Math.PI * 0.34, 0, 0]);
  makeStrip(0xffffff, 3.8, 18, 4.5, [0, 7.5, -6], [-Math.PI * 0.66, 0, 0]);
  makeStrip(0xdce6ff, 3.5, 18, 4.5, [0, -7.5, -6], [Math.PI * 0.66, 0, 0]);

  // Left & right side studio key strips
  makeStrip(0xdce6ff, 3.2, 5, 16, [-10, 0, 4], [0, Math.PI * 0.38, 0]);
  makeStrip(0xffffff, 3.2, 5, 16, [10, 0, 4], [0, -Math.PI * 0.38, 0]);
  makeStrip(0xc8d6f0, 2.2, 5, 16, [-8, 0, -7], [0, Math.PI * 0.72, 0]);
  makeStrip(0xc8d6f0, 2.2, 5, 16, [8, 0, -7], [0, -Math.PI * 0.72, 0]);

  const rt = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return rt.texture;
}

function createLetterAGeometry() {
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
  renderer.toneMappingExposure = 1.32;

  const scene = new THREE.Scene();
  scene.environment = buildStudioEnvMap(renderer);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 0.05, 6.2);

  // Full top, bottom, left, and right studio directional lighting
  const hemi = new THREE.HemisphereLight(0xf6f8ff, 0x202636, 0.95);
  scene.add(hemi);

  const topKey = new THREE.DirectionalLight(0xffffff, 2.8);
  topKey.position.set(0, 8, 5);
  scene.add(topKey);

  const bottomRim = new THREE.DirectionalLight(0xeaf0ff, 2.6);
  bottomRim.position.set(0, -8, 5);
  scene.add(bottomRim);

  const leftRim = new THREE.DirectionalLight(0xffffff, 2.1);
  leftRim.position.set(-6, 2, 4);
  scene.add(leftRim);

  const rightRim = new THREE.DirectionalLight(0xdce7ff, 2.1);
  rightRim.position.set(6, -1, -4);
  scene.add(rightRim);

  const geometry = createLetterAGeometry();
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x161922,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.85,
  });

  const letterMesh = new THREE.Mesh(geometry, material);

  // Crisp subtle edge shimmer so top apex, bottom feet, and crossbar bevels stay defined
  const edgesGeo = new THREE.EdgesGeometry(geometry, 24);
  const edgesMat = new THREE.LineBasicMaterial({
    color: 0xeaf1ff,
    transparent: true,
    opacity: 0.28,
  });
  letterMesh.add(new THREE.LineSegments(edgesGeo, edgesMat));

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
    letterMesh.rotation.x = Math.sin(t * 0.55) * 0.14;
    letterMesh.position.y = Math.sin(t * 0.85) * 0.05;

    renderer.render(scene, camera);
  };
  window.requestAnimationFrame(render);
}
