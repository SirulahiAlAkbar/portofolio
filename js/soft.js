/*
 * Hero scene: a small clay breadboard with five parts and jumper wires.
 * Parts drop in on springs, then wires grow in. Drag the potentiometer to dim
 * the LED, click the LED to switch it, click other parts to spin them, drag the
 * empty board to turn it. Arrow keys and space do the same from the keyboard.
 * While the LED is on, small charges run along the wires at a speed set by the
 * knob. Scrolling the hero away lifts the parts apart into an exploded view.
 * Budget for a T480: DPR <= 1.25, one shadow map at 1024, rendering stops off screen.
 */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// soft palette, kept in step with the CSS tokens
const C = {
  bg: 0xf3eee7,
  ink: 0x3a332d,
  clay: 0xe9b79c,   // peach
  sage: 0xb8c6ac,
  sky: 0xb7c5d6,
  butter: 0xecd8a4,
  cream: 0xfaf6f0,
  wire: 0xb9b2a8,
};

const clay = (color, extra = {}) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.62, metalness: 0, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xffffff), ...extra,
});
const wireMat = new THREE.MeshStandardMaterial({ color: C.wire, roughness: 0.35, metalness: 0.6 });

function leg(len, x = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 10), wireMat);
  m.position.set(x, -len / 2, z);
  return m;
}

/* ---------- parts ---------- */
function resistor() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.9, 8, 24), clay(C.butter));
  body.rotation.z = Math.PI / 2;
  g.add(body);
  [-0.28, -0.1, 0.08, 0.32].forEach((x, i) => {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.272, 0.272, 0.07, 32), clay([C.clay, C.ink, C.sage, 0xc9a35b][i], { roughness: 0.5 }));
    band.rotation.z = Math.PI / 2; band.position.x = x;
    g.add(band);
  });
  [-1, 1].forEach((s) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 10), wireMat);
    l.rotation.z = Math.PI / 2; l.position.x = s * 1.05;
    g.add(l);
  });
  return g;
}

function led() {
  const g = new THREE.Group();
  const glow = clay(C.clay, { roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2, emissive: new THREE.Color(0xf2a07e), emissiveIntensity: 0.18 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 40), glow);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), glow);
  dome.position.y = 0.21;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 40), glow);
  rim.position.y = -0.21;
  g.add(body, dome, rim, leg(0.8, -0.1), leg(0.62, 0.1));
  g.children.slice(3).forEach((l) => { l.position.y -= 0.25; });
  g.userData.glow = glow;
  return g;
}

function capacitor() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.95, 48), clay(C.sky));
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.385, 0.385, 0.95, 48, 1, true, -0.35, 0.7), clay(C.cream));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.06, 48), clay(0xa9b6c6, { roughness: 0.4 }));
  cap.position.y = 0.5;
  g.add(body, stripe, cap, leg(0.6, -0.12), leg(0.6, 0.12));
  g.children.slice(3).forEach((l) => { l.position.y -= 0.47; });
  return g;
}

function chip() {
  const g = new THREE.Group();
  const w = 1.5, h = 1.0, r = 0.16;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 5, curveSegments: 10 });
  geo.center(); geo.rotateX(-Math.PI / 2);
  g.add(new THREE.Mesh(geo, clay(C.ink, { roughness: 0.7, sheen: 0.3 })));
  const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), clay(C.cream));
  dot.position.set(-0.5, 0.16, -0.26);
  g.add(dot);
  const pinGeo = new THREE.BoxGeometry(0.09, 0.05, 0.26);
  for (let i = 0; i < 6; i++) {
    const x = -0.56 + i * 0.224;
    [-1, 1].forEach((sz) => {
      const p = new THREE.Mesh(pinGeo, wireMat);
      p.position.set(x, -0.04, sz * 0.62);
      g.add(p);
    });
  }
  return g;
}

function knob() {   // a potentiometer: body, shaft, ridged cap
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 40), clay(C.sage));
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 24), wireMat);
  shaft.position.y = 0.25;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.24, 18), clay(C.cream));
  cap.position.y = 0.48;
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.18), clay(C.clay));
  mark.position.set(0, 0.61, -0.09);
  g.add(base, shaft, cap, mark);
  return g;
}

