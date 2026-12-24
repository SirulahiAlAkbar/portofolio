/*
 * Footer globe: the real Earth (4096 px maps by Solar System Scope, CC BY 4.0, as packed for the three.js examples) rising from the bottom of the page.
 * - day and night follow the real sun: the terminator is placed from the current UTC time and date
 * - city lights glow on the night side, clouds drift, the oceans catch the sun, a thin blue atmosphere rims it
 * - pins: home (where school was too), the university, and the four dream countries.
 *   Arcs draw themselves out from home to each of them, a light travels along every arc that is shown
 * - a card shows the selected pin with its live local time; its arrows walk through every pin, even the ones
 *   on the far side, and turn the globe to each
 * - drag turns the globe; the pause button stops the clouds and the travelling lights; nothing renders off screen
 * - bright stars with fine rays stand behind the planet; they keep clear of the heading
 * Resolution starts high (1.5x to 2x) and steps down by itself when frames take too long, so a T480 stays smooth.
 */
import * as THREE from 'three';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const D2R = Math.PI / 180;

// Same mapping as SphereGeometry's UVs, so a lat/lon lands on the right pixel of an equirectangular map.
const toVec = (lat, lon, r = 1) => {
  const phi = (lon + 180) * D2R, theta = (90 - lat) * D2R;
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)).multiplyScalar(r);
};

// Where the sun stands overhead right now (good to a degree or so, plenty for a terminator).
function subsolar(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = (date.getTime() - start) / 864e5;
  const lat = 23.44 * Math.sin((2 * Math.PI * (day - 81)) / 365);
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return { lat, lon: -(hours - 12) * 15 };
}

const km = (a, b) => {
  const dLat = (b.lat - a.lat) * D2R, dLon = (b.lon - a.lon) * D2R;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * D2R) * Math.cos(b.lat * D2R) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

