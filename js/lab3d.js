/*
 * Lab tools in 3D (three.js + GSAP), drawn over the flat SVG which stays as the fallback.
 * - Resistor: a real dog-bone body with metal leads. Changing a band pops that band and spins the part
 *   a full turn so the new colour comes round; drag turns it about its axis with inertia, the pointer tilts it.
 * - LED circuit: battery, the recommended standard resistor (its bands show the value it really has),
 *   the LED and a copper loop. Electrons run the loop faster as the current rises, the LED and its light
 *   brighten with it; below the forward voltage the electrons stop and the LED goes dark.
 *   The flow can be paused. Drag turns the board, it swings back when let go.
 * Each scene renders only while something moves and only on screen. DPR <= 1.25. No shadow maps.
 */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = () => window.gsap;

/* shared plumbing: renderer, camera, environment, resize, visibility and render on demand */
export function stage(host, { fov = 30, z = 6 } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  room.dispose(); pmrem.dispose();
  scene.environmentIntensity = 0.7;
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(0, 0, z);
  const st = { renderer, scene, camera, visible: false, raf: 0, busy: 0, tick: null, disposed: false };
  const frame = (now) => {
    st.raf = 0;
    if (st.disposed) return;
    const more = st.tick ? st.tick(now) : false;
    renderer.render(scene, camera);
    if (st.visible && (more || st.busy > 0)) st.raf = requestAnimationFrame(frame);
  };
  st.kick = () => { if (!st.raf && st.visible && !st.disposed) st.raf = requestAnimationFrame(frame); };
  st.hold = () => { st.busy++; st.kick(); };
  st.free = () => { st.busy = Math.max(0, st.busy - 1); };
  const fit = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    st.onFit?.(w, h);
    st.kick();
  };
  st.ro = new ResizeObserver(fit); st.ro.observe(host);
  st.io = new IntersectionObserver(([en]) => { const was = st.visible; st.visible = en.isIntersecting; if (st.visible && !was) { st.onShow?.(); st.kick(); } }, { threshold: 0.15 });
  st.io.observe(host);
  st.dispose = () => {
    st.disposed = true; st.ro.disconnect(); st.io.disconnect();
    if (st.raf) cancelAnimationFrame(st.raf);
    scene.traverse((o) => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m?.dispose()); });
    renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
  };
  fit();
  return st;
}

export function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4a48, 1.1));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.4); key.position.set(2, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ccfbf, 1.4); rim.position.set(-4, 2, -3); scene.add(rim);
}

// radius of the resistor body at a point along its axis (u from -1.3 to 1.3), the classic dog-bone outline
const bodyR = (u) => {
  const a = Math.abs(u);
  if (a >= 1.3) return 0;
  if (a > 1.08) return 0.42 * Math.sqrt(1 - ((a - 1.08) / 0.22) ** 2);
  if (a > 0.7) { const k = Math.min(1, (a - 0.7) / 0.22); return 0.335 + 0.085 * k * k * (3 - 2 * k); }
  return 0.335;
};
function resistorBody(scale = 1, color = 0xd9c49a) {
  const pts = [];
  for (let i = 0; i <= 64; i++) { const u = -1.3 + (2.6 * i) / 64; pts.push(new THREE.Vector2(Math.max(0.001, bodyR(u)) * scale, u * scale)); }
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.55, clearcoatRoughness: 0.35 }));
  body.rotation.z = Math.PI / 2;
  return body;
}
const metal = () => new THREE.MeshStandardMaterial({ color: 0xc9ccc8, metalness: 1, roughness: 0.28 });