/* ---------- board and wires ---------- */
function roundedSlab(w, d, h, r, color) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -d / 2); s.lineTo(w / 2 - r, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r); s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); s.lineTo(-w / 2, -d / 2 + r); s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 5, curveSegments: 12 });
  geo.rotateX(-Math.PI / 2);
  // planar UVs on the top face so the hole pattern maps across the board
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getZ(i) / d + 0.5);
  return new THREE.Mesh(geo, color);
}

function holeTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 680;
  const g = c.getContext('2d');
  g.fillStyle = '#f6efe4'; g.fillRect(0, 0, c.width, c.height);
  // two power rails, a centre channel and the hole grid, the way a breadboard reads
  g.fillStyle = 'rgba(201,111,74,0.35)'; g.fillRect(60, 58, 904, 4);
  g.fillStyle = 'rgba(120,150,180,0.35)'; g.fillRect(60, 618, 904, 4);
  g.fillStyle = '#e9e0d2'; g.fillRect(40, 330, 944, 20);
  g.fillStyle = 'rgba(70,58,48,0.32)';
  for (let x = 70; x < 960; x += 26) {
    for (const y of [80, 102]) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
    for (let y = 150; y < 320; y += 26) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
    for (let y = 366; y < 540; y += 26) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
    for (const y of [578, 600]) { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function wire(points, color) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.045, 10, false), clay(color, { roughness: 0.45 }));
  mesh.userData.curve = curve;
  return mesh;
}

