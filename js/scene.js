/*
 * Hero scene (three.js).
 * - backdrop: analytic four-sine contour field, drawn in a full-screen shader
 * - the subject: the profile photograph on a plane, fitted to the layout's box
 * - the "core": a low-poly microchip worn over the subject. It burns away
 *   crown-to-chin with a cyan front, then exists only where the cursor has
 *   just been (a liquid-edged trail mask). A faint wireframe wave scans it.
 * Light on purpose: DPR <= 1.25, no shadows, no post, no reflections.
 */
import * as THREE from 'three';
import { subscribe, reduceMotion, hoverNone, FPS60 } from './animations.js';

const P = {
  pointerLerp: 0.17,
  pitch: THREE.MathUtils.degToRad(7),
  yaw: THREE.MathUtils.degToRad(9),
  subjectParallax: 0.02,
  trailSamples: 26,
  brush: 0.46,
  idleBrush: 0.28,
  taperIdle: 1.9 * 1.6,
  taperFast: 1.25,
  paceAttack: 0.09,
  paceRelease: 0.205,
  pacePeak: 0.029,
  revealWarp: 1.29,
  bgRevealOpacity: 0.55,
  waveMs: 3100,
  waveEvery: 1200,
  wavePeak: 0.16,
  autoSweepAmount: 0,
};

const read = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

// The low-poly chip over the photo. Off: the hero shows the photo alone; the cursor
// reveal and the wireframe wave belong to the chip, so they switch off with it.
const SHOW_CORE = false;

export function getSceneTier() {
  const coarse = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const mobile = innerWidth < 768 || (coarse && innerWidth < 1024);
  return mobile
    ? { name: 'mobile', dpr: 1, reveal: false, wire: false, pointerEnabled: false, frameInterval: FPS60 }
    : { name: 'desktop', dpr: 1.25, reveal: SHOW_CORE, wire: SHOW_CORE, pointerEnabled: !coarse, frameInterval: FPS60 };
}

const NOISE_GLSL = `
float rv_h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rv_n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(rv_h(i), rv_h(i+vec2(1,0)), u.x), mix(rv_h(i+vec2(0,1)), rv_h(i+vec2(1,1)), u.x), u.y); }
`;