/* ---------- resistor ---------- */
export function createResistor3D(host) {
  const st = stage(host, { fov: 26, z: 5.1 });
  if (!st) return null;
  const { scene } = st;
  lights(scene);
  const part = new THREE.Group(), spin = new THREE.Group();
  part.add(spin); scene.add(part);
  spin.add(resistorBody());
  const lead = new THREE.CylinderGeometry(0.04, 0.04, 1.7, 16);
  [-1, 1].forEach((s) => { const m = new THREE.Mesh(lead, metal()); m.rotation.z = Math.PI / 2; m.position.x = s * (1.25 + 0.85); spin.add(m); });
  // bands sit on the body; the tolerance band stands apart like on a real part
  const at = [-0.62, -0.3, 0.02, 0.6];
  const bands = at.map((x) => {
    const r = bodyR(x) + 0.012;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.15, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.45, clearcoat: 0.5, side: THREE.DoubleSide }));
    m.rotation.z = Math.PI / 2; m.position.x = x;
    spin.add(m);
    return m;
  });
  st.onFit = (w, h) => { const s = Math.min(1, (w / h) / 2.6); part.scale.setScalar(s); };

  // drag about the axis with inertia, the pointer tilts the whole part
  let vel = 0, dragging = false, px = 0, tiltX = 0, tiltY = 0, tx = 0, ty = 0;
  const el = st.renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); st.kick(); });
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    tx = ((e.clientY - r.top) / r.height - 0.5) * 0.5; ty = ((e.clientX - r.left) / r.width - 0.5) * 0.6;
    if (dragging) { const d = (e.clientX - px) * 0.012; spin.rotation.x += d; vel = d; px = e.clientX; }
    st.kick();
  });
  const up = () => { dragging = false; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', () => { tx = 0; ty = 0; st.kick(); });

  st.tick = () => {
    if (!dragging && Math.abs(vel) > 1e-4) { spin.rotation.x += vel; vel *= 0.94; }
    tiltX += (tx - tiltX) * (reduce ? 1 : 0.1); tiltY += (ty - tiltY) * (reduce ? 1 : 0.1);
    part.rotation.set(-0.35 + tiltX, tiltY, 0);
    return dragging || Math.abs(vel) > 1e-4 || Math.abs(tx - tiltX) > 1e-3 || Math.abs(ty - tiltY) > 1e-3;
  };

  let shown = false, colors = null;
  st.onShow = () => {
    if (shown || reduce || !G()) return;
    shown = true;
    st.hold();
    G().fromTo(part.position, { x: -4.5 }, { x: 0, duration: 1.3, ease: 'expo.out' });
    G().fromTo(spin.rotation, { x: -Math.PI * 3 }, { x: 0, duration: 1.6, ease: 'expo.out' });
    G().fromTo(bands.map((b) => b.scale), { x: 0.2, y: 0.2, z: 0.2 }, { x: 1, y: 1, z: 1, duration: 0.8, stagger: 0.09, delay: 0.5, ease: 'back.out(2.4)', onComplete: () => st.free() });
  };

  return {
    setBands(hexes) {
      const first = !colors;
      const changed = hexes.map((h, i) => !colors || colors[i] !== h);
      colors = hexes.slice();
      if (first || reduce || !G()) { bands.forEach((b, i) => b.material.color.set(hexes[i])); st.kick(); return; }
      st.hold();
      let pending = 0;
      const done = () => { if (--pending <= 0) st.free(); };
      bands.forEach((b, i) => {
        if (!changed[i]) return;
        pending += 2;
        const to = new THREE.Color(hexes[i]);
        G().to(b.material.color, { r: to.r, g: to.g, b: to.b, duration: 0.45, ease: 'power2.out', onComplete: done });
        G().fromTo(b.scale, { x: 1.9, y: 1.18, z: 1.18 }, { x: 1, y: 1, z: 1, duration: 0.7, ease: 'elastic.out(1, 0.45)', onComplete: done });
      });
      pending++;
      G().to(spin.rotation, { x: `+=${Math.PI * 2}`, duration: 1.1, ease: 'power3.inOut', onComplete: done });
    },
    dispose: () => st.dispose(),
  };
}

/* ---------- LED circuit ---------- */
// colour bands for a resistance value: two digits, multiplier, gold tolerance
const DIG = ['#2f2925', '#8a5a3c', '#c9483a', '#e08a3c', '#e8c547', '#6f9a5b', '#5d7fae', '#8a6aa6', '#9a948d', '#f7f3ec'];
export function bandsFor(ohm) {
  const e = Math.floor(Math.log10(ohm)) - 1, d = Math.round(ohm / 10 ** e);
  return [DIG[Math.floor(d / 10)], DIG[d % 10], DIG[Math.max(0, Math.min(9, e))], '#c8a24a'];
}

