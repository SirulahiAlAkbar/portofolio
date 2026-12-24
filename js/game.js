/*
 * 404 / error page game: "Close the circuit".
 * The board is a random spanning tree of wire tiles between a battery (left)
 * and an LED (right). Every tile is turned a random number of quarter turns.
 * Tap or click a tile to turn it clockwise; arrow keys move between tiles and
 * Enter or Space turns one. Powered wire lights up as it connects; the level
 * is won when current reaches the LED. Boards grow from 4x4 up to 7x7.
 */
import { pickLang } from './i18n.js';

const { gsap } = window;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
const isError = params.has('e');

const TEXT = {
  en: {
    title: 'This page came loose.',
    text404: 'The link points at nothing. While you are here, close the circuit: tap a tile to turn it until the LED lights.',
    textErr: 'Something on the site broke. While it is fixed, close the circuit: tap a tile to turn it until the LED lights.',
    home: 'Back to home', shuffle: 'New board', level: 'Level', moves: 'Moves', best: 'Best',
    won: (n) => `Circuit closed in ${n} moves.`, next: 'Next level', tile: (r, c) => `Tile, row ${r}, column ${c}`, board: 'Circuit board',
  },
  id: {
    title: 'Halaman ini terlepas.',
    text404: 'Tautan ini tidak mengarah ke mana pun. Selagi di sini, sambungkan sirkuitnya: ketuk ubin untuk memutarnya sampai LED menyala.',
    textErr: 'Ada yang rusak di situs ini. Sambil diperbaiki, sambungkan sirkuitnya: ketuk ubin untuk memutarnya sampai LED menyala.',
    home: 'Kembali ke beranda', shuffle: 'Papan baru', level: 'Level', moves: 'Langkah', best: 'Terbaik',
    won: (n) => `Sirkuit tersambung dalam ${n} langkah.`, next: 'Level berikutnya', tile: (r, c) => `Ubin, baris ${r}, kolom ${c}`, board: 'Papan sirkuit',
  },
  de: {
    title: 'Diese Seite hat sich gelöst.',
    text404: 'Der Link führt ins Leere. Wenn du schon hier bist: Schließ den Stromkreis. Tippe auf ein Feld, um es zu drehen, bis die LED leuchtet.',
    textErr: 'Auf der Seite ist etwas kaputtgegangen. Bis es repariert ist: Schließ den Stromkreis. Tippe auf ein Feld, um es zu drehen, bis die LED leuchtet.',
    home: 'Zur Startseite', shuffle: 'Neues Brett', level: 'Level', moves: 'Züge', best: 'Bestwert',
    won: (n) => `Stromkreis in ${n} Zügen geschlossen.`, next: 'Nächstes Level', tile: (r, c) => `Feld, Reihe ${r}, Spalte ${c}`, board: 'Schaltbrett',
  },
};
const lang = pickLang();
const T = TEXT[lang] || TEXT.en;
document.documentElement.lang = lang;