export function createScene({ canvas, hero, fitBox, photo, onReady, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
  } catch (err) {
    onError?.('WebGL', err);
    return null;
  }
  let tier = getSceneTier();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier.dpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const BG = new THREE.Color(read('--background'));
  const SOFT = new THREE.Color(read('--surface-soft'));
  const ACCENT = new THREE.Color(read('--accent'));
  const INK = new THREE.Color(read('--foreground'));
  renderer.setClearColor(BG, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);
  const visH = 2 * 10 * Math.tan(THREE.MathUtils.degToRad(15));

  /* ---------------- trail mask (2D canvas -> texture) ---------------- */
  const trailCv = document.createElement('canvas');
  trailCv.width = 256; trailCv.height = 144;
  const tctx = trailCv.getContext('2d');
  const trailTex = new THREE.CanvasTexture(trailCv);
  trailTex.minFilter = THREE.LinearFilter; trailTex.magFilter = THREE.LinearFilter; trailTex.generateMipmaps = false;

  const shared = {
    uIntro: { value: 0 },
    uTrail: { value: trailTex },
    uRes: { value: new THREE.Vector2(1, 1) },
    uReveal: { value: tier.reveal ? 1 : 0 },
    uAccent: { value: ACCENT },
    uTime: { value: 0 },
    uWarp: { value: P.revealWarp },
  };

  /* ---------------- backdrop ---------------- */
  const bgMat = new THREE.ShaderMaterial({
    depthWrite: false, depthTest: false,
    uniforms: {
      ...shared,
      uBg: { value: BG }, uLine: { value: SOFT },
      uAspect: { value: 1 }, uBgReveal: { value: P.bgRevealOpacity },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }',
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform vec3 uBg, uLine; uniform float uAspect, uTime, uBgReveal, uReveal, uIntro, uWarp;
      uniform sampler2D uTrail;
      ${NOISE_GLSL}
      float field(vec2 p, float t){
        float f = sin(p.x * 1.0 + t * 0.6) * 0.5;
        f += sin(p.y * 0.85 - t * 0.45) * 0.45;
        f += sin((p.x + p.y) * 0.65 + t * 0.35) * 0.35;
        f += sin((p.x - p.y) * 0.95 - t * 0.55) * 0.25;
        return f * 0.5 + 0.5;
      }
      void main(){
        float t = uTime * 1.66;
        vec2 n = vec2((vUv.x * 2.0 - 1.0) * uAspect, vUv.y * 2.0 - 1.0) * 3.8;
        vec2 q = n + vec2(sin(n.y * 0.8 + t * 0.7), cos(n.x * 0.7 - t * 0.6)) * 0.37;
        float v = field(q, t) * 2.5;
        float d = abs(fract(v) - 0.5);
        float w = fwidth(v) * 1.4;
        float line = 1.0 - smoothstep(0.0, w, d);
        vec3 col = mix(uBg, uLine, line * 0.85);
        // the shadow of the revealed core: two greys banded by the field's parity
        vec2 s = vUv * vec2(uAspect, 1.0) * 2.9;
        vec2 wv = vec2(rv_n(s + uTime * 0.15), rv_n(s + 17.0 - uTime * 0.12)) - 0.5;
        float m = texture2D(uTrail, vUv + wv * 0.05 * uWarp).r;
        float shadow = step(0.08, m) * uBgReveal * uReveal * smoothstep(0.9, 1.0, uIntro);
        float band = mod(floor(v), 2.0);
        vec3 grey = vec3(mix(0.44, 0.62, band));
        grey = pow(grey, vec3(1.0 / 2.2));
        col = mix(col, mix(uBg, grey, 0.35), shadow);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -10;
  scene.add(backdrop);

  /* ---------------- composition root ---------------- */
  const root = new THREE.Group();
  scene.add(root);

  /* the subject */
  const subjectMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const subject = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), subjectMat);
  subject.renderOrder = 0;
  root.add(subject);
  let photoAspect = 0.8;

  /* the core: a low-poly chip */
  const core = new THREE.Group();
  const coreTilt = new THREE.Group();
  core.add(coreTilt);
  root.add(core);

  const revealify = (mat) => {
    mat.transparent = true;
    mat.depthWrite = true;
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, shared);
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', `uniform float uIntro, uReveal, uTime, uWarp; uniform sampler2D uTrail; uniform vec2 uRes; uniform vec3 uAccent;\n${NOISE_GLSL}\nvoid main() {`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          vec2 suv = gl_FragCoord.xy / uRes;
          float aspect = uRes.x / uRes.y;
          float nz = rv_n(suv * vec2(aspect, 1.0) * 7.0) * 0.6 + rv_n(suv * vec2(aspect, 1.0) * 19.0) * 0.4;
          float hgt = (1.0 - suv.y) * 0.55 + nz * 0.45;
          float front = smoothstep(0.14, 1.0, uIntro) * 1.12 - 0.04;
          float intact = smoothstep(front - 0.02, front + 0.02, hgt);
          vec2 s = suv * vec2(aspect, 1.0) * 2.9;
          vec2 wv = vec2(rv_n(s + uTime * 0.15), rv_n(s + 17.0 - uTime * 0.12)) - 0.5;
          float m = texture2D(uTrail, suv + wv * 0.05 * uWarp).r;
          float trail = (1.0 - step(m, 0.08)) * uReveal * smoothstep(0.85, 1.0, uIntro);
          float vis = max(intact, trail);
          if (vis < 0.5) discard;
          float glow = 4.0 * intact * (1.0 - intact);
          gl_FragColor.rgb = min(vec3(1.0), gl_FragColor.rgb + uAccent * glow * 4.0 * (1.0 - trail));`);
    };
    return mat;
  };

  const MAT = {
    pcb: revealify(new THREE.MeshStandardMaterial({ color: 0x0f1a1f, roughness: 0.75, metalness: 0.2, flatShading: true })),
    body: revealify(new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.45, metalness: 0.5, flatShading: true })),
    die: revealify(new THREE.MeshStandardMaterial({ color: 0xb6c1c8, roughness: 0.3, metalness: 0.85, flatShading: true })),
    pin: revealify(new THREE.MeshStandardMaterial({ color: 0xd9e2e6, roughness: 0.25, metalness: 0.9, flatShading: true })),
    smd: revealify(new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.6, metalness: 0.3 })),
    mark: revealify(new THREE.MeshBasicMaterial({ color: ACCENT })),
    trace: revealify(new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.75 })),
  };
  const parts = [];
  const add = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    coreTilt.add(m);
    parts.push(m);
    return m;
  };
  add(new THREE.BoxGeometry(5.6, 0.12, 4.2), MAT.pcb, 0, -0.36, 0);
  add(new THREE.BoxGeometry(2.2, 0.36, 2.2), MAT.body, 0, -0.12, 0);
  add(new THREE.BoxGeometry(1.1, 0.06, 1.1), MAT.die, 0, 0.09, 0);
  const mark = new THREE.Mesh(new THREE.CircleGeometry(0.08, 10), MAT.mark);
  mark.rotation.x = -Math.PI / 2; mark.position.set(-0.85, 0.065, -0.85);
  coreTilt.add(mark);
  const up = new THREE.Vector3(0, 1, 0);
  const pins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.05, 0.42), MAT.pin, 32);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  let n = 0;
  const pinGeoms = [];
  for (let side = 0; side < 4; side += 1) for (let i = 0; i < 8; i += 1) {
    const ang = (side * Math.PI) / 2;
    q.setFromAxisAngle(up, ang);
    const pos = new THREE.Vector3((i - 3.5) * 0.24, -0.26, 1.28).applyAxisAngle(up, ang);
    m4.compose(pos, q, new THREE.Vector3(1, 1, 1));
    pins.setMatrixAt(n, m4); n += 1;
    pinGeoms.push(m4.clone());
  }
  coreTilt.add(pins);
  const pts = [];
  for (let side = 0; side < 4; side += 1) {
    const ang = (side * Math.PI) / 2;
    for (let i = 0; i < 8; i += 2) {
      const t = (i - 3.5) * 0.24, bend = 0.35 + (i % 4) * 0.12;
      const a = new THREE.Vector3(t, -0.295, 1.5), b = new THREE.Vector3(t, -0.295, 1.5 + bend);
      const c = new THREE.Vector3(t + Math.sign(t || 1) * 0.5, -0.295, 2.0 + bend * 0.3);
      [a, b, b, c].forEach((p) => pts.push(p.clone().applyAxisAngle(up, ang)));
    }
  }
  coreTilt.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), MAT.trace));
  [[-2.2, -1.5], [-2.2, -1.2], [2.1, 1.5], [2.1, 1.2], [1.9, -1.6], [-1.8, 1.6]].forEach(([x, z]) => add(new THREE.BoxGeometry(0.22, 0.1, 0.12), MAT.smd, x, -0.25, z));

  /* wireframe of the core's own geometry, on the same pivot */
  const wirePos = [];
  const pushEdges = (geo, matrix) => {
    const e = new THREE.EdgesGeometry(geo, 20).applyMatrix4(matrix);
    const a = e.attributes.position.array;
    for (let i = 0; i < a.length; i += 1) wirePos.push(a[i]);
  };
  parts.forEach((m) => { m.updateMatrix(); pushEdges(m.geometry, m.matrix); });
  pinGeoms.forEach((mx) => pushEdges(pins.geometry, mx));
  const wireGeo = new THREE.BufferGeometry();
  wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wirePos, 3));
  const wireCol = INK.clone().lerp(new THREE.Color(1, 1, 1), 0.64);
  const wireMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: shared.uTime, uOpacity: { value: 0 }, uColor: { value: wireCol }, uTop: { value: 1 }, uBottom: { value: -1 }, uPeak: { value: P.wavePeak } },
    vertexShader: 'varying float vY; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying float vY; uniform float uTime, uOpacity, uTop, uBottom, uPeak; uniform vec3 uColor;
      void main(){
        float span = uTop - uBottom;
        float a = 0.0;
        for (int k = 0; k < 3; k++) {
          float age = mod(uTime * 1000.0 - float(k) * ${P.waveEvery.toFixed(1)}, ${(P.waveEvery * 3).toFixed(1)});
          float p = age / ${P.waveMs.toFixed(1)};
          if (p > 1.0) continue;
          float c = uTop - p * span;
          float d = (vY - c) / (0.15 * span);
          a += exp(-d * d);
        }
        gl_FragColor = vec4(uColor, min(1.0, a) * uPeak * uOpacity);
      }`,
  });
  const wire = new THREE.LineSegments(wireGeo, wireMat);
  wire.renderOrder = 5;
  coreTilt.add(wire);
  coreTilt.rotation.set(1.05, -0.5, 0.08);
  core.visible = SHOW_CORE;

  /* lights — no shadows */
  scene.add(new THREE.HemisphereLight(0xffffff, 0x1b1d24, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 6, 6);
  scene.add(key);
  const rim = new THREE.PointLight(ACCENT, 26, 14, 1.6);
  rim.position.set(-3, 2, 2);
  scene.add(rim);

  /* ---------------- layout: fit subject to the layout's box ---------------- */
  let W = 1, H = 1, rise = 0, riseStart = 0, introStart = 0, ready = false;
  const layout = { subjectBottom: 0, subjectH: 1, cx: 0 };
  function applyFit() {
    W = hero.clientWidth; H = hero.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    shared.uRes.value.set(W * renderer.getPixelRatio(), H * renderer.getPixelRatio());
    bgMat.uniforms.uAspect.value = W / H;
    bgMat.uniforms.uBgReveal.value = innerWidth <= 1023 ? 0 : P.bgRevealOpacity;
    shared.uReveal.value = tier.reveal ? 1 : 0;
    trailCv.width = 256; trailCv.height = Math.max(64, Math.round(256 * (H / W)));
    trailTex.image = trailCv; trailTex.needsUpdate = true;

    const perPx = visH / H;
    let topPx = 0, hPx = H;
    if (fitBox.offsetParent !== null && innerWidth < 1280) {
      const s = hero.getBoundingClientRect(), b = fitBox.getBoundingClientRect();
      topPx = b.top - s.top; hPx = b.height;
    } else {
      topPx = H * 0.06; hPx = H * 0.94;
    }
    let sh = hPx * perPx;
    const visW = visH * camera.aspect;
    if (sh * photoAspect > visW * 0.96) sh = (visW * 0.96) / photoAspect;
    const bottomY = visH / 2 - (topPx + hPx) * perPx;
    subject.scale.set(sh * photoAspect, sh, 1);
    subject.position.set(0, bottomY + sh / 2, 0);
    layout.subjectBottom = bottomY; layout.subjectH = sh;
    // the core sits over the upper third of the subject
    const coreW = sh * 0.62;
    core.scale.setScalar(coreW / 5.6);
    core.position.set(0, bottomY + sh * 0.7, 1.2);
    core.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(coreTilt);
    wireMat.uniforms.uTop.value = box.max.y; wireMat.uniforms.uBottom.value = box.min.y;
    if (!running) renderOnce();
  }

  /* ---------------- pointer, pace and the trail ---------------- */
  const ptr = { x: 0.3, y: 0.1, px: 0.3, py: 0.1 };
  const filt = { a: new THREE.Vector2(0.3, 0.1), b: new THREE.Vector2(0.3, 0.1) };
  const trail = [];
  let pace = 0, autoT = 0, trailDirty = true;
  const onMove = (e) => { ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = (e.clientY / innerHeight) * 2 - 1; };
  let bound = false;
  const bindPointer = () => {
    if (tier.pointerEnabled && !bound) { addEventListener('pointermove', onMove, { passive: true }); bound = true; }
    if (!tier.pointerEnabled && bound) { removeEventListener('pointermove', onMove); bound = false; }
  };
  bindPointer();
  if (hoverNone && tier.reveal) P.autoSweepAmount = innerWidth < 640 ? 0.55 : 0.76;

  function updateTrail(dt) {
    if (P.autoSweepAmount > 0) {
      autoT += dt / 1000;
      const a = P.autoSweepAmount;
      ptr.x = Math.sin(autoT * 0.9) * 0.45 * a;
      ptr.y = -0.25 + Math.sin(autoT * 1.7) * 0.25 * a;
    }
    const speed = Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py);
    ptr.px = ptr.x; ptr.py = ptr.y;
    const target = Math.min(1, speed / P.pacePeak);
    pace += (target - pace) * (target > pace ? P.paceAttack : P.paceRelease) * (dt / 16.7);
    trail.unshift([(ptr.x + 1) / 2, (ptr.y + 1) / 2]);
    if (trail.length > P.trailSamples) trail.length = P.trailSamples;
    const gate = THREE.MathUtils.smoothstep(pace, 0.06, 0.21);
    const tw = trailCv.width, th = trailCv.height;
    if (gate <= 0.001 && !trailDirty) return;
    tctx.fillStyle = '#000';
    tctx.fillRect(0, 0, tw, th);
    trailDirty = gate > 0.001;
    if (trailDirty && trail.length > 1) {
      const brush = P.brush * THREE.MathUtils.lerp(P.idleBrush, 1, pace);
      const taper = THREE.MathUtils.lerp(P.taperIdle, P.taperFast, pace);
      const r0 = brush * th * 0.8;
      tctx.lineCap = 'round';
      tctx.strokeStyle = '#fff';
      for (let i = 0; i < trail.length - 1; i += 1) {
        const wgt = Math.pow(1 - i / trail.length, taper);
        tctx.globalAlpha = Math.min(1, wgt * gate * 1.4);
        tctx.lineWidth = Math.max(1, r0 * 2 * wgt);
        tctx.beginPath();
        tctx.moveTo(trail[i][0] * tw, trail[i][1] * th);
        tctx.lineTo(trail[i + 1][0] * tw, trail[i + 1][1] * th);
        tctx.stroke();
      }
      tctx.globalAlpha = 1;
    }
    trailTex.needsUpdate = true;
  }

  /* ---------------- frame ---------------- */
  function frame(now, dt) {
    shared.uTime.value = now / 1000;
    if (ready && !reduceMotion) {
      const ti = (now - introStart) / 4000;
      shared.uIntro.value = Math.min(1, Math.max(0, ti));
      const tr = Math.min(1, (now - riseStart) / 2000);
      rise = riseStart ? 1 - (1 - tr) * (1 - tr) : 0;
    }
    const intro = shared.uIntro.value;
    wireMat.uniforms.uOpacity.value = tier.wire ? THREE.MathUtils.smoothstep(intro, 0.14, 1) : 0;

    // two cascaded filters: the core leans rather than snaps
    const k = P.pointerLerp;
    filt.a.x += (ptr.x - filt.a.x) * k; filt.a.y += (ptr.y - filt.a.y) * k;
    filt.b.x += (filt.a.x - filt.b.x) * k; filt.b.y += (filt.a.y - filt.b.y) * k;
    core.rotation.x = filt.b.y * P.pitch;
    core.rotation.y = filt.b.x * P.yaw + Math.sin(now * 0.00025) * 0.12;
    const perPx = visH / H;
    root.position.x = -filt.b.x * P.subjectParallax * (visH * camera.aspect) * 0.5;
    root.position.y = -(1 - rise) * 200 * perPx;
    rim.position.x = Math.cos(now * 0.0006) * 3.5;
    rim.position.z = 2 + Math.sin(now * 0.0006) * 2;

    if (tier.reveal) updateTrail(dt);
    renderer.render(scene, camera);
  }
  const renderOnce = () => frame(performance.now(), 16);

  /* ---------------- render gate ---------------- */
  let inView = true, running = false, stopLoop = null, tail = 0;
  const shouldRun = () => (inView || tail > 0) && !document.hidden && scrollY <= innerHeight * 1.15 && !(reduceMotion && ready && shared.uIntro.value >= 1);
  const loop = (now, dt) => {
    if (!inView) tail -= 1;
    if (!shouldRun()) { stopLoop?.(); stopLoop = null; running = false; return; }
    frame(now, dt);
  };
  const kick = () => { if (!running && shouldRun()) { running = true; stopLoop = subscribe(loop, () => tier.frameInterval()); } };
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) tail = 10; kick(); }).observe(hero);
  addEventListener('scroll', kick, { passive: true });
  document.addEventListener('visibilitychange', kick);

  let rq = 0, lastW = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(rq);
    rq = requestAnimationFrame(() => {
      const coarse = matchMedia('(hover: none) and (pointer: coarse)').matches;
      if (coarse && hero.clientWidth === lastW) return; // iOS URL bar: height-only changes ignored
      lastW = hero.clientWidth;
      const nt = getSceneTier();
      if (nt.name !== tier.name) { tier = nt; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier.dpr)); bindPointer(); }
      applyFit();
    });
  }).observe(hero);

  /* ---------------- load, prewarm, ready ---------------- */
  const loader = new THREE.TextureLoader();
  loader.load(photo, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 2;
    subjectMat.map = tex;
    subjectMat.needsUpdate = true;
    const img = tex.image;
    photoAspect = (img.naturalWidth || img.width) / (img.naturalHeight || img.height) || 0.8;
    applyFit();
    renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
      renderer.initTexture(tex);
      renderer.render(scene, camera);
      ready = true;
      onReady?.();
      kick();
    });
  }, undefined, () => onError?.(photo));

  return {
    tier,
    beginRise() {
      const now = performance.now();
      riseStart = now; introStart = now;
      if (reduceMotion) { rise = 1; shared.uIntro.value = 1; renderOnce(); }
      kick();
    },
  };
}
