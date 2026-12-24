/*
 * Bench tools for the Lab section.
 * 1. Resistor colour code: pick four bands, read the value; the drawing repaints.
 * 2. LED resistor: supply voltage, LED colour and current give the series resistor,
 *    the next standard E12 value, and the power it burns. Current dots in the little
 *    circuit run faster as the current rises, and the LED glows with it.
 */
const COLORS = [
  ['Black', '#2f2925'], ['Brown', '#8a5a3c'], ['Red', '#c9483a'], ['Orange', '#e08a3c'], ['Yellow', '#e8c547'],
  ['Green', '#6f9a5b'], ['Blue', '#5d7fae'], ['Violet', '#8a6aa6'], ['Grey', '#9a948d'], ['White', '#f7f3ec'],
];
const MULT = [...COLORS.slice(0, 8).map((c, i) => [...c, 10 ** i]), ['Gold', '#c8a24a', 0.1], ['Silver', '#bdbab4', 0.01]];
const TOL = [['Brown', '#8a5a3c', '±1%'], ['Red', '#c9483a', '±2%'], ['Gold', '#c8a24a', '±5%'], ['Silver', '#bdbab4', '±10%']];
const E12 = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
const LEDS = [['Red', 2.0, '#e5604a'], ['Yellow', 2.1, '#e8c547'], ['Green', 2.2, '#6fbf73'], ['Blue', 3.0, '#5d8fe0'], ['White', 3.1, '#fff4dc']];

import { createResistor3D, createLed3D, bandsFor } from './lab3d.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let T = (k) => k, NAMES = null, LEDN = null;   // set by initLab for the current language

export function ohms(v) {
  if (v >= 1e6) return `${+(v / 1e6).toFixed(2)} MΩ`;
  if (v >= 1e3) return `${+(v / 1e3).toFixed(2)} kΩ`;
  return `${+v.toFixed(2)} Ω`;
}

