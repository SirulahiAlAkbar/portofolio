/*
 * Hero scene: a clay Earth with three satellites on tilted orbits and a rocket.
 * - on load the planet settles in, satellites swing into their orbits and the
 *   rocket lifts off the surface and spirals out into its own orbit, trailing exhaust
 * - drag turns the whole system (with inertia); hover names a body
 * - tap a satellite to spin it, tap the rocket to boost it, tap the Earth to nudge its spin
 * - arrow keys turn the system, space boosts the rocket
 * - scrolling the hero away pulls the camera back and fades the scene
 * Budget for a T480: DPR <= 1.25, no shadow maps, one small particle pool, stops off screen.
 */
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = {
  ocean: '#b3cde2', oceanDeep: '#93b3d0', land: '#bccd9e', high: '#e6d29c', ice: '#f7f2ea',
  clay: 0xf1e6d6, terra: 0xc8653c, panel: 0x6f8fb8, ink: 0x3a332d, sky: 0xb7c5d6, butter: 0xecd8a4, sage: 0xb8c6ac,
};

/* ---------- value noise on the sphere, so the texture has no seam ---------- */
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (t) => t * t * (3 - 2 * t);
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf), zf);
}
const fbm = (x, y, z) => { let v = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { v += a * noise3(x * f, y * f, z * f); f *= 2.03; a *= 0.5; } return v; };

function planetTextures() {
  const W = 512, H = 256;
  const land = document.createElement('canvas'); land.width = W; land.height = H;
  const cloud = document.createElement('canvas'); cloud.width = W; cloud.height = H;
  const lg = land.getContext('2d'), cg = cloud.getContext('2d');
  const li = lg.createImageData(W, H), ci = cg.createImageData(W, H);
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const P = { ocean: hex(C.ocean), deep: hex(C.oceanDeep), land: hex(C.land), high: hex(C.high), ice: hex(C.ice) };
  for (let y = 0; y < H; y++) {
    const lat = (y / H - 0.5) * Math.PI;
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2;
      const px = Math.cos(lat) * Math.cos(lon), py = Math.sin(lat), pz = Math.cos(lat) * Math.sin(lon);
      const n = fbm(px * 1.6 + 7, py * 1.6 + 3, pz * 1.6 + 1);
      const polar = Math.abs(py);
      let col;
      if (polar > 0.95 - n * 0.08) col = P.ice;
      else if (n > 0.56) col = n > 0.66 ? P.high : P.land;
      else col = n > 0.5 ? P.ocean : P.deep.map((d, i) => d + (P.ocean[i] - d) * (n / 0.5));
      const k = (y * W + x) * 4;
      li.data[k] = col[0]; li.data[k + 1] = col[1]; li.data[k + 2] = col[2]; li.data[k + 3] = 255;
      const c = fbm(px * 3 + 11, py * 3.4 + 5, pz * 3 + 2);
      const a = Math.max(0, (c - 0.52) * 3.2);
      ci.data[k] = 255; ci.data[k + 1] = 252; ci.data[k + 2] = 246; ci.data[k + 3] = Math.min(255, a * 255);
    }
  }
  lg.putImageData(li, 0, 0); cg.putImageData(ci, 0, 0);
  const t1 = new THREE.CanvasTexture(land); t1.colorSpace = THREE.SRGBColorSpace; t1.anisotropy = 4;
  const t2 = new THREE.CanvasTexture(cloud); t2.colorSpace = THREE.SRGBColorSpace;
  return { land: t1, cloud: t2 };
}

const clay = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...extra });

/* ---------- bodies ---------- */
function satellite(tint) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.2), clay(tint));
  g.add(body);
  const panelMat = clay(C.panel, { roughness: 0.45 });
  const armMat = clay(0xb9b2a8);
  [-1, 1].forEach((s) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), armMat);
    arm.rotation.z = Math.PI / 2; arm.position.x = s * 0.13; g.add(arm);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.13), panelMat);
    panel.position.x = s * 0.33; g.add(panel);
  });
  const dish = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.05, 16, 1, true), clay(C.clay, { side: THREE.DoubleSide }));
  dish.position.z = 0.13; dish.rotation.x = -Math.PI / 2; g.add(dish);
  return g;
}

