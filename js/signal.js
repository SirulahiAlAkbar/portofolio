/*
 * Oscilloscope trace for the About section.
 * One beam sweeps left to right and leaves a fading trail. Scrolling through
 * the section morphs the wave sine -> triangle -> square -> pulse; the pointer
 * sets amplitude (y) and frequency (x). Reduced motion gets one still sine.
 */
import { subscribe, reduceMotion, progressOf } from './animations.js';

const SHAPES = ['Sine', 'Triangle', 'Square', 'Pulse'];
const TAU = Math.PI * 2;

// each shape returns -1..1 for a phase in turns (0..1)
const wave = [
  (t) => Math.sin(t * TAU),
  (t) => 1 - 4 * Math.abs(((t + 0.25) % 1) - 0.5),
  (t) => Math.tanh(Math.sin(t * TAU) * 9),             // softened edges read better than hard steps
  (t) => ((t % 1) < 0.18 ? 1 : -0.55),
];

export function initSignal(section, canvas, label) {
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--foreground').trim() || '#090a0b';
  const accent = css.getPropertyValue('--accent').trim() || '#00838f';
  const faint = css.getPropertyValue('--border-muted').trim() || '#dfe5e9';

  let W = 0, H = 0, dpr = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.25);
    const r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  new ResizeObserver(size).observe(canvas);

  // pointer targets, eased every frame
  let ampT = 0.62, frqT = 2.2, amp = ampT, frq = frqT;
  section.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const nx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    frqT = 1.2 + nx * 3.6;
    ampT = 0.25 + (1 - Math.abs(ny - 0.5) * 2) * 0.6;
  });
  section.addEventListener('pointerleave', () => { ampT = 0.62; frqT = 2.2; });

  const sample = (shape, x, phase) => {
    const i = Math.floor(shape), f = shape - i;
    const a = wave[Math.min(i, 3)], b = wave[Math.min(i + 1, 3)];
    const k = f * f * (3 - 2 * f);                       // smoothstep between neighbours
    const t = x * frq + phase;
    return a(t) * (1 - k) + b(t) * k;
  };

  let lastName = '';
  const draw = (time) => {
    const p = progressOf(section, 'top center', 'bottom center');
    const shape = Math.min(2.999, Math.max(0, p * 3.4 - 0.2));
    amp += (ampT - amp) * 0.08; frq += (frqT - frq) * 0.06;

    const name = SHAPES[Math.round(shape)];
    if (label && name !== lastName) { label.textContent = `${name} · ${frq.toFixed(1)} Hz`; lastName = name; }
    else if (label && Math.round(time / 120) % 2 === 0) label.textContent = `${name} · ${frq.toFixed(1)} Hz`;

    ctx.clearRect(0, 0, W, H);
    const mid = H / 2, A = H * 0.32 * amp;
    // baseline and two quiet amplitude marks, nothing more
    ctx.strokeStyle = faint; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(W, mid); ctx.stroke();

    const phase = reduceMotion ? 0 : time / 2400;
    const head = reduceMotion ? 1 : (time / 2600) % 1;   // beam position, 0..1
    const N = Math.max(120, Math.round(W / 3));
    // the trail: segments get fainter the further they are behind the beam
    ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    for (let s = 0; s < N; s++) {
      const x0 = s / N, x1 = (s + 1) / N;
      const behind = reduceMotion ? 0 : ((head - x1) % 1 + 1) % 1;
      const alpha = reduceMotion ? 1 : Math.max(0.06, 1 - behind * 1.25);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(x0 * W, mid - sample(shape, x0, phase) * A);
      ctx.lineTo(x1 * W, mid - sample(shape, x1, phase) * A);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (!reduceMotion) {
      const hx = head * W, hy = mid - sample(shape, head, phase) * A;
      ctx.strokeStyle = accent; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(hx, 0); ctx.lineTo(hx, H); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(hx, hy, 4, 0, TAU); ctx.fill();
    }
  };

  if (reduceMotion) { draw(0); addEventListener('resize', () => draw(0)); return; }
  // run only while the section is on screen
  let stop = null;
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !stop) stop = subscribe(draw);
    else if (!en.isIntersecting && stop) { stop(); stop = null; }
  }).observe(section);
}

/*
 * Plotter: project drawings are inlined, then every stroke is drawn in order
 * as its row scrolls into view, like a pen plotter working through the file.
 */
export async function plotDrawings(rows, scrub) {
  await Promise.all(rows.map(async (row) => {
    const img = row.querySelector('.pl__slot img');
    if (!img || !/\.svg$/i.test(img.getAttribute('src'))) return;
    try {
      const text = await (await fetch(img.getAttribute('src'))).text();
      const box = document.createElement('div');
      box.innerHTML = text;
      const svg = box.querySelector('svg');
      if (!svg) return;
      svg.removeAttribute('width'); svg.removeAttribute('height');
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', img.alt);
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      svg.classList.add('plot');
      img.replaceWith(svg);
      const strokes = [...svg.querySelectorAll('g > *')];
      strokes.forEach((el) => { el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1'; el.style.strokeDashoffset = reduceMotion ? '0' : '1'; });
      if (reduceMotion) return;
      const n = strokes.length;
      scrub(row, 'top bottom', 'center center', (p) => {
        strokes.forEach((el, i) => {
          const a = (i / n) * 0.55, local = Math.min(1, Math.max(0, (p - a) / 0.45));
          el.style.strokeDashoffset = (1 - local).toFixed(4);
        });
      });
    } catch { /* keep the plain image */ }
  }));
}
