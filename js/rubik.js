/*
 * A 3x3 cube in three.js for the Lab.
 * Turn a layer by dragging across a sticker, with the face buttons, or with the keys U D L R F B
 * (Shift for the counter-clockwise turn). Dragging off the cube turns the whole cube to look round it.
 * Scramble plays 20 random turns; Rewind plays every turn back in reverse. Solving it after a
 * scramble is spotted by checking that each face shows one colour.
 * Renders only while something moves (shared stage from lab3d.js).
 */
import * as THREE from 'three';
import { stage, lights } from './lab3d.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = () => window.gsap;
// face colours by outward normal, in cube space
const FACE = { px: 0xc9483a, nx: 0xe08a3c, py: 0xf2efe8, ny: 0xe8c547, pz: 0x4f9a6b, nz: 0x3f6fb0 };
const AX = ['x', 'y', 'z'];
// standard notation: which layer turns and which way is clockwise seen from that face
const MOVES = { U: ['y', 1, -1], D: ['y', -1, 1], R: ['x', 1, -1], L: ['x', -1, 1], F: ['z', 1, -1], B: ['z', -1, 1] };

function stickerGeo() {
  const s = 0.41, r = 0.1, sh = new THREE.Shape();
  sh.moveTo(-s + r, -s); sh.lineTo(s - r, -s); sh.quadraticCurveTo(s, -s, s, -s + r); sh.lineTo(s, s - r); sh.quadraticCurveTo(s, s, s - r, s);
  sh.lineTo(-s + r, s); sh.quadraticCurveTo(-s, s, -s, s - r); sh.lineTo(-s, -s + r); sh.quadraticCurveTo(-s, -s, -s + r, -s);
  return new THREE.ShapeGeometry(sh, 4);
}