function rocket() {
  const g = new THREE.Group();
  const bodyPts = [[0, -0.15], [0.052, -0.15], [0.062, -0.1], [0.064, 0.02], [0.058, 0.09], [0.0, 0.09]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 24), clay(C.clay)));
  const nosePts = [[0.058, 0.088], [0.05, 0.13], [0.028, 0.18], [0, 0.205]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(nosePts, 24), clay(C.terra)));
  const win = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), clay(C.sky, { roughness: 0.3 }));
  win.rotation.x = Math.PI / 2; win.position.set(0, 0.03, 0.062); g.add(win);
  const fin = new THREE.Shape();
  fin.moveTo(0, 0); fin.lineTo(0.06, -0.05); fin.lineTo(0.06, -0.09); fin.lineTo(0, -0.06); fin.closePath();
  const finGeo = new THREE.ExtrudeGeometry(fin, { depth: 0.012, bevelEnabled: false });
  finGeo.translate(0.05, -0.06, -0.006);
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(finGeo, clay(C.terra)); f.rotation.y = (i / 3) * Math.PI * 2; g.add(f); }
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.04, 16), clay(0x6b6158));
  nozzle.position.y = -0.17; g.add(nozzle);
  return g;
}

/* ---------- scene ---------- */
export function createOrbitScene({ canvas, hero, label, text, dark = false, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) { onError?.(err); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const camHome = new THREE.Vector3(0, 1.4, 10.4);

  const hemi = new THREE.HemisphereLight(0xfff6ec, 0xe7dccd, 1.0);
  const key = new THREE.DirectionalLight(0xfff1e2, 2.3);
  key.position.set(-4, 3, 5);
  const rim = new THREE.DirectionalLight(0xffd8c0, 0.9);
  rim.position.set(4, 1, -4);
  scene.add(hemi, key, rim);

  const system = new THREE.Group();
  scene.add(system);

  // planet, clouds, atmosphere
  const R = 1.45;
  const tex = planetTextures();
  const globe = new THREE.Group();
  globe.rotation.z = 0.41;     // the planet's axial tilt
  system.add(globe);
  const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.MeshStandardMaterial({ map: tex.land, roughness: 0.85 }));
  earth.userData.kind = 'earth';
  globe.add(earth);
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(R * 1.025, 64, 48), new THREE.MeshStandardMaterial({ map: tex.cloud, transparent: true, depthWrite: false, roughness: 1 }));
  globe.add(clouds);
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide,
    uniforms: { color: { value: new THREE.Color(0xcfe0f0) }, strength: { value: 0.7 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 color; uniform float strength; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(0.0, -dot(vN, vV)), 3.0); gl_FragColor = vec4(color, f * strength); }',
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.13, 64, 48), atmoMat);
  system.add(atmo);

  // orbits: [radius, tilt x, tilt z, speed, start angle, tint]
  const orbitDefs = [
    [2.0, 0.35, -0.2, 0.42, 0.4, C.butter],
    [2.3, -0.5, 0.35, 0.3, 2.6, C.sage],
    [2.15, 1.1, 0.1, 0.36, 4.4, C.clay],
  ];
  const ringMat = new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0.14 });
  const sats = orbitDefs.map(([r, tx, tz, speed, a0, tint], i) => {
    const pivot = new THREE.Group();
    pivot.rotation.set(tx, 0, tz);
    system.add(pivot);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.005, 6, 160), ringMat);
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);
    const s = satellite(tint);
    s.traverse((m) => { if (m.isMesh) { m.userData.kind = 'sat'; m.userData.idx = i; } });
    pivot.add(s);
    return { pivot, ring, obj: s, r, speed, angle: a0, boost: 0, spin: 0, size: { x: 0, v: 0 }, enter: reduce ? 1 : 0 };
  });

  // rocket: lifts off, then holds a tilted orbit
  const rPivot = new THREE.Group();
  rPivot.rotation.set(0.55, 0, -0.28);
  system.add(rPivot);
  const rk = rocket();
  rk.scale.setScalar(1.35);
  rk.traverse((m) => { if (m.isMesh) m.userData.kind = 'rocket'; });
  rPivot.add(rk);
  const RK = { R: 2.62, angle: -0.6, speed: 0.55, boost: 0, size: { x: 1, v: 0 } };

  // exhaust: a pool of soft puffs in world space
  const PUFFS = 44;
  const puffMat = new THREE.MeshBasicMaterial({ color: 0xffe2c8, transparent: true, opacity: 0.85, depthWrite: false });
  const puffs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), puffMat, PUFFS);
  puffs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  puffs.frustumCulled = false;
  scene.add(puffs);
  const pool = Array.from({ length: PUFFS }, () => ({ p: new THREE.Vector3(), life: 0, max: 1 }));
  let nextPuff = 0, puffClock = 0;
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sv = new THREE.Vector3();

  // stars, for the dark theme only
  const starGeo = new THREE.BufferGeometry();
  const sp = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = 18 + Math.random() * 6;
    const s = Math.sqrt(1 - u * u);
    sp.set([s * Math.cos(th) * rr, u * rr, s * Math.sin(th) * rr - 6], i * 3);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff1e0, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(stars);

  /* ---------- state ---------- */
  const say = (k, ...a) => (text ? text(k, ...a) : k);
  let yaw = 0, yawV = 0, pitch = 0, earthSpin = 0;
  const planet = { size: { x: reduce ? 1 : 0.55, v: 0 } };

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  const targets = [];
  scene.traverse((m) => { if (m.isMesh && m.userData.kind) targets.push(m); });
  let hovered = null;   // { kind, idx }
  let drag = null;
  const toNdc = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  };
  const pick = () => {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? { kind: hit.object.userData.kind, idx: hit.object.userData.idx } : null;
  };
  const boostRocket = () => { RK.boost = 3.2; navigator.vibrate?.(8); };
  const act = (h) => {
    if (!h) return;
    if (h.kind === 'sat') { sats[h.idx].spin += 16; sats[h.idx].boost = 2.2; navigator.vibrate?.(6); }
    else if (h.kind === 'rocket') boostRocket();
    else if (h.kind === 'earth') earthSpin += 2.4;
  };
  canvas.addEventListener('pointerdown', (e) => {
    toNdc(e);
    drag = { x: e.clientX, y: e.clientY, moved: 0, hit: pick() };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    toNdc(e);
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX; drag.y = e.clientY;
    yawV += dx * 0.0011;
    pitch = Math.max(-0.35, Math.min(0.35, pitch + dy * 0.002));
  });
  const end = () => { if (drag && drag.moved < 6) act(drag.hit); drag = null; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { if (!drag) ndc.set(9, 9); });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { yawV -= 0.03; e.preventDefault(); }
    if (e.key === 'ArrowRight') { yawV += 0.03; e.preventDefault(); }
    if (e.key === 'ArrowUp') { pitch = Math.max(-0.35, pitch - 0.08); e.preventDefault(); }
    if (e.key === 'ArrowDown') { pitch = Math.min(0.35, pitch + 0.08); e.preventDefault(); }
    if (e.key === ' ' || e.key === 'Enter') { boostRocket(); e.preventDefault(); }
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
  const spring = (s, target, k, damp, dt) => { s.v += (target - s.x) * k * dt; s.v *= Math.pow(damp, dt * 60); s.x += s.v * dt; };
  const easeOut = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const tmp = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), radial = new THREE.Vector3();
  const tail = new THREE.Vector3(0, -0.2, 0);
  const start = performance.now();
  let last = start, running = false;

  const frame = () => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - start) / 1000;
    const hr = hero.getBoundingClientRect();
    const sp = Math.min(1, Math.max(0, -hr.top / Math.max(1, hr.height)));

    const h = drag ? null : pick();
    const hk = h ? `${h.kind}${h.idx ?? ''}` : '';
    if (hk !== (hovered ? `${hovered.kind}${hovered.idx ?? ''}` : '')) { hovered = h; canvas.style.cursor = h ? 'pointer' : 'grab'; }
    if (drag && drag.moved > 6) canvas.style.cursor = 'grabbing';

    // system turn: drag inertia, slow idle drift, scroll turn
    yawV *= Math.pow(0.93, dt * 60);
    yaw += yawV;
    if (!drag) pitch *= Math.pow(0.985, dt * 60);
    system.rotation.y = yaw + (reduce ? 0 : t * 0.04) + sp * 0.8;
    system.rotation.x = pitch + 0.12;

    // planet: settles in, turns on its axis
    spring(planet.size, 1, 50, 0.82, dt);
    globe.scale.setScalar(planet.size.x);
    atmo.scale.setScalar(planet.size.x);
    earthSpin *= Math.pow(0.96, dt * 60);
    earth.rotation.y += dt * ((reduce ? 0 : 0.08) + earthSpin);
    clouds.rotation.y += dt * ((reduce ? 0 : 0.11) + earthSpin * 1.1);

    // satellites swing in from far out, then hold their orbits
    sats.forEach((s, i) => {
      if (!reduce) s.enter = Math.min(1, s.enter + dt / 1.8 * (t > 0.3 + i * 0.25 ? 1 : 0));
      const k = easeOut(s.enter);
      s.boost *= Math.pow(0.96, dt * 60);
      s.angle += dt * (reduce ? 0 : s.speed * (1 + s.boost));
      const r = s.r * (1 + (1 - k) * 1.4 + sp * 0.35);
      s.obj.position.set(Math.cos(s.angle) * r, 0, Math.sin(s.angle) * r);
      s.obj.lookAt(0, 0, 0);
      s.spin *= Math.pow(0.95, dt * 60);
      s.obj.userData.roll = (s.obj.userData.roll || 0) + s.spin * dt;
      s.obj.rotateZ(t * 0.2 + s.obj.userData.roll);
      const over = hovered && hovered.kind === 'sat' && hovered.idx === i;
      spring(s.size, (over ? 1.35 : 1) * k, 80, 0.75, dt);
      s.obj.scale.setScalar(Math.max(0.001, s.size.x));
      s.ring.material.opacity = 0.14 * k;
    });

    // rocket: spiral climb from the surface, then orbit
    const climb = reduce ? 1 : easeOut((t - 0.8) / 2.8);
    RK.boost *= Math.pow(0.97, dt * 60);
    if (t > 0.8 || reduce) RK.angle += dt * (reduce ? 0 : RK.speed * (1 + RK.boost) * (0.6 + climb * 0.4));
    const rr = (R * 1.02 + (RK.R - R * 1.02) * climb) * (1 + sp * 0.3);
    rk.position.set(Math.cos(RK.angle) * rr, 0, Math.sin(RK.angle) * rr);
    radial.set(Math.cos(RK.angle), 0, Math.sin(RK.angle));
    dir.set(-Math.sin(RK.angle), 0, Math.cos(RK.angle)).addScaledVector(radial, (1 - climb) * 1.6).normalize();
    rk.quaternion.setFromUnitVectors(up, dir);
    spring(RK.size, hovered && hovered.kind === 'rocket' ? 1.3 : 1, 80, 0.75, dt);
    rk.scale.setScalar(1.35 * RK.size.x);

    // exhaust puffs: more of them when boosting
    if (!reduce && t > 0.8) {
      puffClock += dt * (18 + RK.boost * 30);
      while (puffClock > 1) {
        puffClock -= 1;
        const pf = pool[nextPuff];
        nextPuff = (nextPuff + 1) % PUFFS;
        rk.localToWorld(pf.p.copy(tail));
        pf.p.x += (Math.random() - 0.5) * 0.03; pf.p.y += (Math.random() - 0.5) * 0.03;
        pf.max = 0.7 + Math.random() * 0.5; pf.life = pf.max;
      }
    }
    pool.forEach((pf, i) => {
      pf.life = Math.max(0, pf.life - dt);
      const k = pf.life / pf.max;
      const s = k > 0 ? (0.4 + (1 - k) * 1.6) * k * (1 + RK.boost * 0.25) : 0;
      m4.compose(pf.p, q0, sv.set(s, s, s));
      puffs.setMatrixAt(i, m4);
    });
    puffs.instanceMatrix.needsUpdate = true;

    // camera pulls back as the hero scrolls away
    camera.position.set(camHome.x, camHome.y + sp * 1.5, camHome.z + sp * 3);
    camera.lookAt(0, sp * -0.4, 0);
    canvas.style.opacity = String(1 - sp * 0.6);

    if (label) {
      if (hovered && !drag) {
        const obj = hovered.kind === 'sat' ? sats[hovered.idx].obj : hovered.kind === 'rocket' ? rk : earth;
        obj.getWorldPosition(tmp);
        tmp.y += hovered.kind === 'earth' ? R * 1.15 : 0.35;
        tmp.project(camera);
        const r = canvas.getBoundingClientRect();
        label.textContent = say(`scene.${hovered.kind}`);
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

  const setTheme = (isDark) => {
    hemi.color.set(isDark ? 0xc9d4f2 : 0xfff6ec);
    hemi.groundColor.set(isDark ? 0x1d1713 : 0xe7dccd);
    hemi.intensity = isDark ? 0.55 : 1.0;
    key.intensity = isDark ? 2.6 : 2.3;
    rim.color.set(isDark ? 0xf0a27a : 0xffd8c0);
    rim.intensity = isDark ? 1.6 : 0.9;
    atmoMat.uniforms.color.value.set(isDark ? 0x8fb2e0 : 0xcfe0f0);
    atmoMat.uniforms.strength.value = isDark ? 0.9 : 0.7;
    ringMat.color.set(isDark ? 0xf2ebe1 : C.ink);
    puffMat.color.set(isDark ? 0xffc9a0 : 0xffe2c8);
    stars.visible = isDark;
  };
  setTheme(dark);
  return { pause, play, setTheme, refresh() {} };
}
