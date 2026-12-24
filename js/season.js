/*
 * The About block's backdrop: a PCB "circuit stage" on a 1440x800 artboard.
 * - halftone copper pour (dots, baked once, lit by a cursor reticle)
 * - dashed grid axes that crawl, a hub with rings and a slow ping
 * - one signal trace that routes itself in a single 6-second pass,
 *   braking through the bends, then cools to a plain line
 */
import { subscribe, inViewLoop, tween, EASE, reduceMotion, hoverNone, clamp01 } from './animations.js';

const W = 1440, H = 800;
const NS = 'http://www.w3.org/2000/svg';

/* The route: 45-degree PCB routing, closed on the start pad. */
const ROUTE = [
  [640, 600], [640, 420], [720, 340], [960, 340], [1020, 280], [1240, 280], [1320, 360],
  [1320, 470], [1260, 530], [1130, 530], [1090, 570], [1090, 640], [1030, 700], [700, 700],
  [640, 640], [640, 600],
];
const HUB = { x: 980, y: 505 };
const AXES_X = [760, 980, 1200], AXIS_Y = 505;
const TURNS = [
  { x: 640, y: 500, angle: -90 }, { x: 840, y: 340, angle: 0 },
  { x: 1320, y: 415, angle: 90 }, { x: 860, y: 700, angle: 180 },
];
const MARKS = [[580, 140], [1380, 140], [580, 770], [1380, 770], [980, 770]];
const PITCH = 5.2, DOT_R = 1.05;

/* densify to points 3 units apart */
const PATH = (() => {
  const out = [];
  for (let i = 0; i < ROUTE.length - 1; i += 1) {
    const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 3));
    for (let k = 0; k < n; k += 1) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  out.push(ROUTE[ROUTE.length - 1]);
  return out;
})();
const CUM = PATH.reduce((acc, p, i) => {
  if (i === 0) return [0];
  const q = PATH[i - 1];
  acc.push(acc[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1]));
  return acc;
}, []);
const TOTAL = CUM[CUM.length - 1];

/* time along the lap: corners cost more time than straights */
const TIME_AT = (() => {
  const CORNER_BRAKE = 9, count = PATH.length;
  const turn = new Array(count).fill(0);
  for (let i = 1; i < count - 1; i += 1) {
    const [ax, ay] = PATH[i - 1], [bx, by] = PATH[i], [cx, cy] = PATH[i + 1];
    const ux = bx - ax, uy = by - ay, vx = cx - bx, vy = cy - by;
    const l = (Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1);
    turn[i] = Math.acos(Math.min(1, Math.max(-1, (ux * vx + uy * vy) / l)));
  }
  const win = 6;
  const sm = turn.map((_, i) => {
    let s = 0, n = 0;
    for (let j = Math.max(0, i - win); j <= Math.min(count - 1, i + win); j += 1) { s += turn[j]; n += 1; }
    return s / n;
  });
  const t = [0];
  for (let i = 1; i < count; i += 1) t.push(t[i - 1] + (CUM[i] - CUM[i - 1]) * (1 + CORNER_BRAKE * sm[i]));
  const end = t[count - 1];
  return t.map((v) => v / end);
})();
function distanceAtTime(p) {
  if (p <= 0) return 0;
  if (p >= 1) return TOTAL;
  let lo = 0, hi = TIME_AT.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (TIME_AT[mid] < p) lo = mid; else hi = mid; }
  const f = (p - TIME_AT[lo]) / (TIME_AT[hi] - TIME_AT[lo] || 1);
  return CUM[lo] + (CUM[hi] - CUM[lo]) * f;
}
function pointAt(d) {
  let lo = 0, hi = CUM.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (CUM[mid] < d) lo = mid; else hi = mid; }
  return lo;
}

/* small value noise for the copper pour */
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => vnoise(x, y) * 0.6 + vnoise(x * 2.1, y * 2.1) * 0.3 + vnoise(x * 4.3, y * 4.3) * 0.1;

function el(name, attrs, parent) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.appendChild(n);
  return n;
}

