/*
 * Motion engine: one shared rAF ticker, a damped spring solver,
 * a text engine (word / letter reveals), scroll triggers, the sticky stack,
 * the chequered dissolve and the contour backdrop.
 */
import Lenis from 'lenis';

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hoverNone = matchMedia('(hover: none)').matches;
export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------------
   Ticker. subscribe(cb, getFramerate): cb runs only when
   time - last > getFramerate(). Starts on first subscriber, stops on last.
   ------------------------------------------------------------------ */
const subs = new Set();
let raf = 0;
function loop(time) {
  raf = requestAnimationFrame(loop);
  for (const s of [...subs]) {
    if (time - s.last > s.fr()) {
      const dt = s.last ? time - s.last : 16;
      s.last = time;
      s.cb(time, dt);
    }
  }
}
export function subscribe(cb, fr = () => 0) {
  const s = { cb, fr, last: 0 };
  subs.add(s);
  if (!raf) raf = requestAnimationFrame(loop);
  return () => {
    subs.delete(s);
    if (!subs.size && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
}
export const FPS60 = () => 1000 / 60 - 2;

/* ------------------------------------------------------------------
   Smooth scroll — registered first so every reader sees this frame's scrollY.
   ------------------------------------------------------------------ */
export let lenis = null;
export function initScroll() {
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  if (reduceMotion) return;
  lenis = new Lenis({ smoothWheel: true, autoRaf: false });
  subscribe((t) => lenis.raf(t));
  lenis.stop();
}
export function scrollTo(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (lenis) lenis.scrollTo(el ?? 0, { duration: 1.4 });
  else if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
}

/* ------------------------------------------------------------------
   Spring — damped, mass 1, 1ms substeps, 64ms frame cap.
   ------------------------------------------------------------------ */
export const CFG = {
  REVEAL: { tension: 90, friction: 26 },
  ROW: { tension: 170, friction: 24 },
  ITEM: { tension: 170, friction: 24 },
  SHEET: { tension: 190, friction: 26 },
  FIGURE: { tension: 200, friction: 24 },
  TYPE: { tension: 210, friction: 24 },
  YEAR: { tension: 190, friction: 24 },
  COPY: { tension: 110, friction: 26 },
  COPY_FAST: { tension: 150, friction: 24 },
  NAME: { tension: 190, friction: 24 },
  VEIL: { tension: 70, friction: 24 },
  CLEAR: { tension: 140, friction: 26 },
  LABEL: { tension: 110, friction: 26 },
  WAIT: { tension: 10, friction: 30 },
  READY: { tension: 170, friction: 26 },
  YEAR_SETTLE: { tension: 32, friction: 26 },
  TRIGGER: { tension: 140, friction: 30 },
};

const active = new Set();
let springLoop = null;
function ensureSpringLoop() {
  if (springLoop) return;
  springLoop = subscribe((time, dt) => {
    for (const s of [...active]) s._frame(time, dt);
    if (!active.size) { springLoop(); springLoop = null; }
  });
}

export class Spring {
  constructor(value, config = CFG.REVEAL, onChange = null, precision = 0.001) {
    this.value = value; this.target = value; this.velocity = 0;
    this.config = config; this.onChange = onChange; this.precision = precision;
    this.startAt = 0;
  }
  to(target, { config, delay = 0, immediate = false } = {}) {
    if (config) this.config = config;
    this.target = target;
    if (immediate || reduceMotion) {
      this.value = target; this.velocity = 0;
      this.onChange?.(this.value);
      active.delete(this);
      return this;
    }
    this.startAt = performance.now() + delay;
    active.add(this);
    ensureSpringLoop();
    return this;
  }
  _frame(time, dt) {
    if (time < this.startAt) return;
    const { tension, friction } = this.config;
    let n = Math.min(64, dt);
    while (n > 0) {
      const h = Math.min(1, n) / 1000;
      const force = -tension * (this.value - this.target) - friction * this.velocity;
      this.velocity += force * h;
      this.value += this.velocity * h;
      n -= 1;
    }
    if (Math.abs(this.velocity) < this.precision && Math.abs(this.target - this.value) < this.precision) {
      this.value = this.target; this.velocity = 0;
      active.delete(this);
    }
    this.onChange?.(this.value);
  }
}

/* A plain time-based tween (for the `{ duration, easing }` configs). */
export function tween(ms, ease, onUpdate, onDone) {
  const start = performance.now();
  let stop = null;
  stop = subscribe((now) => {
    const p = reduceMotion ? 1 : clamp01((now - start) / ms);
    onUpdate(ease(p));
    if (p >= 1) { stop(); onDone?.(); }
  });
  return () => stop?.();
}
export const EASE = {
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
  outQuad: (t) => 1 - (1 - t) * (1 - t),
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  linear: (t) => t,
};

/* ------------------------------------------------------------------
   Rise: { opacity 0, translateY(d) } -> { 1, 0 } on a progress spring.
   ------------------------------------------------------------------ */
export function rise(el, { dist = '0.75rem', config = CFG.REVEAL, scaleX = false } = {}) {
  const apply = (p) => {
    el.style.opacity = p.toFixed(3);
    el.style.transform = scaleX ? `scaleX(${p.toFixed(4)})` : (p >= 1 ? 'none' : `translateY(calc(${dist} * ${(1 - p).toFixed(4)}))`);
  };
  apply(0);
  const s = new Spring(0, config, apply);
  return {
    play: (delay = 0) => s.to(1, { delay }),
    reverse: () => s.to(0, { delay: 0 }),
    set: (v) => s.to(v, { immediate: true }),
  };
}

/* ------------------------------------------------------------------
   Text engine. Splits into words or letters; each unit has its own spring.
   ------------------------------------------------------------------ */
export function splitText(el, { by = 'words', stagger = 110, config = CFG.REVEAL, gap } = {}) {
  if (el._tx) return el._tx;
  const text = el.textContent.replace(/[ \t\n\r]+/g, ' ').trim();
  el.textContent = '';
  el.classList.add('tx');
  if (gap !== undefined) el.style.columnGap = `${gap}em`;
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = text;
  el.appendChild(sr);
  const dist = by === 'words' ? 0.35 : 0.3;
  const units = [];
  const make = (str) => {
    const u = document.createElement('span');
    u.className = 'tx__u';
    u.setAttribute('aria-hidden', 'true');
    u.textContent = str;
    return u;
  };
  if (by === 'words') {
    text.split(' ').forEach((w) => { const u = make(w); el.appendChild(u); units.push(u); });
  } else {
    // letters, grouped per word so lines never break mid-word
    text.split(' ').forEach((w) => {
      const word = document.createElement('span');
      word.className = 'tx__w';
      word.setAttribute('aria-hidden', 'true');
      [...w].forEach((c) => { const u = make(c); word.appendChild(u); units.push(u); });
      el.appendChild(word);
    });
  }
  const springs = units.map((u) => {
    const apply = (p) => {
      u.style.opacity = p.toFixed(3);
      u.style.transform = p >= 1 ? 'none' : `translateY(${((1 - p) * dist).toFixed(4)}em)`;
    };
    apply(0);
    return new Spring(0, config, apply);
  });
  const ctl = {
    units,
    play(delay = 0) { springs.forEach((s, i) => s.to(1, { delay: delay + i * stagger })); },
    reverse() { springs.forEach((s) => s.to(0)); },
  };
  el._tx = ctl;
  return ctl;
}

/* ------------------------------------------------------------------
   Triggers.
   gate(el, onEnter, { rootMargin, mode }) — mode 'once' plays once;
   'forward' plays on enter, reverses only when the element drops back
   below the fold, holds when it leaves through the top.
   ------------------------------------------------------------------ */
export function gate(el, onEnter, { rootMargin = '0% 0% -10% 0%', mode = 'once', onLeave } = {}) {
  let played = false;
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      if (!played) { played = true; onEnter(); }
      if (mode === 'once') io.disconnect();
    } else if (mode === 'forward' && played && e.boundingClientRect.top > 0) {
      played = false;
      onLeave?.();
    }
  }, { rootMargin });
  io.observe(el);
}