const vert = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vP; varying vec3 vE;
  void main() {
    vUv = uv; vP = position;
    vN = normalize(mat3(modelMatrix) * normal);
    vE = mat3(modelMatrix) * vec3(position.z, 0.0, -position.x);   // points east along the surface
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const frag = /* glsl */ `
  uniform sampler2D dayMap, nightMap, packMap;   // packMap: red = height, green = land, blue = clouds
  uniform vec3 sunDir; uniform float cloudShift;
  varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying vec3 vP; varying vec3 vE;

  // bicubic lookup: close up, the maps stay smooth instead of showing their pixels
  vec4 cubic(sampler2D m, vec2 uv) {
    vec2 size = vec2(textureSize(m, 0)), p = uv * size - 0.5, f = fract(p); p -= f;
    vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
    vec2 w12 = w1 + w2, a = (p - 0.5) / size, b = (p + 0.5 + w2 / w12) / size, c = (p + 2.5) / size;
    vec4 r = texture2D(m, vec2(b.x, a.y)) * w12.x * w0.y + texture2D(m, vec2(a.x, b.y)) * w0.x * w12.y
           + texture2D(m, b) * w12.x * w12.y + texture2D(m, vec2(c.x, b.y)) * w3.x * w12.y + texture2D(m, vec2(b.x, c.y)) * w12.x * w3.y;
    return max(r / (w12.x * w0.y + w0.x * w12.y + w12.x * w12.y + w3.x * w12.y + w12.x * w3.y), 0.0);
  }
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { return noise(p) * 0.53 + noise(p * 2.03) * 0.27 + noise(p * 4.1) * 0.2; }

  void main() {
    vec3 n0 = normalize(vN), v = normalize(cameraPosition - vW), east = normalize(vE), north = cross(n0, east);
    vec3 dayCol = cubic(dayMap, vUv).rgb;
    float land = smoothstep(0.3, 0.7, texture2D(packMap, vUv).g), sea = 1.0 - land;
    // relief from the height map, plus finer ground than the map can hold
    const vec2 e = vec2(1.0 / 4096.0, 1.0 / 2048.0);
    float gu = texture2D(packMap, vUv + vec2(e.x, 0.0)).r - texture2D(packMap, vUv - vec2(e.x, 0.0)).r;
    float gv = texture2D(packMap, vUv + vec2(0.0, e.y)).r - texture2D(packMap, vUv - vec2(0.0, e.y)).r;
    dayCol = mix(dayCol, dayCol * vec3(0.5, 0.68, 0.82), sea);
    float grain = fbm(vP * 320.0);
    vec3 n = normalize(n0 - (east * gu + north * gv) * 2.6 * land);
    dayCol *= mix(1.0, 0.86 + 0.28 * grain, land);

    float d0 = dot(n0, sunDir), d = dot(n, sunDir), day = smoothstep(-0.12, 0.22, d0);
    // clouds, with wispy edges that travel with them
    float a = cloudShift * 6.2831853, ca = cos(a), sa = sin(a);
    vec3 cp = vec3(vP.x * ca + vP.z * sa, vP.y, vP.z * ca - vP.x * sa);
    float cl = smoothstep(0.1, 0.85, cubic(packMap, vec2(vUv.x + cloudShift, vUv.y)).b);
    cl = clamp(cl * 1.08 - (1.0 - cl) * fbm(cp * 90.0) * 0.14, 0.0, 1.0);

    // city lights: every town is in the map; small ones are lifted, large ones burn toward white
    vec3 raw = max(cubic(nightMap, vUv).rgb - vec3(0.05, 0.06, 0.09), 0.0);
    float glow = dot(raw, vec3(0.45, 0.4, 0.15));
    vec3 lights = (vec3(1.0, 0.72, 0.38) * pow(glow, 0.8) * 2.3 + vec3(1.0, 0.93, 0.8) * glow * glow * 2.2) * (1.0 - cl * 0.75);

    // moonlight on the night side, so coasts and mountains still read
    float moon = max(dot(n, normalize(vec3(-0.45, 0.75, 0.5))), 0.0);
    vec3 nightCol = (dayCol * mix(vec3(0.42, 0.46, 0.56), vec3(0.2, 0.3, 0.42), sea) + vec3(0.004, 0.012, 0.03)) * (0.25 + 0.85 * moon) + lights;
    nightCol = mix(nightCol, vec3(0.13, 0.17, 0.25) * (0.3 + 0.8 * moon), cl * 0.5);
    vec3 lit = pow(dayCol, vec3(0.94)) * (0.2 + 1.15 * max(d, 0.0));
    lit = mix(lit, vec3(0.94, 0.96, 1.0) * (0.09 + 1.0 * max(d0, 0.0)), cl * 0.8);
    vec3 col = mix(nightCol, lit, day);
    vec3 h = normalize(sunDir + v);
    float hn = max(dot(n0, h), 0.0);
    col += (pow(hn, 36.0) * 0.5 + pow(hn, 220.0) * 0.5) * sea * (1.0 - cl) * day * vec3(0.6, 0.68, 0.74);
    col += vec3(0.5, 0.22, 0.06) * exp(-pow(d0 / 0.08, 2.0)) * 0.12;   // warm edge along the terminator
    float rim = pow(1.0 - max(dot(n0, v), 0.0), 2.8);
    col += rim * mix(vec3(0.07, 0.17, 0.38), vec3(0.32, 0.58, 1.0), smoothstep(-0.25, 0.4, d0)) * 0.75;
    gl_FragColor = vec4(col, 1.0);
  }`;

// Stars sit in screen space behind everything. aStar: size in px, warmth, phase. Large ones carry four fine rays.
const starVert = /* glsl */ `
  attribute vec3 aStar;
  uniform float dpr, time, drift, scale; uniform vec4 box;
  varying float vS; varying float vW; varying float vA;
  void main() {
    vec2 p = vec2(mod(position.x + drift + 1.0, 2.0) - 1.0, position.y);
    float s = aStar.x * scale;
    // keep the large ones off the heading and its text
    if (s > 7.0 && p.x > box.x && p.x < box.z && p.y > box.y && p.y < box.w) s = 2.5;
    vS = s; vW = aStar.y;
    vA = 0.82 + 0.18 * sin(time * (0.7 + fract(aStar.z) * 1.4) + aStar.z * 6.283);
    gl_Position = vec4(p, 0.9999, 1.0);
    gl_PointSize = max(s * dpr, 1.6);
  }`;
const starFrag = /* glsl */ `
  uniform vec3 cool, warm; uniform float dpr;
  varying float vS; varying float vW; varying float vA;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r = length(p), px = 2.0 / max(vS * dpr, 1.6), a;
    if (vS < 7.0) a = smoothstep(1.0, 0.25, r) * clamp(vS / 3.2, 0.35, 1.0);
    else {
      float w = max(0.028, px * 0.75);
      float rays = exp(-abs(p.y) / w) * pow(max(1.0 - abs(p.x), 0.0), 2.6) + exp(-abs(p.x) / w) * pow(max(1.0 - abs(p.y), 0.0), 2.6);
      a = smoothstep(0.13, 0.05, r) + 0.42 * exp(-r * 7.5) * smoothstep(1.0, 0.6, r) + rays * 0.85;
    }
    gl_FragColor = vec4(mix(cool, warm, vW), min(a, 1.0) * vA);
  }`;
const haloFrag = /* glsl */ `
  uniform vec3 sunDir;
  varying vec3 vN; varying vec3 vW;
  void main() {
    vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
    float k = pow(max(0.0, 0.62 - dot(n, v)), 2.4);
    float lit = 0.35 + 0.65 * smoothstep(-0.4, 0.5, dot(n, sunDir));
    gl_FragColor = vec4(vec3(0.32, 0.56, 1.0) * k * lit * 1.5, 1.0);
  }`;

// a soft round dot for the travelling lights
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const has = (p, f) => f === 'all' || p.kinds.includes(f);

export function createGlobe({ root, canvas, pinsEl, card, places, text, describe, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { onError?.(e); return null; }
  let quality = Math.max(1.5, Math.min(devicePixelRatio || 1, 2));
  renderer.setPixelRatio(quality);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const pitch = new THREE.Group(), spin = new THREE.Group();
  pitch.add(spin); scene.add(pitch);

  const loader = new THREE.TextureLoader();
  const tex = (f) => { const t = loader.load(`assets/textures/${f}`, () => { dirty = true; }); t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy()); return t; };
  const uniforms = {
    dayMap: { value: tex('earth_day_4096.jpg') }, nightMap: { value: tex('earth_night_4096.jpg') }, packMap: { value: tex('earth_bump_roughness_clouds_4096.jpg') },
    sunDir: { value: new THREE.Vector3(1, 0, 0) }, cloudShift: { value: 0 },
  };
  uniforms.packMap.value.wrapS = THREE.RepeatWrapping;
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 224, 144), new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag }));
  spin.add(earth);
  pitch.add(new THREE.Mesh(new THREE.SphereGeometry(1.03, 192, 128), new THREE.ShaderMaterial({
    uniforms: { sunDir: uniforms.sunDir }, vertexShader: vert, fragmentShader: haloFrag,
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  })));

  const starU = { dpr: { value: quality }, time: { value: 0 }, drift: { value: 0 }, scale: { value: 1 }, box: { value: new THREE.Vector4() }, cool: { value: new THREE.Color() }, warm: { value: new THREE.Color() } };
  {
    const n = 620, bright = 46, pos = new Float32Array(n * 3), st = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const big = i < bright;
      // large ones are spread evenly across the width so they never clump
      pos.set([big ? ((i * 0.618034) % 1) * 2 - 1 : Math.random() * 2 - 1, big ? 0.98 - Math.random() * 1.25 : 1 - Math.random() * 1.7, 0], i * 3);
      st.set([big ? 16 + Math.random() ** 2 * 44 : 1.3 + Math.random() ** 3 * 3, Math.random() < 0.3 ? 1 : Math.random() * 0.3, Math.random() * 10], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aStar', new THREE.BufferAttribute(st, 3));
    const stars = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: starU, vertexShader: starVert, fragmentShader: starFrag, transparent: true, depthWrite: false }));
    stars.frustumCulled = false; stars.renderOrder = -1;
    scene.add(stars);
  }
  // white starlight on the dark page; on the pale page white would vanish, so the stars turn spruce and gold
  const setTheme = (dark) => {
    starU.cool.value.setStyle(dark ? '#f2f8ff' : '#2f5b54', THREE.LinearSRGBColorSpace);
    starU.warm.value.setStyle(dark ? '#ffdf9e' : '#b07d1e', THREE.LinearSRGBColorSpace);
    dirty = true;
  };

  // arcs from home: great circles lifted higher the further they reach; gold to the university, mint to the dreams
  const byId = Object.fromEntries(places.map((p) => [p.id, p]));
  const home = places.find((p) => p.kinds.includes('home'));
  const dotTex = dotTexture();
  const arcs = places.filter((p) => p !== home && home).map((p, i) => {
    const a = toVec(home.lat, home.lon), b = toVec(p.lat, p.lon), ang = a.angleTo(b), steps = Math.max(24, Math.round(ang * 90));
    const pts = [];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      // slerp keeps the arc on the great circle even across a quarter of the planet
      const q = new THREE.Vector3().copy(a).multiplyScalar(Math.sin((1 - t) * ang)).addScaledVector(b, Math.sin(t * ang)).divideScalar(Math.sin(ang));
      pts.push(q.multiplyScalar(1.003 + (0.018 + 0.06 * ang / Math.PI) * Math.sin(Math.PI * t)));
    }
    const dream = p.kinds.includes('dream'), color = dream ? 0x9ccfbf : 0xefd496;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color, dashSize: 0.008, gapSize: 0.007, transparent: true, opacity: 0.9, depthWrite: false }));
    line.computeLineDistances();
    line.geometry.setDrawRange(0, 0);
    spin.add(line);
    const dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    dot.scale.setScalar(0.035); dot.visible = false;
    spin.add(dot);
    return { p, line, dot, pts, n: pts.length, prog: 0, phase: i * 0.37 };
  });

  // pins: HTML buttons laid over the canvas, placed from the 3D point every frame
  let selected = places[0]?.id, filter = 'all';
  pinsEl.innerHTML = places.map((p) => `
    <button class="pin pin--${p.kinds[0]}" type="button" data-id="${p.id}">
      <i class="pin__lead" aria-hidden="true"></i><i class="pin__dot" aria-hidden="true"></i>
      <span class="pin__label"><b></b> <time></time></span>
    </button>`).join('');
  const pins = [...pinsEl.querySelectorAll('.pin')];
  pins.forEach((b) => b.addEventListener('click', () => { select(b.dataset.id); focusOn(byId[b.dataset.id]); }));

  const clock = (tz) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: tz }).format(new Date());
  const q = (k) => card.querySelector(`[data-k="${k}"]`);
  function fillCard() {
    const p = byId[selected];
    if (!p) { card.hidden = true; return; }
    card.hidden = false;
    const d = describe(p);
    q('name').textContent = p.name;
    q('period').textContent = d.chip;
    q('place').textContent = d.sub;
    q('time').textContent = clock(p.tz);
    q('timeL').textContent = text('globe.time');
    const far = p !== home && home;
    q('distBox').hidden = !far;
    if (far) { q('dist').textContent = Math.round(km(home, p)).toLocaleString('en-US'); q('distL').textContent = text('globe.dist'); }
    card.dataset.kind = p.kinds[0];
  }
  function labels() {
    pins.forEach((b) => {
      const p = byId[b.dataset.id];
      b.querySelector('b').textContent = p.name;
      b.querySelector('time').textContent = clock(p.tz);
      b.setAttribute('aria-pressed', String(p.id === selected));
      b.setAttribute('aria-label', `${p.name}, ${describe(p).chip}`);
    });
    fillCard();
  }
  function select(id) { selected = id; labels(); }
  const shown = () => places.filter((p) => has(p, filter));
  const step = (dir) => {
    const list = shown(), i = list.findIndex((p) => p.id === selected);
    const next = list[(i + dir + list.length) % list.length];
    if (next) { select(next.id); focusOn(next); }
  };
  q('prev')?.addEventListener('click', () => step(-1));
  q('next')?.addEventListener('click', () => step(1));

  // orientation: yaw brings a longitude to the front, pitch lifts a latitude to the height we want on screen
  let yaw = 0, pit = 0, tYaw = 0, tPit = 0, vYaw = 0, elev = 0.8;
  const aim = (p) => { const v = toVec(p.lat, p.lon); return { y: -Math.atan2(v.x, v.z), x: p.lat * D2R - elev }; };
  const focusOn = (p) => { const a = aim(p); tYaw = yaw + Math.atan2(Math.sin(a.y - yaw), Math.cos(a.y - yaw)); tPit = Math.max(-0.9, Math.min(0.9, a.x)); vYaw = 0; dirty = true; kick(); };

  let W = 0, H = 0, rPx = 1, dirty = true;
  function resize() {
    W = root.clientWidth; H = root.clientHeight;
    if (!W || !H) return;
    renderer.setPixelRatio(quality); renderer.setSize(W, H, false);
    rPx = Math.max(W * 0.42, H * 0.64);
    const narrow = W < 640;
    pins.forEach((b) => {
      const p = byId[b.dataset.id], x = narrow ? p.mlx ?? p.lx : p.lx, y = narrow ? p.mly ?? p.ly : p.ly;
      b.style.setProperty('--lx', `${x}px`); b.style.setProperty('--ly', `${y}px`); b.classList.toggle('is-left', x < 0);
      const lead = b.querySelector('.pin__lead');
      lead.style.width = `${Math.max(0, Math.hypot(x, y) - 6)}px`; lead.style.transform = `rotate(${Math.atan2(y, x)}rad)`;
    });
    camera.aspect = W / H;
    camera.position.set(0, 0, (H / 2 / rPx) / Math.tan(15 * D2R));
    camera.updateProjectionMatrix();
    // the top of the planet always stays below the heading, however many lines the translation takes
    const limb = Math.max(H * (narrow ? 0.38 : 0.36), (root.querySelector('.globe__head')?.offsetHeight || 0) + 44);
    pitch.position.y = (H * 0.5 - limb) / rPx - 1;
    starU.dpr.value = quality; starU.scale.value = narrow ? 0.72 : 1;
    const o = root.getBoundingClientRect(), t = [...root.querySelectorAll('.globe__title, .globe__lead')].map((el) => el.getBoundingClientRect());
    if (t.length) starU.box.value.set(
      ((Math.min(...t.map((r) => r.left)) - o.left - 20) / W) * 2 - 1, 1 - ((Math.max(...t.map((r) => r.bottom)) - o.top + 16) / H) * 2,
      ((Math.max(...t.map((r) => r.right)) - o.left + 20) / W) * 2 - 1, 1 - ((Math.min(...t.map((r) => r.top)) - o.top - 16) / H) * 2);
    elev = Math.asin(Math.max(0.2, Math.min(0.95, 1 - (H * (narrow ? 0.1 : 0.17)) / rPx)));
    dirty = true;
  }

  // drag: sideways turns the globe, a mouse can also tilt it; vertical touch swipes scroll the page
  let dragging = false, decided = false, x0 = 0, y0 = 0, lx = 0, ly = 0, lt = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true; decided = false; x0 = lx = e.clientX; y0 = ly = e.clientY; lt = performance.now(); vYaw = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (!decided) {
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (Math.abs(mx) < 5 && Math.abs(my) < 5) return;
      decided = true;
      if (e.pointerType !== 'mouse' && Math.abs(my) > Math.abs(mx)) { dragging = false; return; }
      canvas.setPointerCapture(e.pointerId); root.classList.add('is-dragging');
    }
    const now = performance.now(), dx = e.clientX - lx, dy = e.clientY - ly, k = 1 / rPx;
    tYaw += dx * k; yaw = tYaw;
    if (e.pointerType === 'mouse') { tPit = Math.max(-0.9, Math.min(0.9, tPit + dy * k)); pit = tPit; }
    vYaw = (dx * k) / Math.max(1, now - lt) * 16; lx = e.clientX; ly = e.clientY; lt = now; dirty = true; kick();
  });
  const up = () => { if (!dragging) return; dragging = false; root.classList.remove('is-dragging'); if (reduce) vYaw = 0; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);

  const sunLocal = new THREE.Vector3();
  const updateSun = () => { const s = subsolar(); sunLocal.copy(toVec(s.lat, s.lon)); dirty = true; };
  updateSun();

  const tmp = new THREE.Vector3(), nrm = new THREE.Vector3(), toCam = new THREE.Vector3(), wq = new THREE.Quaternion();
  function placePins() {
    for (const b of pins) {
      const p = byId[b.dataset.id];
      tmp.copy(toVec(p.lat, p.lon, 1.004)).applyMatrix4(earth.matrixWorld);
      nrm.copy(tmp).sub(pitch.position).normalize();
      toCam.copy(camera.position).sub(tmp).normalize();
      const facing = nrm.dot(toCam);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * W, y = (-tmp.y * 0.5 + 0.5) * H;
      const show = facing > 0.12 && has(p, filter) && x > -40 && x < W + 40 && y > 0 && y < H;
      b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      b.classList.toggle('is-off', !show);
      b.tabIndex = show ? 0 : -1;
    }
  }

  let visible = false, paused = reduce, raf = 0, last = 0, clockT = 0, slow = 0, seen = 0;
  function frame(now) {
    raf = 0;
    // under about 30 frames a second for most of a second: render fewer pixels
    if (last) {
      seen++; if (now - last > 34) slow++;
      if (seen >= 30) { if (slow > 18 && quality > 1) { quality = Math.max(1, quality - 0.25); resize(); } seen = slow = 0; }
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    if (!dragging) {
      if (Math.abs(vYaw) > 1e-5) { tYaw += vYaw; vYaw *= 0.92; }
      const k = reduce ? 1 : 1 - Math.pow(0.002, dt);
      yaw += (tYaw - yaw) * k; pit += (tPit - pit) * k;
    }
    let moving = dragging || Math.abs(tYaw - yaw) > 1e-4 || Math.abs(tPit - pit) > 1e-4 || Math.abs(vYaw) > 1e-5;
    if (!paused) { uniforms.cloudShift.value = (uniforms.cloudShift.value + dt * 0.0035) % 1; clockT += dt; }
    // arcs grow out from home when their filter is on and pull back when it is off
    for (const a of arcs) {
      const want = has(a.p, filter) ? 1 : 0;
      if (a.prog !== want) {
        a.prog = reduce ? want : want ? Math.min(1, a.prog + dt * 0.9) : Math.max(0, a.prog - dt * 2.2);
        moving = true;
      }
      a.line.geometry.setDrawRange(0, Math.round(a.n * a.prog));
      a.line.visible = a.prog > 0;
      const travel = a.prog >= 1 && !reduce;
      a.dot.visible = travel;
      if (travel) {
        const t = (clockT * 0.22 + a.phase) % 1, f = t * (a.n - 1), i0 = Math.floor(f);
        a.dot.position.lerpVectors(a.pts[i0], a.pts[Math.min(a.n - 1, i0 + 1)], f - i0);
        a.dot.material.opacity = Math.sin(Math.PI * t);
      }
    }
    spin.rotation.y = yaw; pitch.rotation.x = pit;
    starU.time.value = clockT; starU.drift.value = yaw * 0.06;
    pitch.updateMatrixWorld(true);
    uniforms.sunDir.value.copy(sunLocal).applyQuaternion(earth.getWorldQuaternion(wq)).normalize();
    renderer.render(scene, camera);
    placePins();
    dirty = false;
    if (visible && (moving || !paused)) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) { last = 0; raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }, { rootMargin: '100px' });
  io.observe(root);
  new ResizeObserver(() => { resize(); kick(); }).observe(root);
  document.fonts?.ready.then(() => { resize(); kick(); });
  setInterval(() => { updateSun(); labels(); kick(); }, 30000);
  const poke = setInterval(() => { if (dirty) kick(); }, 250);

  setTheme(document.documentElement.dataset.theme === 'dark');
  resize();
  if (places[0]) { const a = aim(places[0]); yaw = tYaw = a.y; pit = tPit = a.x; }
  labels();
  kick();

  return {
    refresh() { labels(); resize(); kick(); },
    setFilter(f) {
      filter = f;
      const list = shown();
      if (!list.some((p) => p.id === selected) && list[0]) select(list[0].id);
      const p = byId[selected];
      if (p) focusOn(p);
      dirty = true; kick();
    },
    setPaused(v) { paused = v; kick(); },
    setTheme(dark) { setTheme(dark); kick(); },
    get paused() { return paused; },
    dispose() { io.disconnect(); clearInterval(poke); renderer.dispose(); },
  };
}