export function createLed3D(host) {
  const st = stage(host, { fov: 32, z: 7.5 });
  if (!st) return null;
  const { scene, camera } = st;
  lights(scene);
  camera.position.set(0, 3.6, 6.4); camera.lookAt(0, 0, 0);
  const board = new THREE.Group(); scene.add(board);

  // the loop: a rounded rectangle on the board
  const Wd = 2.6, Hd = 1.25, rr = 0.35;
  const path = new THREE.CurvePath();
  const P = (x, z) => new THREE.Vector3(x, 0.06, z);
  const seg = (a, b) => path.add(new THREE.LineCurve3(a, b));
  const arc = (cx, cz, a0) => path.add(new THREE.QuadraticBezierCurve3(P(cx + rr * Math.cos(a0), cz + rr * Math.sin(a0)), P(cx + rr * (Math.cos(a0) + Math.cos(a0 + Math.PI / 2)), cz + rr * (Math.sin(a0) + Math.sin(a0 + Math.PI / 2))), P(cx + rr * Math.cos(a0 + Math.PI / 2), cz + rr * Math.sin(a0 + Math.PI / 2))));
  // clockwise seen from above, starting at the battery's + terminal on the left side
  seg(P(-Wd, Hd - rr), P(-Wd, -Hd + rr)); arc(-Wd + rr, -Hd + rr, Math.PI);
  seg(P(-Wd + rr, -Hd), P(Wd - rr, -Hd)); arc(Wd - rr, -Hd + rr, -Math.PI / 2);
  seg(P(Wd, -Hd + rr), P(Wd, Hd - rr)); arc(Wd - rr, Hd - rr, 0);
  seg(P(Wd - rr, Hd), P(-Wd + rr, Hd)); arc(-Wd + rr, Hd - rr, Math.PI / 2);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(Wd * 2 + 1.2, 0.12, Hd * 2 + 1.1), new THREE.MeshPhysicalMaterial({ color: 0x1d4a42, roughness: 0.55, clearcoat: 0.4 }));
  plate.position.y = -0.06; board.add(plate);
  const wireGeo = new THREE.TubeGeometry(path, 260, 0.04, 10, true);
  const wire = new THREE.Mesh(wireGeo, new THREE.MeshStandardMaterial({ color: 0xd08a52, metalness: 1, roughness: 0.32 }));
  board.add(wire);

  // battery on the left edge
  const batt = new THREE.Group();
  const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.3, 40), new THREE.MeshPhysicalMaterial({ color: 0x1a1f20, roughness: 0.35, clearcoat: 0.8 }));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.42, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.8, roughness: 0.3 }));
  band.position.y = 0.38;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 24), metal()); cap.position.y = 0.71;
  batt.add(cell, band, cap); batt.rotation.x = Math.PI / 2; batt.position.set(-Wd, 0.36, 0);
  board.add(batt);

  // the series resistor on the bottom edge, with bands for the value it really is
  const res = new THREE.Group();
  res.add(resistorBody(0.42));
  const rb = [-0.62, -0.3, 0.02, 0.6].map((x) => {
    const r = (bodyR(x) + 0.012) * 0.42;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.065, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.45, clearcoat: 0.5, side: THREE.DoubleSide }));
    m.rotation.z = Math.PI / 2; m.position.x = x * 0.42; res.add(m); return m;
  });
  res.position.set(0, 0.2, -Hd);
  board.add(res);

  // the LED on the right edge: epoxy dome, a bright die inside, its glow and the light it throws on the board
  const led = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, transmission: 0.55, thickness: 0.5, transparent: true, opacity: 0.9, emissive: 0x000000, clearcoat: 1 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), lensMat); dome.position.y = 0.62;
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.5, 40), lensMat); can.position.y = 0.37;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.08, 40), lensMat); rim.position.y = 0.12;
  const dieMat = new THREE.MeshBasicMaterial({ color: 0x333333 });
  const die = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), dieMat); die.position.y = 0.45;
  const legs = [-0.1, 0.1].map((x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 10), metal()); m.position.set(x, -0.02, 0); return m; });
  led.add(rim, can, dome, die, ...legs);
  led.position.set(Wd, 0.06, 0);
  board.add(led);
  const glowC = document.createElement('canvas'); glowC.width = glowC.height = 128;
  { const g = glowC.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
  const glowTex = new THREE.CanvasTexture(glowC); glowTex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.position.set(Wd, 0.55, 0); glow.scale.setScalar(2.2);
  board.add(glow);
  const lamp = new THREE.PointLight(0xffffff, 0, 6, 2); lamp.position.set(Wd, 0.7, 0); board.add(lamp);

  // electrons: they flow from − round to +, so they run the loop opposite to conventional current
  const N = 22;
  const eMat = new THREE.MeshBasicMaterial({ color: 0xbff3e4 });
  const electrons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 12, 8), eMat, N);
  board.add(electrons);
  const eGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: glowTex, color: 0x9ccfbf, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }), N);
  board.add(eGlow);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
  let phase = 0, speed = 0, on = false, paused = reduce, level = 0;
  const placeElectrons = () => {
    q.copy(camera.quaternion);
    for (let i = 0; i < N; i++) {
      const t = (((i / N) - phase) % 1 + 1) % 1;
      path.getPointAt(t, pos); pos.y += 0.02;
      const s = on ? 1 : 0.0001;
      m4.compose(pos, new THREE.Quaternion(), one.set(s, s, s)); electrons.setMatrixAt(i, m4);
      m4.compose(pos, q, one.set(s, s, s)); eGlow.setMatrixAt(i, m4);
    }
    electrons.instanceMatrix.needsUpdate = true; eGlow.instanceMatrix.needsUpdate = true;
  };

  // drag turns the board; it eases back to its resting angle when released
  let yaw = 0, tYaw = 0, dragging = false, px = 0;
  const el = st.renderer.domElement;
  el.addEventListener('pointerdown', (e) => { dragging = true; px = e.clientX; el.setPointerCapture(e.pointerId); st.kick(); });
  el.addEventListener('pointermove', (e) => { if (!dragging) return; tYaw = Math.max(-0.9, Math.min(0.9, tYaw + (e.clientX - px) * 0.008)); px = e.clientX; st.kick(); });
  const up = () => { dragging = false; tYaw = 0; st.kick(); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);

  st.onFit = (w, h) => { const s = Math.min(1, (w / h) / 1.9); board.scale.setScalar(s * 0.92); };
  let last = 0;
  st.tick = (now) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    yaw += (tYaw - yaw) * (reduce ? 1 : 1 - Math.pow(0.001, dt));
    board.rotation.y = yaw;
    const flowing = on && !paused && st.visible;
    if (flowing) phase = (phase + dt * speed) % 1;
    placeElectrons();
    const more = flowing || dragging || Math.abs(tYaw - yaw) > 1e-3;
    if (!more) last = 0;
    return more;
  };

  let shown = false;
  st.onShow = () => {
    if (shown || reduce || !G()) { st.kick(); return; }
    shown = true;
    st.hold();
    const parts = [batt, res, led];
    G().fromTo(board.rotation, { x: -0.6 }, { x: 0, duration: 1.2, ease: 'expo.out' });
    G().fromTo(parts.map((p) => p.position), { y: 2.4 }, { y: (i) => [0.36, 0.2, 0.06][i], duration: 0.9, stagger: 0.12, delay: 0.15, ease: 'back.out(1.6)' });
    const total = wireGeo.index.count;
    wireGeo.setDrawRange(0, 0);
    G().to({ v: 0 }, { v: 1, duration: 1.3, delay: 0.1, ease: 'power2.inOut', onUpdate() { wireGeo.setDrawRange(0, Math.round(total * this.targets()[0].v)); }, onComplete: () => st.free() });
  };

  return {
    set({ lit, color, k, bands }) {
      const was = on;
      on = lit; speed = 0.04 + k * 0.32;
      const c = new THREE.Color(color), target = lit ? 0.35 + k * 0.65 : 0;
      if (bands) rb.forEach((b, i) => b.material.color.set(bands[i]));
      const apply = (v) => {
        level = v;
        lensMat.color.copy(c).lerp(new THREE.Color(0xffffff), 0.35);
        lensMat.emissive.copy(c).multiplyScalar(v * 0.9);
        dieMat.color.copy(c).lerp(new THREE.Color(0xffffff), v * 0.6).multiplyScalar(0.25 + v * 0.75);
        glow.material.color.copy(c); glow.material.opacity = v * 0.95; glow.scale.setScalar(1.4 + v * 1.8);
        lamp.color.copy(c); lamp.intensity = v * 9;
      };
      if (reduce || !G()) apply(target);
      else { st.hold(); G().to({ v: level }, { v: target, duration: 0.5, ease: 'power2.out', onUpdate() { apply(this.targets()[0].v); }, onComplete: () => st.free() }); }
      if (lit !== was) placeElectrons();
      st.kick();
    },
    setPaused(v) { paused = v; st.kick(); },
    get paused() { return paused; },
    dispose: () => st.dispose(),
  };
}