/* Visible-plus-ten-frames gate shared by triggers and canvases. */
export function inViewLoop(el, cb, fr = () => 10, margin = '0px') {
  let visible = false, tail = 0, stop = null;
  const start = () => {
    if (stop) return;
    stop = subscribe((t, dt) => {
      if (!visible) { tail -= 1; if (tail <= 0) { stop(); stop = null; return; } }
      cb(t, dt);
    }, fr);
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { tail = 10; start(); }
  }, { rootMargin: margin }).observe(el);
}

const POSES = (bb, vh) => ({
  top_top: bb.top, center_top: bb.top + bb.height / 2, bottom_top: bb.bottom,
  top_bottom: bb.top - vh, center_bottom: bb.top + bb.height / 2 - vh, bottom_bottom: bb.bottom - vh,
  top_center: bb.top - vh / 2, center_center: bb.top + bb.height / 2 - vh / 2, bottom_center: bb.bottom - vh / 2,
});
export function progressOf(el, start, end) {
  const vh = innerHeight;
  const poses = POSES(el.getBoundingClientRect(), vh);
  const s = poses[start.replace(' ', '_')];
  const e = poses[end.replace(' ', '_')];
  const length = Math.abs(s - e) || 1;
  return clamp01(1 - (s + length) / length);
}