const N_ = 1, E_ = 2, S_ = 4, W_ = 8;
const DIRS = [[N_, -1, 0, S_], [E_, 0, 1, W_], [S_, 1, 0, N_], [W_, 0, -1, E_]];
const rot = (m, k) => { for (let i = 0; i < (k & 3); i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const rnd = (n) => Math.floor(Math.random() * n);

const $ = (s) => document.querySelector(s);
const svg = $('#board');
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

let level = 1, N = 4, base, turns, src, dst, moves = 0, done = false, tiles = [];

function generate() {
  N = Math.min(7, 3 + level);
  base = Array.from({ length: N }, () => Array(N).fill(0));
  src = rnd(N); dst = rnd(N);
  // randomised depth-first search: a spanning tree, so exactly one way through
  const seen = Array.from({ length: N }, () => Array(N).fill(false));
  const stack = [[src, 0]];
  seen[src][0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const open = DIRS.filter(([, dr, dc]) => seen[r + dr]?.[c + dc] === false);
    if (!open.length) { stack.pop(); continue; }
    const [bit, dr, dc, back] = open[rnd(open.length)];
    base[r][c] |= bit; base[r + dr][c + dc] |= back;
    seen[r + dr][c + dc] = true;
    stack.push([r + dr, c + dc]);
  }
  base[src][0] |= W_;
  base[dst][N - 1] |= E_;
  do { turns = base.map((row) => row.map(() => rnd(4))); } while (solved().win);
  moves = 0; done = false;
}

function current(r, c) { return rot(base[r][c], turns[r][c]); }

function solved() {
  const live = Array.from({ length: N }, () => Array(N).fill(false));
  if (!(current(src, 0) & W_)) return { live, win: false };
  const q = [[src, 0]];
  live[src][0] = true;
  while (q.length) {
    const [r, c] = q.shift();
    const m = current(r, c);
    for (const [bit, dr, dc, back] of DIRS) {
      const rr = r + dr, cc = c + dc;
      if (!(m & bit) || live[rr]?.[cc] !== false) continue;
      if (current(rr, cc) & back) { live[rr][cc] = true; q.push([rr, cc]); }
    }
  }
  return { live, win: live[dst][N - 1] && !!(current(dst, N - 1) & E_) };
}

function draw() {
  svg.replaceChildren();
  const W = N * 100;
  svg.setAttribute('viewBox', `-80 -10 ${W + 160} ${W + 20}`);
  svg.setAttribute('aria-label', T.board);
  // battery
  const by = src * 100 + 50;
  el('line', { x1: -24, y1: by, x2: 4, y2: by, class: 'tile__wire', id: 'wireIn' }, svg);
  el('rect', { x: -70, y: by - 26, width: 46, height: 52, rx: 12, class: 'term' }, svg);
  el('text', { x: -47, y: by + 8, 'text-anchor': 'middle', class: 'term-txt' }, svg).textContent = '+';
  // LED
  const ly = dst * 100 + 50;
  el('line', { x1: W - 4, y1: ly, x2: W + 30, y2: ly, class: 'tile__wire', id: 'wireOut' }, svg);
  el('circle', { cx: W + 50, cy: ly, r: 40, fill: 'var(--accent)', class: 'led-glow', id: 'ledGlow', opacity: 0, style: 'filter: blur(14px)' }, svg);
  el('circle', { cx: W + 50, cy: ly, r: 20, class: 'term', id: 'ledDot' }, svg);

  tiles = [];
  for (let r = 0; r < N; r++) {
    tiles[r] = [];
    for (let c = 0; c < N; c++) {
      const x = c * 100, y = r * 100;
      const g = el('g', { class: 'tile', tabindex: r === 0 && c === 0 ? 0 : -1, role: 'button', 'aria-label': T.tile(r + 1, c + 1) }, svg);
      el('rect', { x: x + 3, y: y + 3, width: 94, height: 94, rx: 20, class: 'tile__bg' }, g);
      const inner = el('g', { class: 'tile__in' }, g);
      const m = base[r][c];
      const cx = x + 50, cy = y + 50;
      const ends = { [N_]: [cx, y - 3], [E_]: [x + 103, cy], [S_]: [cx, y + 103], [W_]: [x - 3, cy] };
      for (const bit of [N_, E_, S_, W_]) if (m & bit) el('line', { x1: cx, y1: cy, x2: ends[bit][0], y2: ends[bit][1], class: 'tile__wire' }, inner);
      const deg = [N_, E_, S_, W_].filter((b) => m & b).length;
      el('circle', { cx, cy, r: deg === 1 ? 13 : 9, class: 'tile__pad' }, inner);
      inner._angle = turns[r][c] * 90;
      if (gsap && !reduce) gsap.set(inner, { rotation: inner._angle, svgOrigin: `${cx} ${cy}` });
      else inner.setAttribute('transform', `rotate(${inner._angle} ${cx} ${cy})`);
      g.addEventListener('click', () => turn(r, c));
      g.addEventListener('keydown', (e) => key(e, r, c));
      tiles[r][c] = { g, inner, cx, cy };
    }
  }
  paint(false);
  if (gsap && !reduce) gsap.from('.tile', { scale: 0.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(1.8)', stagger: { amount: 0.5, grid: [N, N], from: 'center' } });
}

function paint(check = true) {
  const { live, win } = solved();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) tiles[r][c].g.classList.toggle('is-live', live[r][c]);
  svg.querySelector('#wireIn').style.stroke = 'var(--accent)';
  svg.querySelector('#wireOut').style.stroke = win ? 'var(--accent)' : '';
  $('#ledGlow').setAttribute('opacity', win ? 1 : 0);
  $('#ledDot').style.fill = win ? 'var(--accent)' : '';
  $('#moves').textContent = moves;
  $('#level').textContent = level;
  if (check && win) finish();
}

function turn(r, c) {
  if (done) return;
  turns[r][c] = (turns[r][c] + 1) & 3;
  moves++;
  navigator.vibrate?.(6);
  const t = tiles[r][c];
  t.inner._angle += 90;
  if (gsap && !reduce) gsap.to(t.inner, { rotation: t.inner._angle, svgOrigin: `${t.cx} ${t.cy}`, duration: 0.38, ease: 'back.out(2.2)' });
  else t.inner.setAttribute('transform', `rotate(${t.inner._angle} ${t.cx} ${t.cy})`);
  paint();
}

function key(e, r, c) {
  const go = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  if (go) {
    const rr = Math.min(N - 1, Math.max(0, r + go[0])), cc = Math.min(N - 1, Math.max(0, c + go[1]));
    tiles[r][c].g.tabIndex = -1; tiles[rr][cc].g.tabIndex = 0; tiles[rr][cc].g.focus();
    e.preventDefault();
  } else if (e.key === 'Enter' || e.key === ' ') { turn(r, c); e.preventDefault(); }
}

function finish() {
  done = true;
  navigator.vibrate?.([12, 40, 12]);
  const bestKey = `circuit-best-${N}`;
  const best = Math.min(+(localStorage.getItem(bestKey) || Infinity), moves);
  localStorage.setItem(bestKey, best);
  const msg = $('#msg');
  msg.innerHTML = '';
  msg.append(`${T.won(moves)} ${T.best}: ${best}. `);
  const next = document.createElement('button');
  next.textContent = T.next;
  next.addEventListener('click', () => { level++; start(); });
  msg.append(next);
  if (gsap && !reduce) {
    gsap.fromTo('.tile.is-live .tile__bg', { scale: 1 }, { scale: 1.08, transformOrigin: '50% 50%', yoyo: true, repeat: 1, duration: 0.25, stagger: 0.02, ease: 'power2.out' });
    gsap.fromTo('#ledGlow', { attr: { r: 20 } }, { attr: { r: 46 }, duration: 0.9, ease: 'expo.out' });
  }
  next.focus();
}

function start() {
  generate();
  draw();
  $('#msg').textContent = '';
}

// page text
$('#title').textContent = T.title;
$('#text').textContent = isError ? T.textErr : T.text404;
$('#home').querySelector('span').textContent = T.home;
$('#shuffle').querySelector('span').textContent = T.shuffle;
$('#levelLabel').textContent = T.level;
$('#movesLabel').textContent = T.moves;
if (isError) $('#code').innerHTML = 'Oops<em>.</em>';
$('#shuffle').addEventListener('click', start);
if (gsap && !reduce) gsap.from(['#code', '#title', '#text', '.lost__actions', '.board'], { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out' });
start();