export function initSeason() {
  const css = getComputedStyle(document.documentElement);
  const C = (v) => css.getPropertyValue(v).trim();
  const ACCENT = C('--accent'), DOT = C('--map-dot'), GRID = C('--map-grid'), GHOST = C('--map-grid-ghost');
  const MARK = C('--map-mark'), BLACK = C('--surface-black'), LIT = C('--on-dark-muted');

  const stage = document.getElementById('stage');
  const board = document.getElementById('stageBoard');
  const svg = document.getElementById('stageSvg');
  const dotsCv = document.getElementById('stageDots');
  const traceCv = document.getElementById('stageTrace');
  const section = stage.closest('section');

  /* ---------- SVG layer ---------- */
  const grid = el('g', {}, svg);
  const dashes = [];
  AXES_X.forEach((x) => dashes.push(el('line', { x1: x, y1: -4000, x2: x, y2: H + 4000, stroke: GRID, 'stroke-width': 1.2, 'stroke-dasharray': '6.8 4.7' }, grid)));
  dashes.push(el('line', { x1: -4000, y1: AXIS_Y, x2: W + 4000, y2: AXIS_Y, stroke: GRID, 'stroke-width': 1.2, 'stroke-dasharray': '6.8 4.7' }, grid));
  el('circle', { cx: HUB.x, cy: HUB.y, r: 39, fill: 'none', stroke: GRID, 'stroke-width': 1.7 }, grid);
  el('circle', { cx: HUB.x, cy: HUB.y, r: 200, fill: 'none', stroke: GHOST, 'stroke-width': 1.2 }, grid);
  el('circle', { cx: HUB.x, cy: HUB.y, r: 249, fill: 'none', stroke: GHOST, 'stroke-width': 1.2 }, grid);
  const ping = el('circle', { cx: HUB.x, cy: HUB.y, r: 6, fill: 'none', stroke: ACCENT, 'stroke-width': 1.2, opacity: 0 }, grid);
  el('circle', { cx: HUB.x, cy: HUB.y, r: 6, fill: MARK }, grid);
  MARKS.forEach(([x, y]) => el('rect', { x: x - 4.7, y: y - 4.7, width: 9.4, height: 9.4, fill: MARK }, grid));

  const d = 'M' + ROUTE.map((p) => p.join(' ')).join('L');
  el('path', { d, fill: 'none', stroke: C('--on-dark'), 'stroke-width': 3.6, 'stroke-linejoin': 'miter', opacity: 0.92 }, svg);
  const lapLine = el('path', { d, fill: 'none', stroke: ACCENT, 'stroke-width': 3.6, 'stroke-linejoin': 'miter', 'stroke-dasharray': `${TOTAL} ${TOTAL + 60}`, 'stroke-dashoffset': TOTAL }, svg);
  // vias at the bends
  ROUTE.slice(1, -1).forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 3.2, fill: BLACK, stroke: C('--on-dark'), 'stroke-width': 1.4 }, svg));

  const markers = TURNS.map((t) => {
    const g = el('g', { transform: `translate(${t.x} ${t.y}) rotate(${t.angle})`, opacity: 0.35 }, svg);
    el('polygon', { points: '7.7,0 -3.85,6.67 -3.85,-6.67', fill: ACCENT }, g);
    return { g, at: CUM[pointAt(nearest(t))] };
  });
  function nearest(t) {
    let best = 0, bd = Infinity;
    PATH.forEach((p, i) => { const dd = Math.hypot(p[0] - t.x, p[1] - t.y); if (dd < bd) { bd = dd; best = i; } });
    return CUM[best];
  }
  // start pad: a small chequer across the line
  const pad = el('g', { transform: 'translate(640 600)' }, svg);
  [[-9, -4], [-1, -4], [7, -4], [-5, 4], [3, 4]].forEach(([x, y]) => el('rect', { x: x - 2.6, y: y - 2.6, width: 5.2, height: 5.2, fill: MARK, transform: `rotate(45 ${x} ${y})` }, pad));

  /* ---------- fit: cover from 1024, width-fit to the route below ---------- */
  let scale = 1, ox = 0, oy = 0;
  const TRACK_BOX = (() => {
    const xs = ROUTE.map((p) => p[0]), ys = ROUTE.map((p) => p[1]);
    const pad = 46;
    return { x: Math.min(...xs) - pad, y: Math.min(...ys) - pad, w: Math.max(...xs) - Math.min(...xs) + pad * 2, h: Math.max(...ys) - Math.min(...ys) + pad * 2 };
  })();
  const fit = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (w >= 1024) {
      scale = Math.max(w / W, h / H);
      ox = (w - W * scale) / 2; oy = (h - H * scale) / 2;
    } else {
      scale = w / TRACK_BOX.w;
      ox = -TRACK_BOX.x * scale;
      oy = h * 0.62 - (TRACK_BOX.y + TRACK_BOX.h / 2) * scale;
    }
    board.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
    bake();
    drawTrace();
  };

  /* ---------- halftone ---------- */
  const ratio = () => Math.min(devicePixelRatio || 1, hoverNone ? 1 : 1.5);
  const cols = Math.floor(W / PITCH), rows = Math.floor(H / PITCH);
  const present = new Uint8Array(cols * rows);
  (() => {
    // keep a clearance around the trace, like copper pour around a track
    const m = document.createElement('canvas');
    m.width = W / 2; m.height = H / 2;
    const mc = m.getContext('2d');
    mc.scale(0.5, 0.5);
    mc.lineWidth = 30; mc.lineJoin = 'round'; mc.strokeStyle = '#000';
    mc.beginPath(); ROUTE.forEach(([x, y], i) => (i ? mc.lineTo(x, y) : mc.moveTo(x, y))); mc.stroke();
    mc.beginPath(); mc.arc(HUB.x, HUB.y, 46, 0, Math.PI * 2); mc.fill();
    const keep = mc.getImageData(0, 0, m.width, m.height).data;
    for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
      const x = i * PITCH + PITCH / 2, y = j * PITCH + PITCH / 2;
      if (x < 540 || x > 1420 || y < 90 || y > 790) continue;
      const edge = Math.min(x - 540, 1420 - x, y - 90, 790 - y);
      const n = fbm(x * 0.0075, y * 0.0075) + (edge < 60 ? -0.25 * (1 - edge / 60) : 0);
      if (n < 0.5) continue;
      if (keep[((Math.floor(y / 2) * m.width) + Math.floor(x / 2)) * 4 + 3] > 0) continue;
      present[j * cols + i] = 1;
    }
  })();
  const dctx = dotsCv.getContext('2d');
  const baked = document.createElement('canvas');
  const bctx = baked.getContext('2d');
  function bake() {
    const r = ratio() * scale;
    const bw = Math.max(1, Math.round(W * r)), bh = Math.max(1, Math.round(H * r));
    dotsCv.width = baked.width = bw; dotsCv.height = baked.height = bh;
    bctx.setTransform(r, 0, 0, r, 0, 0);
    bctx.clearRect(0, 0, W, H);
    bctx.fillStyle = DOT;
    bctx.beginPath();
    for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
      if (!present[j * cols + i]) continue;
      const x = i * PITCH + PITCH / 2, y = j * PITCH + PITCH / 2;
      bctx.moveTo(x + DOT_R, y); bctx.arc(x, y, DOT_R, 0, Math.PI * 2);
    }
    bctx.fill();
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.drawImage(baked, 0, 0);
    dctx.setTransform(r, 0, 0, r, 0, 0);
    traceCv.width = Math.round(W * Math.min(devicePixelRatio || 1, 1.5) * scale);
    traceCv.height = Math.round(H * Math.min(devicePixelRatio || 1, 1.5) * scale);
  }

  /* ---------- the reticle (armed after the lap cools) ---------- */
  const ptr = { x: 0, y: 0, on: false, sx: 0, sy: 0, amt: 0 };
  let armed = false;
  if (!hoverNone && !reduceMotion) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = section.getBoundingClientRect();
      ptr.on = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      const br = board.getBoundingClientRect();
      ptr.x = ((e.clientX - br.left) / br.width) * W;
      ptr.y = ((e.clientY - br.top) / br.height) * H;
    }, { passive: true });
    document.addEventListener('pointerleave', () => { ptr.on = false; });
    addEventListener('blur', () => { ptr.on = false; });
  }
  const THRESHOLD = 0.34, RADIUS = 170;
  function drawDots() {
    const r = ratio() * scale;
    ptr.amt += ((ptr.on && armed ? 1 : 0) - ptr.amt) * 0.12;
    ptr.sx += (ptr.x - ptr.sx) * 0.25; ptr.sy += (ptr.y - ptr.sy) * 0.25;
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.drawImage(baked, 0, 0);
    if (ptr.amt < 0.01) return;
    dctx.setTransform(r, 0, 0, r, 0, 0);
    const pc = Math.floor(ptr.sx / PITCH), pr = Math.floor(ptr.sy / PITCH);
    const span = Math.ceil(RADIUS / PITCH);
    for (let j = Math.max(0, pr - span); j <= Math.min(rows - 1, pr + span); j += 1) {
      for (let i = Math.max(0, pc - span); i <= Math.min(cols - 1, pc + span); i += 1) {
        if (!present[j * cols + i]) continue;
        const x = i * PITCH + PITCH / 2, y = j * PITCH + PITCH / 2;
        const dist = Math.hypot(x - ptr.sx, y - ptr.sy);
        if (dist > RADIUS) continue;
        const onArm = Math.abs(j - pr) <= 1 || Math.abs(i - pc) <= 1;
        let light = Math.max(onArm ? 1 - dist / RADIUS : 0, 1 - dist / 54);
        light *= ptr.amt;
        if (light <= THRESHOLD) continue;
        const s = clamp01((light - THRESHOLD) / (1 - THRESHOLD));
        const size = PITCH * (0.7 + 0.3 * s);
        dctx.fillStyle = (i + j) % 2 === 0 ? (onArm && Math.abs(j - pr) + Math.abs(i - pc) <= 1 ? ACCENT : LIT) : BLACK;
        dctx.fillRect(x - size / 2, y - size / 2, size, size);
      }
    }
  }

  /* ---------- the lap ---------- */
  const tctx = traceCv.getContext('2d');
  const LINE_WIDTH = 3.6, GLOW_WIDTH = 12, HEAD_UNITS = 170, MARKER_POP_UNITS = 90;
  let lap = 0, heat = 1;
  function drawTrace() {
    const r = (traceCv.width / W) || 1;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, traceCv.width, traceCv.height);
    const dist = distanceAtTime(lap);
    lapLine.setAttribute('stroke-dashoffset', String(TOTAL - dist));
    markers.forEach((m) => {
      const past = dist - m.at;
      const on = past >= 0;
      const flare = on ? clamp01(1 - past / MARKER_POP_UNITS) : 0;
      m.g.setAttribute('opacity', on ? '1' : '0.35');
      const t = m.g.getAttribute('transform').replace(/ scale\([^)]*\)/, '');
      m.g.setAttribute('transform', `${t} scale(${(1 + flare * 0.8).toFixed(3)})`);
    });
    if (heat <= 0.001 || dist <= 0) return;
    tctx.setTransform(r, 0, 0, r, 0, 0);
    const end = pointAt(dist);
    const start = pointAt(Math.max(0, dist - HEAD_UNITS));
    tctx.lineCap = 'round'; tctx.lineJoin = 'round';
    tctx.globalCompositeOperation = 'lighter';
    // glow
    tctx.strokeStyle = ACCENT;
    tctx.globalAlpha = 0.35 * heat;
    tctx.lineWidth = GLOW_WIDTH;
    tctx.beginPath();
    for (let i = start; i <= end; i += 1) (i === start ? tctx.moveTo : tctx.lineTo).call(tctx, PATH[i][0], PATH[i][1]);
    tctx.stroke();
    // white filament at the hot head
    const fil = pointAt(Math.max(0, dist - 40));
    tctx.strokeStyle = '#ffffff';
    tctx.globalAlpha = 0.9 * heat;
    tctx.lineWidth = LINE_WIDTH * 0.55;
    tctx.beginPath();
    for (let i = fil; i <= end; i += 1) (i === fil ? tctx.moveTo : tctx.lineTo).call(tctx, PATH[i][0], PATH[i][1]);
    tctx.stroke();
    tctx.globalAlpha = 1;
    tctx.globalCompositeOperation = 'source-over';
  }

  new ResizeObserver(fit).observe(stage);
  fit();

  if (reduceMotion) {
    lap = 1; heat = 0; drawTrace();
  } else {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      tween(6000, EASE.inOutSine, (v) => { lap = v; drawTrace(); }, () => {
        tween(800, EASE.outCubic, (v) => { heat = 1 - v; drawTrace(); }, () => { armed = true; });
      });
    }, { threshold: 0.35 });
    io.observe(stage);
  }

  /* ---------- loops: grid crawl, ping, reticle, globe ---------- */
  const meridian = document.getElementById('meridian');
  const t0 = performance.now();
  inViewLoop(stage, (now) => {
    const t = now - t0;
    if (!reduceMotion) {
      const off = -((t / 7000) % 1) * 11.5;
      dashes.forEach((l) => l.setAttribute('stroke-dashoffset', off.toFixed(2)));
      const v = EASE.outQuad((t % 4200) / 4200);
      ping.setAttribute('r', (6 + v * 48).toFixed(2));
      ping.setAttribute('opacity', (0.4 * (1 - v) ** 2).toFixed(3));
      meridian.setAttribute('rx', Math.max(0.5, Math.abs(Math.cos(((t % 10000) / 10000) * Math.PI * 2)) * 18).toFixed(2));
    }
    drawDots();
  }, () => 1000 / 40);
}