/* scrub(el, 'top bottom', 'bottom top', cb, { smooth }) — cb(progress) */
export function scrub(el, start, end, cb, { smooth = null } = {}) {
  let sp = null;
  if (smooth) sp = new Spring(0, smooth, cb, 0.0005);
  let last = -1;
  const run = () => {
    const p = progressOf(el, start, end);
    if (p === last) return;
    last = p;
    if (sp) sp.to(p); else cb(p);
  };
  run();
  inViewLoop(el, run, () => 10, '20% 0px');
  addEventListener('resize', run);
  return run;
}

/* ------------------------------------------------------------------
   Sticky stack: covered layers scale to 0.9 and darken to 55% black.
   ------------------------------------------------------------------ */
export function initStack() {
  const RECEDE_SCALE = 0.9, RECEDE_SHADE = 0.55;
  const phone = matchMedia('(max-width: 639px)');
  const layers = [...document.querySelectorAll('[data-layer]')];
  const pinned = layers.slice(0, -1).map((layer, i) => ({
    inner: layer.querySelector('.layer__inner'),
    shade: layer.querySelector('.layer__shade'),
    next: layers[i + 1],
  }));
  let queued = false;
  const apply = () => {
    queued = false;
    const view = innerHeight || 1;
    const shrink = phone.matches || reduceMotion ? 0 : 1 - RECEDE_SCALE;
    for (const { inner, shade, next } of pinned) {
      const p = clamp01(1 - next.getBoundingClientRect().top / view);
      inner.style.transform = p > 0 && shrink > 0 ? `scale(${1 - shrink * p})` : '';
      inner.style.willChange = p > 0 && shrink > 0 ? 'transform' : '';
      shade.style.opacity = `${RECEDE_SHADE * p}`;
      inner.style.visibility = p >= 1 ? 'hidden' : 'visible';
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(apply); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  apply();
}

/* ------------------------------------------------------------------
   Chequered dissolve — a flag coming apart at a seam.
   ------------------------------------------------------------------ */
const hash = (x, y) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
export function initChequer(canvas) {
  const CELL = 24, SOLID_UNTIL = 0.16, LIFT = 2, ACCENT_SHARE = 0.06;
  const carry = canvas.dataset.carry;
  const css = getComputedStyle(document.documentElement);
  const surface = carry === 'light' ? css.getPropertyValue('--background').trim() : css.getPropertyValue('--surface-soft').trim();
  const accent = css.getPropertyValue('--accent').trim();
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, progress = 0;
  const render = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const columns = Math.ceil(width / CELL), rows = Math.ceil(height / CELL), lift = progress * LIFT;
    for (let y = 0; y < rows; y += 1) {
      const depth = y / Math.max(1, rows - 1) + lift;
      if (depth > 1) break;
      const solid = depth <= SOLID_UNTIL;
      const fade = clamp01(1 - (depth - SOLID_UNTIL) / (1 - SOLID_UNTIL));
      if (!solid && fade <= 0) break;
      for (let x = 0; x < columns; x += 1) {
        if (!solid) {
          if ((x + y) % 2 !== 0) continue;
          if (hash(x, y) > fade) continue;
        }
        ctx.fillStyle = !solid && hash(x + 101, y + 57) < ACCENT_SHARE ? accent : surface;
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
  };
  new ResizeObserver(() => { width = canvas.clientWidth; height = canvas.clientHeight; render(); }).observe(canvas);
  if (reduceMotion) { progress = 1; render(); return; }
  scrub(canvas, 'top bottom', 'top top', (p) => { progress = p; render(); }, { smooth: CFG.TRIGGER });
}

/* ------------------------------------------------------------------
   Contour backdrop — marching squares over a four-sine field.
   ------------------------------------------------------------------ */
export function initContour(canvas, colour) {
  const LINE_SCALE = 3.8, LINE_COUNT = 2.5, WAVE_AMOUNT = 0.37, WAVE_SPEED = 1.66, LINE_OPACITY = 0.85;
  const CELLS = 72; // the reference draws 96; 72 keeps an integrated GPU laptop cooler
  const ctx = canvas.getContext('2d');
  const start = performance.now();
  let width = 0, height = 0, values = null;
  const field = (x, y, t) => {
    let f = Math.sin(x * 1.0 + t * 0.6) * 0.5;
    f += Math.sin(y * 0.85 - t * 0.45) * 0.45;
    f += Math.sin((x + y) * 0.65 + t * 0.35) * 0.35;
    f += Math.sin((x - y) * 0.95 - t * 0.55) * 0.25;
    return f * 0.5 + 0.5;
  };
  const draw = (now) => {
    if (!width || !height) return;
    const t = ((now - start) / 1000) * WAVE_SPEED;
    const cols = width >= height ? CELLS : Math.max(8, Math.round((CELLS * width) / height));
    const rows = Math.max(8, Math.round((cols * height) / width));
    const stepX = width / cols, stepY = height / rows, aspect = width / height;
    const n = (cols + 1) * (rows + 1);
    if (!values || values.length !== n) values = new Float32Array(n);
    for (let j = 0; j <= rows; j += 1) for (let i = 0; i <= cols; i += 1) {
      const nx = ((i / cols) * 2 - 1) * aspect * LINE_SCALE;
      const ny = ((j / rows) * 2 - 1) * LINE_SCALE;
      const qx = nx + Math.sin(ny * 0.8 + t * 0.7) * WAVE_AMOUNT;
      const qy = ny + Math.cos(nx * 0.7 - t * 0.6) * WAVE_AMOUNT;
      values[j * (cols + 1) + i] = field(qx, qy, t) * LINE_COUNT;
    }
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = colour; ctx.lineWidth = 1; ctx.globalAlpha = LINE_OPACITY; ctx.beginPath();
    const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
    for (let level = 0.5; level < LINE_COUNT; level += 1)
      for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) {
        const a = values[j * (cols + 1) + i], b = values[j * (cols + 1) + i + 1];
        const c = values[(j + 1) * (cols + 1) + i + 1], d = values[(j + 1) * (cols + 1) + i];
        const index = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
        if (index === 0 || index === 15) continue;
        const x0 = i * stepX, y0 = j * stepY;
        const top = [x0 + stepX * ((level - a) / (b - a)), y0];
        const right = [x0 + stepX, y0 + stepY * ((level - b) / (c - b))];
        const bottom = [x0 + stepX * ((level - d) / (c - d)), y0 + stepY];
        const left = [x0, y0 + stepY * ((level - a) / (d - a))];
        switch (index) {
          case 1: case 14: seg(left, bottom); break;
          case 2: case 13: seg(bottom, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(top, right); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(left, top); break;
          case 5: seg(left, top); seg(bottom, right); break;
          case 10: seg(left, bottom); seg(top, right); break;
        }
      }
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  new ResizeObserver(() => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.25);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(performance.now());
  }).observe(canvas);
  if (reduceMotion) return;
  inViewLoop(canvas, (now) => draw(now), () => 24);
}

/* ------------------------------------------------------------------
   Magnetic hover (desktop only, spring-smoothed).
   ------------------------------------------------------------------ */
export function initMagnetic(root = document) {
  if (reduceMotion || hoverNone) return;
  root.querySelectorAll('[data-magnetic]').forEach((el) => {
    const x = new Spring(0, CFG.ITEM, null, 0.01), y = new Spring(0, CFG.ITEM, null, 0.01);
    const paint = () => { el.style.translate = `${x.value.toFixed(2)}px ${y.value.toFixed(2)}px`; };
    x.onChange = paint; y.onChange = paint;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x.to((e.clientX - (r.left + r.width / 2)) * 0.22);
      y.to((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    el.addEventListener('pointerleave', () => { x.to(0); y.to(0); });
  });
}