// colour names follow the current language: index into T('colours') by English name
const EN = ['Black', 'Brown', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet', 'Grey', 'White', 'Gold', 'Silver'];
const nm = (n) => (NAMES ? NAMES[EN.indexOf(n)] || n : n);

function swatches(name, list, selected, label) {
  return `<fieldset class="sw"><legend>${label}</legend><div class="sw__row">${list.map(([n0, hex], i) => { const n = nm(n0); return `
    <label class="sw__item" title="${n}"><input type="radio" name="${name}" value="${i}"${i === selected ? ' checked' : ''}>
    <span style="--c:${hex}"></span><b class="sr-only">${n}</b></label>`; }).join('')}</div></fieldset>`;
}

/* ---------- resistor colour code ---------- */
function resistorTool(root) {
  const state = root._state ||= { b1: 4, b2: 7, m: 2, t: 2 };   // yellow violet red gold = 4.7 kΩ ±5%
  root._r3d?.dispose();
  root.innerHTML = `
    <div class="tool__view">
      <div class="tool__3d tool__3d--res" title="${T('lab.drag')}"></div>
      <svg class="res" viewBox="0 0 420 120" aria-hidden="true">
        <line x1="0" y1="60" x2="420" y2="60" class="res__lead"/>
        <rect x="95" y="24" width="230" height="72" rx="36" class="res__body"/>
        <rect class="res__band" data-b="b1" x="140" y="24" width="16" height="72"/>
        <rect class="res__band" data-b="b2" x="178" y="24" width="16" height="72"/>
        <rect class="res__band" data-b="m" x="216" y="24" width="16" height="72"/>
        <rect class="res__band" data-b="t" x="276" y="24" width="16" height="72"/>
      </svg>
      <p class="tool__value" aria-live="polite"><span id="resVal"></span> <small id="resTol"></small></p>
    </div>
    <div class="tool__controls">
      ${swatches('b1', COLORS.slice(1), state.b1 - 1, T('lab.d1'))}
      ${swatches('b2', COLORS, state.b2, T('lab.d2'))}
      ${swatches('m', MULT, state.m, T('lab.mult'))}
      ${swatches('t', TOL, state.t, T('lab.tol'))}
    </div>`;
  const paint = () => {
    const d1 = state.b1, d2 = state.b2;
    const v = (d1 * 10 + d2) * MULT[state.m][2];
    root.querySelector('#resVal').textContent = ohms(v);
    root.querySelector('#resTol').textContent = TOL[state.t][2];
    const fill = { b1: COLORS[d1][1], b2: COLORS[d2][1], m: MULT[state.m][1], t: TOL[state.t][1] };
    root.querySelectorAll('.res__band').forEach((r) => { r.style.fill = fill[r.dataset.b]; });
    root._r3d?.setBands([fill.b1, fill.b2, fill.m, fill.t]);
  };
  root._r3d = createResistor3D(root.querySelector('.tool__3d'));
  root.querySelector('.tool__view').classList.toggle('has-3d', !!root._r3d);
  root.onchange = (e) => {
    const { name, value } = e.target;
    if (!(name in state)) return;
    state[name] = name === 'b1' ? +value + 1 : +value;
    paint();
  };
  paint();
}

/* ---------- LED series resistor ---------- */
function ledTool(root) {
  root._l3d?.dispose();
  root.innerHTML = `
    <div class="tool__view">
      <div class="tool__3d tool__3d--led" title="${T('lab.drag')}"></div>
      <button class="tool__pause" type="button" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M9 6.5v11M15 6.5v11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="i-play" d="M8.5 6v12l10-6z" fill="currentColor"/></svg><span class="sr-only">${T('lab.pauseFlow')}</span></button>
      <svg class="circ" viewBox="0 0 420 200" aria-hidden="true">
        <path id="loop" class="circ__wire" d="M70 150 V50 H350 V150 Z"/>
        <path class="circ__flow" d="M70 150 V50 H350 V150 Z"/>
        <rect x="52" y="78" width="36" height="44" rx="8" class="circ__part"/>
        <text x="70" y="105" class="circ__txt" text-anchor="middle">V</text>
        <rect x="170" y="38" width="80" height="24" rx="12" class="circ__part"/>
        <text x="210" y="55" class="circ__txt" text-anchor="middle">R</text>
        <circle id="ledGlow" cx="350" cy="100" r="34" class="circ__glow"/>
        <circle id="ledDot" cx="350" cy="100" r="16" class="circ__led"/>
      </svg>
      <p class="tool__value" aria-live="polite"><span id="ledR"></span> <small id="ledStd"></small></p>
    </div>
    <div class="tool__controls">
      <label class="rng"><span>${T('lab.supply')} <b id="vsOut"></b></span><input type="range" id="vs" min="3" max="12" step="0.1" value="5"></label>
      <label class="rng"><span>${T('lab.current')} <b id="iOut"></b></span><input type="range" id="ia" min="5" max="25" step="1" value="15"></label>
      <fieldset class="sw"><legend>${T('lab.colour')}</legend><div class="sw__row">${LEDS.map(([, , hex], i) => `
        <label class="sw__item" title="${LEDN[i]}"><input type="radio" name="led" value="${i}"${i ? '' : ' checked'}><span style="--c:${hex}"></span><b class="sr-only">${LEDN[i]}</b></label>`).join('')}</div></fieldset>
      <p class="tool__note" id="ledNote"></p>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const flow = root.querySelector('.circ__flow');
  let speed = 0, offset = 0, running = false;

  const calc = () => {
    const vs = +$('#vs').value, ma = +$('#ia').value;
    const ledIx = +root.querySelector('input[name="led"]:checked').value;
    const [, vf, hex] = LEDS[ledIx];
    const name = LEDN[ledIx];
    $('#vsOut').textContent = `${vs.toFixed(1)} V`;
    $('#iOut').textContent = `${ma} mA`;
    const drop = vs - vf;
    if (drop <= 0) {
      $('#ledR').textContent = T('lab.low');
      $('#ledStd').textContent = '';
      $('#ledNote').textContent = T('lab.needs', name, vf.toFixed(1));
      speed = 0; $('#ledDot').style.fill = '#d8d0c4'; $('#ledGlow').style.opacity = 0;
      root._l3d?.set({ lit: false, color: hex, k: 0 });
      return;
    }
    const r = drop / (ma / 1000);
    const dec = 10 ** Math.floor(Math.log10(r));
    const std = (E12.find((e) => e * dec >= r - 1e-9) || 10) * dec;   // next standard value up keeps the current at or below target
    const p = drop * (ma / 1000);
    $('#ledR').textContent = ohms(r);
    $('#ledStd').textContent = `${T('lab.use')} ${ohms(std)}`;
    $('#ledNote').textContent = T('lab.note', name, vf.toFixed(1), (p * 1000).toFixed(0), p > 0.25);
    const k = (ma - 5) / 20;
    $('#ledDot').style.fill = hex;
    $('#ledGlow').style.fill = hex;
    $('#ledGlow').style.opacity = (0.25 + k * 0.55).toFixed(2);
    speed = 20 + k * 90;
    root._l3d?.set({ lit: true, color: hex, k, bands: bandsFor(std) });
  };

  const tick = (now) => {
    if (!running) return;
    offset -= speed * 0.016;
    flow.style.strokeDashoffset = offset.toFixed(1);
    requestAnimationFrame(tick);
  };
  root._l3d = createLed3D(root.querySelector('.tool__3d'));
  const pauseBtn = root.querySelector('.tool__pause');
  root.querySelector('.tool__view').classList.toggle('has-3d', !!root._l3d);
  if (!root._l3d || reduce) pauseBtn.remove();
  else pauseBtn.addEventListener('click', () => {
    const p = !root._l3d.paused;
    root._l3d.setPaused(p);
    pauseBtn.setAttribute('aria-pressed', String(p));
    pauseBtn.querySelector('.sr-only').textContent = T(p ? 'lab.playFlow' : 'lab.pauseFlow');
  });
  root.oninput = calc;
  root.onchange = calc;
  calc();
  if (!reduce && !root._l3d) {
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) { running = true; requestAnimationFrame(tick); }
      else if (!en.isIntersecting) running = false;
    });
    io.observe(root);
    root._stop = () => { io.disconnect(); running = false; };
  }
}

/* Builds both tools in the given language; call again to switch language. */
export function initLab(t, ledNames) {
  T = t; NAMES = t('colours'); LEDN = ledNames;
  const r = document.getElementById('toolResistor');
  const l = document.getElementById('toolLed');
  if (r) resistorTool(r);
  if (l && !l._built) { ledTool(l); l._built = true; } else if (l) relabelLed(l);
}

// the LED tool keeps its settings across a language switch: only its words change
function relabelLed(root) {
  const keep = { vs: root.querySelector('#vs').value, ia: root.querySelector('#ia').value, led: root.querySelector('input[name="led"]:checked').value };
  root._stop?.();
  ledTool(root);
  root.querySelector('#vs').value = keep.vs;
  root.querySelector('#ia').value = keep.ia;
  root.querySelector(`input[name="led"][value="${keep.led}"]`).checked = true;
  root.dispatchEvent(new Event('input'));
}