/* ---------- scene ---------- */
export function createSoftScene({ canvas, hero, label, readout, text, dark = false, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) { onError?.(err); return null; }

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.55;
  room.dispose(); pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const camHome = new THREE.Vector3(0, 5.2, 9.4);
  camera.position.copy(camHome);
  camera.lookAt(0, -0.5, 0);

  const hemi = new THREE.HemisphereLight(0xfff6ec, 0xe7dccd, 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1e2, 2.1);
  sun.position.set(3.5, 8, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 22 });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.32;
  ground.receiveShadow = true;
  scene.add(ground);

  const rig = new THREE.Group();
  scene.add(rig);

  // the breadboard everything plugs into
  const board = roundedSlab(6.2, 4.1, 0.3, 0.35, new THREE.MeshPhysicalMaterial({ map: holeTexture(), roughness: 0.7, sheen: 0.4, sheenColor: new THREE.Color(0xffffff) }));
  board.position.y = -1.22;
  board.receiveShadow = true; board.castShadow = true;
  rig.add(board);

  // name, builder, resting position, resting rotation
  const layout = [
    ['Microcontroller', chip, [-0.2, -0.62, 0.15], [0, -0.12, 0]],
    ['Resistor', resistor, [-1.55, -0.62, 1.15], [0, 0.1, 0]],
    ['LED', led, [1.75, 0.05, 0.55], [0, 0, 0]],
    ['Capacitor', capacitor, [-1.9, 0.0, -0.95], [0, 0, 0]],
    ['Potentiometer', knob, [1.25, -0.79, -1.15], [0, 0, 0]],
  ];
  const parts = layout.map(([name, build, pos, rot], i) => {
    const obj = build();
    obj.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.userData.part = i; } });
    const home = new THREE.Vector3(...pos);
    obj.position.copy(home);
    obj.rotation.set(...rot);
    rig.add(obj);
    return {
      name, obj, home, rot: new THREE.Euler(...rot), angle: 0,
      drop: { x: reduce ? 0 : 6 + i * 0.8, v: 0 }, lift: { x: 0, v: 0 }, size: { x: reduce ? 1 : 0.6, v: 0 }, spin: 0,
      delay: reduce ? 0 : 450 + i * 140,
    };
  });
  const LED = 2, POT = 4;
  const ledPart = parts[LED], potPart = parts[POT];
  const potCap = potPart.obj.children.slice(2);   // cap + mark turn together

  // clay jumper wires: chip to LED, LED to pot, pot to rail, chip to capacitor
  const wires = new THREE.Group();
  [
    [[[0.55, -0.9, 0.45], [1.1, -0.35, 0.75], [1.65, -0.9, 0.6]], C.clay],
    [[[1.85, -0.9, 0.5], [1.9, -0.4, -0.3], [1.35, -0.9, -0.85]], C.sky],
    [[[1.05, -0.9, -1.35], [0.2, -0.45, -1.7], [-0.6, -0.9, -1.55]], C.sage],
    [[[-0.9, -0.9, -0.15], [-1.5, -0.5, -0.4], [-1.8, -0.9, -0.85]], C.butter],
  ].forEach(([pts, col]) => {
    const w = wire(pts, col);
    w.castShadow = true;
    wires.add(w);
  });
  rig.add(wires);
  wires.scale.y = reduce ? 1 : 0.001;

  // charges: three small beads per wire, running from the chip round to the rail
  const beadMat = new THREE.MeshBasicMaterial({ color: 0xfff1df, transparent: true, opacity: 0 });
  const beadGeo = new THREE.SphereGeometry(0.055, 12, 8);
  const beads = [];
  wires.children.forEach((w, wi) => {
    for (let k = 0; k < 3; k++) {
      const b = new THREE.Mesh(beadGeo, beadMat);
      b.userData = { curve: w.userData.curve, off: k / 3 + wi * 0.13 };
      wires.add(b);
      beads.push(b);
    }
  });
  let flow = 0;

  // light that the LED throws onto the board
  const ledLight = new THREE.PointLight(0xff9a70, 0, 4, 2);
  ledLight.position.set(1.75, 0.5, 0.55);
  rig.add(ledLight);

  const spring = (s, target, k, damp, dt) => { s.v += (target - s.x) * k * dt; s.v *= Math.pow(damp, dt * 60); s.x += s.v * dt; };

  /* ---------- state the visitor controls ---------- */
  let level = 0.65;     // potentiometer position 0..1, sets LED brightness
  let ledOn = true;
  let glow = 0;         // eased brightness
  let yaw = 0, yawV = 0, tilt = 0;
  const say = (k, ...a) => (text ? text(k, ...a) : k);
  const report = () => { if (readout) readout.textContent = ledOn ? say('scene.on', Math.round(level * 100)) : say('scene.off'); };
  report();

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  const meshes = [];
  rig.traverse((m) => { if (m.isMesh && m.userData.part !== undefined) meshes.push(m); });
  let hovered = -1;
  let drag = null;      // { mode: 'turn' | 'orbit', x, y, moved }

  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const pick = () => {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit ? hit.object.userData.part : -1;
  };

  canvas.addEventListener('pointerdown', (e) => {
    toNdc(e);
    const p = pick();
    drag = { mode: p === POT ? 'turn' : 'orbit', x: e.clientX, y: e.clientY, moved: 0, part: p };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    toNdc(e);
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.moved += Math.abs(dx) + Math.abs(e.clientY - drag.y);
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.mode === 'turn') {
      level = Math.min(1, Math.max(0, level + dx / 220));
      if (!ledOn && level > 0) ledOn = true;
      report();
    } else {
      yawV += dx * 0.0009;
    }
  });
  const end = () => {
    if (drag && drag.moved < 6) {
      if (drag.part === LED) { ledOn = !ledOn; report(); navigator.vibrate?.(8); }
      else if (drag.part >= 0 && drag.part !== POT) parts[drag.part].spin += 14;
    }
    drag = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { if (!drag) ndc.set(9, 9); });
  // keyboard: arrows turn the knob, space toggles the LED
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { level = Math.min(1, level + 0.1); ledOn = true; report(); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { level = Math.max(0, level - 0.1); report(); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { ledOn = !ledOn; report(); e.preventDefault(); }
  });

  /* ---------- size ---------- */
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 40 : w / h < 1.2 ? 34 : 30;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* ---------- loop ---------- */
  const tmp = new THREE.Vector3();
  let start = performance.now(), last = start, running = false;

  const frame = () => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;
    const hr = hero.getBoundingClientRect();
    const sp = Math.min(1, Math.max(0, -hr.top / Math.max(1, hr.height)));

    const h = drag ? (drag.mode === 'turn' ? POT : -1) : pick();
    if (h !== hovered) { hovered = h; canvas.style.cursor = h === POT ? 'ew-resize' : h >= 0 ? 'pointer' : 'grab'; }
    if (drag && drag.mode === 'orbit') canvas.style.cursor = 'grabbing';

    // board turn: drag inertia plus a slow idle sway, eased back toward the pointer
    yawV *= Math.pow(0.92, dt * 60);
    yaw += yawV;
    yaw *= drag ? 1 : Math.pow(0.995, dt * 60);
    tilt += ((ndc.y < 2 ? -ndc.y * 0.05 : 0) - tilt) * 0.05;
    rig.rotation.y = yaw + (reduce ? 0 : Math.sin(t * 0.25) * 0.06) + sp * 0.6;
    rig.rotation.x = tilt;

    // camera eases down and in as the hero scrolls away
    camera.position.set(camHome.x, camHome.y - sp * 1.2, camHome.z + sp * 1.5);
    camera.lookAt(0, -0.5, 0);

    parts.forEach((p, i) => {
      const live = now - start > p.delay;
      spring(p.drop, live ? 0 : p.drop.x, 38, 0.86, dt);
      spring(p.size, live ? 1 : p.size.x, 60, 0.8, dt);
      spring(p.lift, hovered === i && i !== POT ? 0.3 : 0, 70, 0.78, dt);
      p.angle += p.spin * dt; p.spin *= Math.pow(0.95, dt * 60);
      // exploded view: each part rises to its own height as the hero scrolls away
      const ex = reduce ? 0 : sp * sp;
      p.obj.position.set(p.home.x * (1 + ex * 0.25), p.home.y + p.drop.x + p.lift.x + ex * (1.1 + i * 0.45), p.home.z * (1 + ex * 0.25));
      p.obj.rotation.set(p.rot.x + ex * (i % 2 ? 0.5 : -0.4), p.rot.y + p.angle + ex * (i - 2) * 0.3, p.rot.z);
      p.obj.scale.setScalar(p.size.x);
    });
    potCap.forEach((m) => { m.rotation.y = -level * Math.PI * 1.5 + 0.75 * Math.PI; });

    // wires grow in after the parts land, and fold away in the exploded view
    if (!reduce && wires.scale.y < 1 && now - start > 1400) wires.userData.grow = Math.min(1, (wires.userData.grow || 0.001) + dt * 2.2);
    else if (!wires.userData.grow) wires.userData.grow = 1;
    wires.scale.y = Math.max(0.001, wires.userData.grow * (1 - sp * 1.4));

    // charges run while the LED is on; faster when the knob is up
    flow += dt * (reduce ? 0 : 0.12 + level * 0.5) * (ledOn ? 1 : 0);
    beadMat.opacity += ((ledOn && wires.userData.grow >= 1 && sp < 0.3 ? 0.95 : 0) - beadMat.opacity) * Math.min(1, dt * 6);
    if (beadMat.opacity > 0.01) beads.forEach((b) => b.position.copy(b.userData.curve.getPointAt((flow + b.userData.off) % 1)));

    const target = ledOn ? 0.15 + level * 0.85 : 0;
    glow += (target - glow) * Math.min(1, dt * 8);
    ledPart.obj.userData.glow.emissiveIntensity = 0.05 + glow * 1.6;
    ledLight.intensity = glow * 6;

    if (label) {
      if (hovered >= 0 && !drag) {
        const p = parts[hovered];
        tmp.copy(p.obj.position).add(new THREE.Vector3(0, 1.0, 0)).applyMatrix4(rig.matrixWorld).project(camera);
        const r = canvas.getBoundingClientRect();
        label.textContent = hovered === POT ? say('scene.pot') : hovered === LED ? say('scene.led') : (say('scene.parts')?.[hovered] || p.name);
        label.style.transform = `translate(${((tmp.x + 1) / 2) * r.width}px, ${((1 - tmp.y) / 2) * r.height}px) translate(-50%, -100%)`;
        label.classList.add('is-on');
      } else label.classList.remove('is-on');
    }

    renderer.render(scene, camera);
  };

  const play = () => { if (!running) { running = true; last = performance.now(); renderer.setAnimationLoop(frame); } };
  const pause = () => { if (running) { running = false; renderer.setAnimationLoop(null); } };
  new IntersectionObserver(([en]) => (en.isIntersecting ? play() : pause())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  play();
  // theme: a darker room for the dark theme, so the clay keeps its warmth
  const setTheme = (isDark) => {
    hemi.color.set(isDark ? 0xffe2c8 : 0xfff6ec);
    hemi.groundColor.set(isDark ? 0x2a211c : 0xe7dccd);
    hemi.intensity = isDark ? 0.7 : 1.1;
    sun.intensity = isDark ? 1.7 : 2.1;
    scene.environmentIntensity = isDark ? 0.38 : 0.55;
    ground.material.opacity = isDark ? 0.32 : 0.1;
    beadMat.color.set(isDark ? 0xffc79e : 0xfff1df);
  };
  setTheme(dark);
  return { pause, play, setTheme, refresh: report };
}
