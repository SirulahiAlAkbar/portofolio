/*
 * Hero scene: a solar system floating on the page itself, with no frame.
 * - the Sun lights eight planets on slightly tilted orbits; Earth has a Moon, Saturn its rings,
 *   an asteroid belt sits between Mars and Jupiter and a comet swings through on a long ellipse
 * - intro (GSAP): the Sun swells in, each orbit draws itself, then its planet pops onto it
 * - drag turns the system with inertia; the camera leans a little toward the pointer
 * - hover names a body; tap a planet and the camera flies to it while time slows down;
 *   tap empty space (or Escape) to fly back. Arrow keys turn, Enter visits the next planet
 * - a black hole hangs further out: a black horizon, a swirling accretion disk (shader), a lensed
 *   photon halo that always faces the camera, and dust spiralling in. Tap it to fly there
 * - cosmic dust (cosmicdust.js) fills the space around the Sun: a nebula behind, drifting grains in between
 * - scrolling away tips the system flat and pulls the camera in, then the canvas fades
 * Budget for a T480: resolution starts at 1.5x to 2x and steps down when frames take too long, no shadow maps, one point light, stops when off screen.
 * Distances and sizes are compressed so everything fits on one screen.
 */
import * as THREE from 'three';
import { galaxyCanvas } from './galaxy.js';
import { createCosmicDust } from './cosmicdust.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- procedural textures ---------- */
// integer hash: runs about 300,000 times per planet while the page opens, so no Math.sin and no closures here
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (t) => t * t * (3 - 2 * t);
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const a = hash(xi, yi, zi), b = hash(xi, yi + 1, zi), c = hash(xi, yi, zi + 1), d = hash(xi, yi + 1, zi + 1);
  const a1 = a + (hash(xi + 1, yi, zi) - a) * xf, b1 = b + (hash(xi + 1, yi + 1, zi) - b) * xf;
  const c1 = c + (hash(xi + 1, yi, zi + 1) - c) * xf, d1 = d + (hash(xi + 1, yi + 1, zi + 1) - d) * xf;
  const e = a1 + (b1 - a1) * yf;
  return e + (c1 + (d1 - c1) * yf - e) * zf;
}
const fbm = (x, y, z) => { let v = 0, a = 0.5, f = 1; for (let i = 0; i < 4; i++) { v += a * noise3(x * f, y * f, z * f); f *= 2.03; a *= 0.5; } return v; };
const seenRgb = {};
const rgb = (h) => (seenRgb[h] ||= [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function sphereTexture(paint, W = 256, H = 128) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), img = g.createImageData(W, H);
  for (let y = 0; y < H; y++) {
    const lat = (y / H - 0.5) * Math.PI;
    for (let x = 0; x < W; x++) {
      const lon = (x / W) * Math.PI * 2;
      const c = paint(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
      const k = (y * W + x) * 4;
      img.data[k] = c[0]; img.data[k + 1] = c[1]; img.data[k + 2] = c[2]; img.data[k + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// rocky body: one colour with soft mottling
const rocky = (base, dark, seed) => sphereTexture((x, y, z) => mix(rgb(base), rgb(dark), Math.max(0, fbm(x * 2.4 + seed, y * 2.4, z * 2.4) - 0.35) * 1.6));
// gas giant: soft latitude bands with a little turbulence
const banded = (cols, seed) => sphereTexture((x, y, z) => {
  const v = (y + 1) / 2 + (fbm(x * 3 + seed, y * 8, z * 3) - 0.5) * 0.08;
  const m = cols.length - 1, f = (((v * m * 3) % m) + m) % m;
  const i = Math.floor(f);
  return mix(rgb(cols[i]), rgb(cols[Math.min(cols.length - 1, i + 1)]), smooth(f - i));
});
const earthTex = () => sphereTexture((x, y, z) => {
  const n = fbm(x * 1.7 + 7, y * 1.7 + 3, z * 1.7 + 1);
  if (Math.abs(y) > 0.92 - n * 0.1) return rgb('#f2f3ef');
  if (n > 0.55) return mix(rgb('#a8bd93'), rgb('#d9cfa8'), Math.min(1, (n - 0.55) * 6));
  return mix(rgb('#5f86a8'), rgb('#86a9c6'), n / 0.55);
});
function ringTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d');
  for (let r = 60; r < 128; r++) {
    const a = r < 66 ? 0 : (0.25 + 0.55 * noise3(r * 0.23, 1, 2)) * (r > 122 ? (128 - r) / 6 : 1);
    g.strokeStyle = `rgba(226, 214, 186, ${a.toFixed(3)})`;
    g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function dotTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 32;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 14, 0, Math.PI * 2); g.fill();
  return new THREE.CanvasTexture(cv);
}
function glowTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  gr.addColorStop(0.6, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------- planets: orbit radius, size, texture, tilt of orbit, axial tilt ---------- */
const PLANETS = [
  { r: 1.55, s: 0.085, tex: () => rocky('#b5b2aa', '#7f7c76', 1), inc: 0.06 },
  { r: 2.1, s: 0.15, tex: () => banded(['#e9dfc3', '#d9cba6', '#efe6cf'], 2), inc: 0.03 },
  { r: 2.75, s: 0.16, tex: earthTex, inc: 0, moon: true, axis: 0.41 },
  { r: 3.35, s: 0.115, tex: () => rocky('#c79b8d', '#9a6f63', 4), inc: 0.03, axis: 0.44 },
  { r: 4.75, s: 0.44, tex: () => banded(['#e8dccb', '#cbb89f', '#efe5d6', '#b9a58f', '#ded2bf'], 5), inc: 0.02, axis: 0.05 },
  { r: 5.85, s: 0.36, tex: () => banded(['#ece0bd', '#d8c79f', '#f1e8cc'], 6), inc: 0.04, ring: true, axis: 0.47 },
  { r: 6.75, s: 0.24, tex: () => banded(['#c4e0dc', '#b3d4d1', '#cde5e1'], 7), inc: 0.01, axis: 1.7 },
  { r: 7.55, s: 0.23, tex: () => banded(['#8aa3cf', '#7690c0', '#9bb1d6'], 8), inc: 0.03, axis: 0.49 },
];

export function createSolarScene({ canvas, hero, label, text, dark = false, gsap = null, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) { onError?.(err); return null; }
  let quality = Math.max(1.5, Math.min(devicePixelRatio || 1, 2)), slow = 0, seen = 0;
  renderer.setPixelRatio(quality);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const home = new THREE.Vector3(0, 7.2, 17);
  const say = (k, ...a) => (text ? text(k, ...a) : k);

  const sunLight = new THREE.PointLight(0xfff4e0, 3.4, 0, 0);
  const amb = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(sunLight, amb);

  const sys = new THREE.Group();
  scene.add(sys);

  // sun + two glow layers
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), new THREE.MeshBasicMaterial({ color: 0xfbecc4, toneMapped: false }));
  sun.userData.kind = 'sun';
  sys.add(sun);
  const gtex = glowTexture();
  const glowA = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: 0xffe9b8, transparent: true, depthWrite: false, opacity: 0.9 }));
  const glowB = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: 0xfff6dc, transparent: true, depthWrite: false, opacity: 0.5 }));
  glowA.scale.setScalar(2.6); glowB.scale.setScalar(5.2);
  sys.add(glowA, glowB);

  const cosmic = createCosmicDust({ renderer, reduce });
  scene.add(cosmic.nebula);
  sys.add(cosmic.grains);
  const sunNdc = new THREE.Vector3();

  // orbits, planets, hit proxies
  const lineMat = () => new THREE.LineBasicMaterial({ color: 0x161b22, transparent: true, opacity: 0.16, depthWrite: false });
  const SEG = 256;
  const proxyGeo = new THREE.SphereGeometry(1, 12, 8);
  const proxyMat = new THREE.MeshBasicMaterial();
  const bodies = PLANETS.map((p, i) => {
    const plane = new THREE.Group();
    plane.rotation.set(p.inc, i * 0.7, p.inc * 0.6);
    sys.add(plane);
    const pts = [];
    for (let k = 0; k <= SEG; k++) { const a = (k / SEG) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * p.r, 0, Math.sin(a) * p.r * 0.985)); }
    const orbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat());
    plane.add(orbit);
    const holder = new THREE.Group();
    plane.add(holder);
    const tilt = new THREE.Group();
    tilt.rotation.z = p.axis || 0;
    holder.add(tilt);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(p.s, 40, 28), new THREE.MeshStandardMaterial({ map: p.tex(), roughness: 0.9, metalness: 0 }));
    tilt.add(mesh);
    if (p.ring) {
      const ring = new THREE.Mesh(new THREE.RingGeometry(p.s * 1.25, p.s * 2.2, 96), new THREE.MeshStandardMaterial({ map: ringTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 1 }));
      ring.rotation.x = -Math.PI / 2;
      tilt.add(ring);
    }
    let moon = null;
    if (p.moon) {
      moon = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), new THREE.MeshStandardMaterial({ map: rocky('#d9d6cf', '#a19e98', 9), roughness: 1 }));
      holder.add(moon);
    }
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.scale.setScalar(Math.max(p.s * 1.9, 0.3));
    proxy.visible = false;
    proxy.userData = { kind: 'planet', idx: i };
    holder.add(proxy);
    return {
      ...p, plane, orbit, holder, mesh, moon, proxy,
      angle: (i * 2.399) % (Math.PI * 2),          // golden-angle spread so they start apart
      speed: 0.55 / Math.pow(p.r, 1.5),
      grow: { x: reduce ? 1 : 0, v: 0 }, show: reduce ? 1 : 0, hover: 0,
    };
  });

  // asteroid belt
  const beltN = 650;
  const bp = new Float32Array(beltN * 3);
  for (let i = 0; i < beltN; i++) {
    const a = Math.random() * Math.PI * 2, r = 3.85 + (Math.random() + Math.random() - 1) * 0.28;
    bp.set([Math.cos(a) * r, (Math.random() - 0.5) * 0.12, Math.sin(a) * r], i * 3);
  }
  const beltGeo = new THREE.BufferGeometry();
  beltGeo.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const dot = dotTexture();
  const beltMat = new THREE.PointsMaterial({ map: dot, alphaTest: 0.4, color: 0x8f8a80, size: 0.04, transparent: true, opacity: reduce ? 0.9 : 0, depthWrite: false });
  const belt = new THREE.Points(beltGeo, beltMat);
  sys.add(belt);

  // comet: long ellipse, faster near the Sun, with a fading tail
  const cometPlane = new THREE.Group();
  cometPlane.rotation.set(0.5, 2.2, -0.25);
  sys.add(cometPlane);
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: 0xf5f7f2 }));
  comet.userData.kind = 'comet';
  cometPlane.add(comet);
  const TAIL = 40;
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xdfeee8, transparent: true, opacity: 0.7, depthWrite: false });
  const tail = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 6), tailMat, TAIL);
  tail.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  tail.frustumCulled = false;
  scene.add(tail);
  const tailPts = Array.from({ length: TAIL }, () => new THREE.Vector3(0, -99, 0));
  let tailHead = 0, tailClock = 0, cometM = 2.4;
  const CA = 6.4, CE = 0.78;

  // background stars (ink dust on light, starlight on dark)
  const starN = 420, sp = new Float32Array(starN * 3);
  for (let i = 0; i < starN; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, rr = 34 + Math.random() * 14, s = Math.sqrt(1 - u * u);
    sp.set([s * Math.cos(th) * rr, u * rr, s * Math.sin(th) * rr], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ map: dot, alphaTest: 0.4, color: 0xffffff, size: 0.14, transparent: true, opacity: 0.8, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ---------- a distant spiral galaxy behind the system (painted texture, already tilted) ---------- */
  const galTex = new THREE.CanvasTexture(galaxyCanvas(384));
  galTex.colorSpace = THREE.SRGBColorSpace;
  const galaxy = new THREE.Sprite(new THREE.SpriteMaterial({ map: galTex, transparent: true, opacity: 0.85, depthWrite: false }));
  galaxy.scale.set(5.2, 5.2, 1);
  galaxy.position.set(6.4, 0.4, -17);
  scene.add(galaxy);

  /* ---------- black hole: horizon + disk + lensed halo + infalling dust ---------- */
  const BH = PLANETS.length;                       // focus index used for the black hole
  const bh = new THREE.Group();
  bh.position.set(-3.4, 0.5, -9);
  scene.add(bh);
  const bhR = 0.72;
  const bhTilt = new THREE.Group();
  bhTilt.rotation.set(0.22, 0, 0.32);
  bh.add(bhTilt);
  const horizon = new THREE.Mesh(new THREE.SphereGeometry(bhR, 48, 32), new THREE.MeshBasicMaterial({ color: 0x020304 }));
  bh.add(horizon);
  const bhU = {
    time: { value: 0 }, spin: { value: 1 }, glow: { value: 1 },
    inner: { value: new THREE.Color(0xfffbf0) }, outer: { value: new THREE.Color(0x7fc4b4) },
  };
  const diskNoise = `
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }`;
  const diskMat = new THREE.ShaderMaterial({
    uniforms: bhU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; uniform float spin; uniform float glow; uniform vec3 inner; uniform vec3 outer; varying vec2 vP;${diskNoise}
      void main(){
        float r = length(vP) / ${bhR.toFixed(2)};
        float a = atan(vP.y, vP.x);
        float sw = a + time * spin * 1.6 / pow(r, 1.5) + r * 1.8;      // inner rings turn faster
        float s = n(vec2(cos(sw) * 3.0 + r * 4.0, sin(sw) * 3.0)) * 0.6 + n(vec2(r * 14.0, sw * 2.0)) * 0.4;
        float fade = smoothstep(1.35, 1.7, r) * (1.0 - smoothstep(2.6, 4.2, r));
        float beam = 0.55 + 0.45 * sin(a + 1.2);                       // one side brighter, like a Doppler beam
        float k = clamp((r - 1.5) / 2.6, 0.0, 1.0);
        vec3 col = mix(inner, outer, k);
        float alpha = fade * (0.35 + s * 0.9) * beam * glow;
        gl_FragColor = vec4(col * (1.2 - k * 0.5), alpha);
      }`,
  });
  const disk = new THREE.Mesh(new THREE.RingGeometry(bhR * 1.3, bhR * 4.3, 128, 1), diskMat);
  disk.rotation.x = -Math.PI / 2;
  bhTilt.add(disk);
  // lensed halo: the far side of the disk bent up over the horizon, plus a thin photon ring
  const haloMat = new THREE.ShaderMaterial({
    uniforms: bhU, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time; uniform float spin; uniform float glow; uniform vec3 inner; uniform vec3 outer; varying vec2 vP;${diskNoise}
      void main(){
        float r = length(vP) / ${bhR.toFixed(2)};
        float a = atan(vP.y, vP.x);
        float ring = exp(-pow((r - 1.06) * 22.0, 2.0));                 // photon ring
        float arc = exp(-pow((r - 1.32) * 4.5, 2.0)) * (0.35 + 0.65 * pow(abs(sin(a)), 1.5));
        arc *= 0.55 + 0.45 * n(vec2(a * 5.0 - time * spin * 1.2, r * 6.0));
        float alpha = (ring * 0.95 + arc * 0.7) * glow;
        gl_FragColor = vec4(mix(inner, outer, clamp(r - 1.0, 0.0, 1.0)), alpha);
      }`,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(bhR * 5, bhR * 5), haloMat);
  bh.add(halo);
  // dust spiralling in
  const DUST = 260;
  const dustPos = new Float32Array(DUST * 3);
  const dust = Array.from({ length: DUST }, () => ({ r: bhR * (1.4 + Math.random() * 3), a: Math.random() * Math.PI * 2, y: (Math.random() - 0.5) * 0.06 }));
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3).setUsage(THREE.DynamicDrawUsage));
  const dustMat = new THREE.PointsMaterial({ map: dot, alphaTest: 0.4, color: 0xdff3ec, size: 0.045, transparent: true, depthWrite: false });
  const dustPts = new THREE.Points(dustGeo, dustMat);
  dustPts.frustumCulled = false;
  bhTilt.add(dustPts);
  const bhProxy = new THREE.Mesh(proxyGeo, proxyMat);
  bhProxy.scale.setScalar(bhR * 2.4);
  bhProxy.visible = false;
  bhProxy.userData = { kind: 'blackhole' };
  bh.add(bhProxy);
  const bhGrow = { v: reduce ? 1 : 0 };
  let bhHover = 0;

  /* ---------- state ---------- */
  let yaw = 0.3, yawV = 0, pitch = 0, scrollP = 0;
  let timeScale = { v: 1 };
  const focus = { k: 0, idx: -1 };
  const sunGrow = { v: reduce ? 1 : 0 };
  const spin = { v: 0 };
  const lean = new THREE.Vector2(), leanT = new THREE.Vector2();

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2(9, 9);
  const targets = [sun, comet, bhProxy, ...bodies.map((b) => b.proxy)];
  let hovered = null, drag = null;
  const rect = () => canvas.getBoundingClientRect();
  const toNdc = (e) => { const r = rect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const pick = () => {
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    return hit ? { kind: hit.object.userData.kind, idx: hit.object.userData.idx } : null;
  };
  const tw = (obj, vars) => {
    if (gsap && !reduce) return gsap.to(obj, { overwrite: true, ...vars });
    const { duration, ease, onComplete, ...rest } = vars;
    Object.assign(obj, rest);
    onComplete?.();
  };
  const flyTo = (i) => {
    if (i === focus.idx && focus.k > 0.5) return;
    if (focus.idx >= 0 && i !== focus.idx && focus.k > 0) {
      // hop: come part of the way back, switch target, fly in again
      tw(focus, { k: 0, duration: 0.6, ease: 'power2.in', onComplete: () => { focus.idx = i; tw(focus, { k: 1, duration: 1.4, ease: 'expo.out' }); } });
    } else { focus.idx = i; tw(focus, { k: 1, duration: 1.8, ease: 'expo.inOut' }); }
    tw(timeScale, { v: 0.12, duration: 1.2, ease: 'power2.out' });
  };
  const flyHome = () => {
    if (focus.idx < 0) return;
    tw(focus, { k: 0, duration: 1.5, ease: 'expo.inOut', onComplete: () => { focus.idx = -1; } });
    tw(timeScale, { v: 1, duration: 1.6, ease: 'power2.inOut' });
  };
  canvas.addEventListener('pointerdown', (e) => { toNdc(e); drag = { x: e.clientX, y: e.clientY, moved: 0, hit: pick() }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    toNdc(e);
    if (e.pointerType === 'mouse') leanT.set(ndc.x, ndc.y);
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.moved += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX; drag.y = e.clientY;
    yawV += dx * 0.0009;
    pitch = Math.max(-0.25, Math.min(0.5, pitch + dy * 0.0018));
  });
  const end = () => {
    if (drag && drag.moved < 6) {
      const h = drag.hit;
      if (h && h.kind === 'planet') { flyTo(h.idx); navigator.vibrate?.(6); }
      else if (h && h.kind === 'blackhole') { flyTo(BH); navigator.vibrate?.([6, 40, 10]); }
      else flyHome();
    }
    drag = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { if (!drag) { ndc.set(9, 9); leanT.set(0, 0); } });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft') yawV -= 0.025;
    else if (k === 'ArrowRight') yawV += 0.025;
    else if (k === 'ArrowUp') pitch = Math.max(-0.25, pitch - 0.08);
    else if (k === 'ArrowDown') pitch = Math.min(0.5, pitch + 0.08);
    else if (k === 'Enter' || k === ' ') flyTo((focus.idx + 1) % (bodies.length + 1));
    else if (k === 'Escape') flyHome();
    else return;
    e.preventDefault();
  });

  /* ---------- size: the system sits right of the copy on wide screens, above it on narrow ---------- */
  let narrow = false;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(quality); renderer.setSize(w, h, false);
    camera.aspect = w / h;
    narrow = w / h < 1;
    camera.fov = narrow ? 52 : w / h < 1.4 ? 38 : 32;
    if (narrow) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    else camera.setViewOffset(w, h, -w * 0.2, h * 0.02, w, h);
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  /* ---------- loop ---------- */
  const spring = (s, target, k, damp, dt) => { s.v += (target - s.x) * k * dt; s.v *= Math.pow(damp, dt * 60); s.x += s.v * dt; };
  const wp = new THREE.Vector3(), out = new THREE.Vector3(), camPos = new THREE.Vector3(), look = new THREE.Vector3(), lookNow = new THREE.Vector3();
  const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), sv = new THREE.Vector3();
  let last = performance.now(), running = false, clock = 0;

  const frame = () => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    // the first seconds are busy with loading, so they do not count
    if (clock > 3) {
      seen++; if (now - last > 24) slow++;
      if (seen >= 40) { if (slow > 24 && quality > 1) { quality = Math.max(1, quality - 0.25); resize(); } seen = slow = 0; }
    }
    last = now;
    const sdt = reduce ? 0 : dt * timeScale.v;
    clock += dt;
    if (!gsap) { const r = hero.getBoundingClientRect(); scrollP = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height))); }

    const h = drag ? null : pick();
    const key = h ? `${h.kind}${h.idx ?? ''}` : '';
    if (key !== (hovered ? `${hovered.kind}${hovered.idx ?? ''}` : '')) { hovered = h; canvas.style.cursor = h && (h.kind === 'planet' || h.kind === 'blackhole') ? 'pointer' : 'grab'; }
    if (drag && drag.moved > 6) canvas.style.cursor = 'grabbing';

    // system turn: drag inertia + slow drift; scrolling tips it flat
    yawV *= Math.pow(0.93, dt * 60);
    yaw += yawV + (reduce ? 0 : dt * 0.02);
    if (!drag) pitch *= Math.pow(0.985, dt * 60);
    sys.rotation.y = yaw + spin.v;
    sys.rotation.x = pitch + scrollP * 0.7;
    stars.rotation.y = yaw * 0.15;

    // sun
    const sg = sunGrow.v;
    sun.scale.setScalar(Math.max(0.001, sg));
    const breathe = reduce ? 1 : 1 + Math.sin(clock * 1.3) * 0.03;
    glowA.scale.setScalar(2.6 * sg * breathe);
    glowB.scale.setScalar(5.2 * sg * (2 - breathe));

    // planets
    bodies.forEach((b, i) => {
      b.angle += sdt * b.speed;
      b.holder.position.set(Math.cos(b.angle) * b.r, 0, Math.sin(b.angle) * b.r * 0.985);
      b.mesh.rotation.y += sdt * (i === 4 || i === 5 ? 1.4 : 0.6);
      if (b.moon) { const ma = clock * (reduce ? 0 : 1.6); b.moon.position.set(Math.cos(ma) * 0.3, Math.sin(ma) * 0.05, Math.sin(ma) * 0.3); }
      const over = (hovered && hovered.kind === 'planet' && hovered.idx === i) || focus.idx === i;
      b.hover += ((over ? 1 : 0) - b.hover) * Math.min(1, dt * 8);
      spring(b.grow, b.show * (1 + b.hover * 0.35), 90, 0.72, dt);
      b.holder.scale.setScalar(Math.max(0.001, b.grow.x));
      b.orbit.material.opacity = b.show * (0.16 + b.hover * 0.34) * (1 - focus.k * 0.6 * (focus.idx === i ? 0 : 1));
    });
    belt.rotation.y += sdt * 0.03;

    // black hole: disk turns, dust falls in, hover/focus makes it flare
    const bhOn = (hovered && hovered.kind === 'blackhole') || focus.idx === BH;
    bhHover += ((bhOn ? 1 : 0) - bhHover) * Math.min(1, dt * 5);
    bhU.time.value += sdt * (1 + bhHover * 1.5);
    bhU.glow.value = bhGrow.v * (1 + bhHover * 0.35);
    bh.scale.setScalar(Math.max(0.001, bhGrow.v));
    halo.quaternion.copy(camera.quaternion);
    for (let k = 0; k < DUST; k++) {
      const d = dust[k];
      d.a += sdt * 1.4 / Math.pow(d.r / bhR, 1.5);
      d.r -= sdt * 0.05 * (1 + bhHover * 2) * (bhR / d.r);
      if (d.r < bhR * 1.05) { d.r = bhR * (3.5 + Math.random()); d.a = Math.random() * Math.PI * 2; }
      dustPos[k * 3] = Math.cos(d.a) * d.r; dustPos[k * 3 + 1] = d.y; dustPos[k * 3 + 2] = Math.sin(d.a) * d.r;
    }
    dustGeo.attributes.position.needsUpdate = true;
    belt.visible = focus.k < 0.6;

    // comet: Kepler-ish, faster near the Sun
    cometM += sdt * 0.12;
    let E = cometM;
    for (let n = 0; n < 4; n++) E -= (E - CE * Math.sin(E) - cometM) / (1 - CE * Math.cos(E));
    comet.position.set(CA * (Math.cos(E) - CE), 0, CA * Math.sqrt(1 - CE * CE) * Math.sin(E));
    comet.visible = sunGrow.v > 0.9;
    if (!reduce && comet.visible) {
      tailClock += dt * 36;
      while (tailClock > 1) { tailClock -= 1; comet.getWorldPosition(tailPts[tailHead]); tailHead = (tailHead + 1) % TAIL; }
    }
    for (let k = 0; k < TAIL; k++) {
      const age = (tailHead - 1 - k + TAIL) % TAIL;          // 0 = newest
      const f = 1 - age / TAIL;
      m4.compose(tailPts[k], q0, sv.setScalar(comet.visible ? f * f * 0.9 : 0));
      tail.setMatrixAt(k, m4);
    }
    tail.instanceMatrix.needsUpdate = true;

    // camera: home view with a little pointer lean, flies to a planet when focused, dives on scroll
    lean.lerp(leanT, Math.min(1, dt * 3));
    camPos.copy(home);
    camPos.x += lean.x * 0.9; camPos.y += lean.y * 0.6;
    camPos.multiplyScalar(1 - scrollP * 0.32);
    look.set(0, 0, 0);
    if (focus.idx === BH && focus.k > 0) {
      bh.getWorldPosition(wp);
      const target = new THREE.Vector3().copy(wp).add(new THREE.Vector3(-1.6, 1.6, 9));
      camPos.lerp(target, focus.k);
      look.lerp(wp, focus.k);
    } else if (focus.idx >= 0 && focus.k > 0) {
      const b = bodies[focus.idx];
      b.mesh.getWorldPosition(wp);
      out.copy(wp).setY(0).normalize();
      const d = b.s * 10 + 1.5;
      const target = new THREE.Vector3().copy(wp).addScaledVector(out, d).add(new THREE.Vector3(0, d * 0.45, 0));
      // keep the planet left of centre on wide screens so the copy stays readable
      camPos.lerp(target, focus.k);
      look.lerp(wp, focus.k);
    }
    camera.position.copy(camPos);
    lookNow.lerp(look, focus.k > 0 && focus.k < 1 ? 0.25 : 1);
    camera.lookAt(lookNow);
    canvas.style.opacity = String(1 - Math.max(0, scrollP - 0.35) * 1.4);

    // label
    if (label) {
      const show = drag ? null : (hovered || (focus.idx === BH ? { kind: 'blackhole' } : focus.idx >= 0 ? { kind: 'planet', idx: focus.idx } : null));
      if (show) {
        let size = 0.6;
        if (show.kind === 'planet') { bodies[show.idx].mesh.getWorldPosition(wp); size = bodies[show.idx].s * bodies[show.idx].grow.x; }
        else if (show.kind === 'sun') sun.getWorldPosition(wp);
        else if (show.kind === 'blackhole') { bh.getWorldPosition(wp); size = bhR * 1.6; }
        else { comet.getWorldPosition(wp); size = 0.12; }
        wp.y += size + 0.12;
        wp.project(camera);
        const r = rect();
        const name = show.kind === 'planet' ? (say('scene.planets')[show.idx] || '') : say(`scene.${show.kind}`);
        if (label.textContent !== name) label.textContent = name;
        label.style.transform = `translate(${((wp.x + 1) / 2) * r.width}px, ${((1 - wp.y) / 2) * r.height}px) translate(-50%, -130%)`;
        label.classList.add('is-on');
      } else label.classList.remove('is-on');
    }

    camera.updateMatrixWorld();
    sun.getWorldPosition(sunNdc).project(camera);
    cosmic.update({ dt: sdt || (reduce ? 0 : dt), width: canvas.clientWidth || 1, height: canvas.clientHeight || 1, narrow, lean: leanT, on: ndc.x < 2 && !drag, yaw, scroll: scrollP, focus: focus.k, sun: sunNdc });
    renderer.render(scene, camera);
  };

  const play = () => { if (!running) { running = true; last = performance.now(); renderer.setAnimationLoop(frame); } };
  const pause = () => { if (running) { running = false; renderer.setAnimationLoop(null); } };
  new IntersectionObserver(([en]) => (en.isIntersecting ? play() : pause())).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  play();

  /* ---------- intro: sun swells, orbits draw outward, planets pop on ---------- */
  const intro = () => {
    if (!gsap || reduce) { sunGrow.v = 1; bhGrow.v = 1; cosmic.grow.value = 1; bodies.forEach((b) => { b.show = 1; }); beltMat.opacity = 0.9; return null; }
    bodies.forEach((b) => b.orbit.geometry.setDrawRange(0, 0));
    const tl = gsap.timeline();
    tl.to(sunGrow, { v: 1, duration: 1.6, ease: 'elastic.out(1, 0.55)' }, 0)
      .fromTo(spin, { v: -1.6 }, { v: 0, duration: 3.4, ease: 'expo.out' }, 0)
      .to(cosmic.grow, { value: 1, duration: 3.6, ease: 'power3.out' }, 0.2);
    bodies.forEach((b, i) => {
      const d = { n: 0 };
      tl.to(d, { n: SEG + 1, duration: 1.3, ease: 'power3.inOut', onUpdate: () => b.orbit.geometry.setDrawRange(0, Math.round(d.n)) }, 0.25 + i * 0.12)
        .to(b, { show: 1, duration: 0.01 }, 0.25 + i * 0.12 + 0.9);
    });
    tl.to(beltMat, { opacity: 0.9, duration: 1.2, ease: 'power2.out' }, 1.1)
      .to(bhGrow, { v: 1, duration: 2.2, ease: 'expo.out' }, 1.6);
    return tl;
  };

  const setTheme = (isDark) => {
    const blend = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
    cosmic.setTheme(isDark);
    sun.material.color.set(isDark ? 0xfff3cc : 0xffe3a3);
    amb.intensity = isDark ? 0.3 : 0.95;
    sunLight.intensity = isDark ? 3.8 : 3.2;
    bodies.forEach((b) => b.orbit.material.color.set(isDark ? 0xe9ece8 : 0x161b22));
    beltMat.color.set(isDark ? 0xa9a59c : 0x8f8a80);
    starMat.color.set(isDark ? 0xf4f6f2 : 0x1d2a2a);
    starMat.opacity = isDark ? 0.85 : 0.22;
    starMat.size = isDark ? 0.14 : 0.1;
    galaxy.material.blending = blend; galaxy.material.needsUpdate = true;
    galaxy.material.color.set(isDark ? 0xffffff : 0x7f9c94);
    galaxy.material.opacity = isDark ? 0.85 : 0.55;
    [diskMat, haloMat].forEach((m) => { m.blending = blend; m.needsUpdate = true; });
    bhU.outer.value.set(isDark ? 0x7fc4b4 : 0x3f7d72);
    bhU.inner.value.set(isDark ? 0xfffbf0 : 0xc9e3da);
    dustMat.color.set(isDark ? 0xdff3ec : 0x2f5b54);
    [glowA.material, glowB.material, tailMat].forEach((m) => { m.blending = blend; m.needsUpdate = true; });
    glowA.material.opacity = isDark ? 0.9 : 0.95;
    glowB.material.opacity = isDark ? 0.45 : 0.55;
    glowA.material.color.set(isDark ? 0xffe2a6 : 0xffdf9e);
  };
  setTheme(dark);

  return {
    pause, play, setTheme, intro, progress: cosmic.progress, refresh() {},
    setScroll(p) { scrollP = p; if (p > 0.15 && focus.idx >= 0) flyHome(); },
  };
}