export function createRubik(host, { onState } = {}) {
  const st = stage(host, { fov: 30, z: 9 });
  if (!st) return null;
  const { scene, camera, renderer } = st;
  lights(scene);
  scene.environmentIntensity = 0.45;
  renderer.toneMappingExposure = 0.92;
  const cube = new THREE.Group(); scene.add(cube);
  const view = { rx: 0.5, ry: -0.65 };
  cube.rotation.set(view.rx, view.ry, 0);

  const bodyGeo = new THREE.BoxGeometry(0.96, 0.96, 0.96), bodyMat = new THREE.MeshPhysicalMaterial({ color: 0x141718, roughness: 0.45, clearcoat: 0.5 });
  const sGeo = stickerGeo(), mats = {};
  for (const k in FACE) mats[k] = new THREE.MeshPhysicalMaterial({ color: FACE[k], roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const cubies = [], stickers = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    const c = new THREE.Group();
    c.position.set(x, y, z); c.userData.home = c.position.clone();
    c.add(new THREE.Mesh(bodyGeo, bodyMat));
    const faces = [[x === 1, 'px', [0.485, 0, 0], [0, Math.PI / 2, 0]], [x === -1, 'nx', [-0.485, 0, 0], [0, -Math.PI / 2, 0]],
      [y === 1, 'py', [0, 0.485, 0], [-Math.PI / 2, 0, 0]], [y === -1, 'ny', [0, -0.485, 0], [Math.PI / 2, 0, 0]],
      [z === 1, 'pz', [0, 0, 0.485], [0, 0, 0]], [z === -1, 'nz', [0, 0, -0.485], [0, Math.PI, 0]]];
    for (const [on, key, p, r] of faces) {
      if (!on) continue;
      const s = new THREE.Mesh(sGeo, mats[key]);
      s.position.set(...p); s.rotation.set(...r); s.userData.face = key; s.userData.cubie = c;
      c.add(s); stickers.push(s);
    }
    cube.add(c); cubies.push(c);
  }

  // turn queue
  const queue = [], history = [];
  let turning = false, scrambled = false, moves = 0;
  const pivot = new THREE.Object3D(); cube.add(pivot);
  function turn(m, dur, record = true) { queue.push({ ...m, dur, record }); if (!turning) next(); }
  function next() {
    const m = queue.shift();
    if (!m) { turning = false; st.free(); report(); return; }
    if (!turning) { turning = true; st.hold(); }
    const i = AX.indexOf(m.axis);
    const layer = cubies.filter((c) => Math.round(c.position.getComponent(i)) === m.layer);
    pivot.rotation.set(0, 0, 0); pivot.updateMatrixWorld();
    layer.forEach((c) => pivot.attach(c));
    const done = () => {
      pivot.updateMatrixWorld();
      layer.forEach((c) => {
        cube.attach(c);
        c.position.set(Math.round(c.position.x), Math.round(c.position.y), Math.round(c.position.z));
        // snap the rotation to the nearest quarter turn so error never builds up
        const e = new THREE.Euler().setFromQuaternion(c.quaternion);
        c.rotation.set(Math.round(e.x / (Math.PI / 2)) * (Math.PI / 2), Math.round(e.y / (Math.PI / 2)) * (Math.PI / 2), Math.round(e.z / (Math.PI / 2)) * (Math.PI / 2));
      });
      if (m.record) { history.push(m); if (!m.scramble) moves++; } else if (m.undo) { history.pop(); moves = Math.max(0, moves - 1); }
      next();
    };
    const target = (m.dir * Math.PI) / 2;
    if (reduce || !G() || !m.dur) { pivot.rotation[m.axis] = target; done(); }
    else G().to(pivot.rotation, { [m.axis]: target, duration: m.dur, ease: m.dur < 0.15 ? 'power1.inOut' : 'back.out(1.6)', onComplete: done });
  }

  const solved = () => {
    const seen = {}, n = new THREE.Vector3(), q = new THREE.Quaternion();
    return stickers.every((s) => {
      s.getWorldQuaternion(q);
      q.premultiply(cube.getWorldQuaternion(new THREE.Quaternion()).invert());
      n.set(0, 0, 1).applyQuaternion(q).round();
      const k = `${n.x},${n.y},${n.z}`;
      return (seen[k] ||= s.userData.face) === s.userData.face;
    });
  };
  function report() {
    const ok = solved();
    if (ok && scrambled && moves) {
      scrambled = false;
      onState?.({ moves, solved: true });
      if (G() && !reduce) { st.hold(); G().to(view, { ry: view.ry + Math.PI * 2, duration: 1.4, ease: 'expo.inOut', onComplete: () => st.free() }); }
      return;
    }
    if (ok) { scrambled = false; moves = 0; history.length = 0; }
    onState?.({ moves, solved: false, scrambled, busy: turning, canRewind: history.length > 0 });
  }

  // pointer: drag a sticker to turn its layer, drag elsewhere to look round the cube
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), el = renderer.domElement;
  el.style.touchAction = 'none';
  let drag = null;
  const toNdc = (e) => { const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); return r; };
  el.addEventListener('pointerdown', (e) => {
    toNdc(e); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(stickers, false)[0];
    el.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, hit, done: false, rx: view.rx, ry: view.ry };
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag || drag.done) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.hit) {
      view.ry = drag.ry + dx * 0.008;
      view.rx = Math.max(-1.2, Math.min(1.2, drag.rx + dy * 0.008));
      st.kick(); return;
    }
    if (Math.hypot(dx, dy) < 14 || turning) return;
    drag.done = true;
    // the face normal and the sticker's cubie position, both in cube space
    const s = drag.hit.object, c = s.userData.cubie;
    const nq = c.quaternion.clone().multiply(s.quaternion);
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(nq).round();
    const p = c.position.clone();
    let best = null;
    for (const a of AX) {
      const axis = new THREE.Vector3(); axis[a] = 1;
      if (Math.abs(axis.dot(n)) > 0.5) continue;
      // where would this sticker go on screen if the layer turned a little the positive way?
      const q = new THREE.Quaternion().setFromAxisAngle(axis, 0.3);
      const p0 = p.clone().addScaledVector(n, 0.5), p1 = p0.clone().applyQuaternion(q);
      const s0 = p0.applyMatrix4(cube.matrixWorld).project(camera), s1 = p1.applyMatrix4(cube.matrixWorld).project(camera);
      const sx = s1.x - s0.x, sy = -(s1.y - s0.y), len = Math.hypot(sx, sy) || 1;
      const score = (dx * sx + dy * sy) / (len * Math.hypot(dx, dy));
      if (!best || Math.abs(score) > Math.abs(best.score)) best = { a, score, layer: Math.round(p[a]) };
    }
    if (best) turn({ axis: best.a, layer: best.layer, dir: best.score > 0 ? 1 : -1 }, 0.26);
  });
  const up = () => { drag = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);

  st.tick = () => { cube.rotation.x += (view.rx - cube.rotation.x) * 0.25; cube.rotation.y += (view.ry - cube.rotation.y) * 0.25; return Math.abs(view.rx - cube.rotation.x) + Math.abs(view.ry - cube.rotation.y) > 1e-4; };
  st.onFit = (w, h) => { camera.position.z = 10.4 * Math.max(1, 1 / (w / h)); };
  // the cube assembles itself the first time it is seen
  st.onShow = () => {
    if (st._shown) return;
    st._shown = true;
    if (reduce || !G()) return;
    st.hold();
    const tl = G().timeline({ onComplete: () => st.free() });
    cubies.forEach((c, i) => {
      const h = c.userData.home;
      tl.from(c.position, { x: h.x * 4, y: h.y * 4 + 2, z: h.z * 4, duration: 0.9, ease: 'expo.out' }, i * 0.018);
    });
    tl.from(view, { ry: view.ry - 2.4, duration: 1.6, ease: 'expo.out' }, 0);
  };

  return {
    move(name, prime) { const [axis, layer, dir] = MOVES[name]; turn({ axis, layer, dir: prime ? -dir : dir }, 0.26); },
    scramble() {
      if (turning) return;
      let last = '';
      for (let i = 0; i < 20; i++) {
        let k; do { k = 'UDRLFB'[Math.floor(Math.random() * 6)]; } while (k === last);
        last = k;
        const [axis, layer, dir] = MOVES[k];
        turn({ axis, layer, dir: Math.random() < 0.5 ? dir : -dir, scramble: true }, reduce ? 0 : 0.11);
      }
      scrambled = true; moves = 0;
      if (!turning) report();
    },
    rewind() {
      if (turning || !history.length) return;
      [...history].reverse().forEach((m) => turn({ axis: m.axis, layer: m.layer, dir: -m.dir, undo: true }, reduce ? 0 : 0.09, false));
      scrambled = false;
    },
    dispose: () => st.dispose(),
  };
}
