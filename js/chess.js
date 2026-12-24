/*
 * Chess in the Lab: you play white against a small engine.
 * Full rules: castling, en passant, promotion (to a queen), check, checkmate and stalemate.
 * The engine searches three plies with alpha-beta, captures first, scoring material plus a little position.
 * Click (or Enter on) a piece, then a highlighted square. Moves glide with GSAP; undo takes back a full turn.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// solid glyphs for both sides, coloured by CSS; U+FE0E asks for text, never emoji
const GLYPH = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const FILES = 'abcdefgh';
const isW = (c) => c && c === c.toUpperCase();
const colorOf = (c) => (c ? (isW(c) ? 'w' : 'b') : null);
const sq = (i) => `${FILES[i % 8]}${8 - Math.floor(i / 8)}`;

function start() {
  const b = Array(64).fill('');
  'rnbqkbnr'.split('').forEach((c, f) => { b[f] = c; b[8 + f] = 'p'; b[48 + f] = 'P'; b[56 + f] = c.toUpperCase(); });
  return { b, turn: 'w', castle: { K: true, Q: true, k: true, q: true }, ep: -1 };
}

const N_OFF = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const K_OFF = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function attacked(b, idx, by) {
  const r = Math.floor(idx / 8), f = idx % 8;
  const at = (rr, ff) => (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 ? b[rr * 8 + ff] : null);
  const own = (c, t) => c && colorOf(c) === by && c.toLowerCase() === t;
  const pr = by === 'w' ? r + 1 : r - 1;
  if (own(at(pr, f - 1), 'p') || own(at(pr, f + 1), 'p')) return true;
  for (const [dr, df] of N_OFF) if (own(at(r + dr, f + df), 'n')) return true;
  for (const [dr, df] of K_OFF) if (own(at(r + dr, f + df), 'k')) return true;
  for (const [dirs, kinds] of [[DIAG, 'bq'], [ORTH, 'rq']]) for (const [dr, df] of dirs) {
    let rr = r + dr, ff = f + df;
    while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
      const c = b[rr * 8 + ff];
      if (c) { if (colorOf(c) === by && kinds.includes(c.toLowerCase())) return true; break; }
      rr += dr; ff += df;
    }
  }
  return false;
}

function pseudo(s) {
  const { b, turn } = s, out = [];
  const enemy = turn === 'w' ? 'b' : 'w';
  for (let i = 0; i < 64; i++) {
    const c = b[i];
    if (!c || colorOf(c) !== turn) continue;
    const t = c.toLowerCase(), r = Math.floor(i / 8), f = i % 8;
    const add = (to, extra = {}) => out.push({ from: i, to, piece: c, cap: b[to], ...extra });
    if (t === 'p') {
      const dir = turn === 'w' ? -1 : 1, startRank = turn === 'w' ? 6 : 1, last = turn === 'w' ? 0 : 7;
      const one = i + dir * 8;
      if (r + dir >= 0 && r + dir < 8 && !b[one]) {
        add(one, r + dir === last ? { promo: true } : {});
        if (r === startRank && !b[one + dir * 8]) add(one + dir * 8, { double: true });
      }
      for (const df of [-1, 1]) {
        const ff = f + df, to = (r + dir) * 8 + ff;
        if (ff < 0 || ff > 7 || r + dir < 0 || r + dir > 7) continue;
        if (b[to] && colorOf(b[to]) === enemy) add(to, r + dir === last ? { promo: true } : {});
        else if (to === s.ep) add(to, { epCap: to - dir * 8, cap: turn === 'w' ? 'p' : 'P' });
      }
    } else if (t === 'n' || t === 'k') {
      for (const [dr, df] of t === 'n' ? N_OFF : K_OFF) {
        const rr = r + dr, ff = f + df;
        if (rr < 0 || rr > 7 || ff < 0 || ff > 7) continue;
        const to = rr * 8 + ff;
        if (!b[to] || colorOf(b[to]) === enemy) add(to);
      }
      if (t === 'k') {
        const home = turn === 'w' ? 60 : 4, [KS, QS] = turn === 'w' ? ['K', 'Q'] : ['k', 'q'];
        if (i === home && !attacked(b, home, enemy)) {
          if (s.castle[KS] && !b[home + 1] && !b[home + 2] && !attacked(b, home + 1, enemy) && !attacked(b, home + 2, enemy)) add(home + 2, { castle: 'k' });
          if (s.castle[QS] && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(b, home - 1, enemy) && !attacked(b, home - 2, enemy)) add(home - 2, { castle: 'q' });
        }
      }
    } else {
      const dirs = t === 'b' ? DIAG : t === 'r' ? ORTH : [...DIAG, ...ORTH];
      for (const [dr, df] of dirs) {
        let rr = r + dr, ff = f + df;
        while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
          const to = rr * 8 + ff;
          if (b[to]) { if (colorOf(b[to]) === enemy) add(to); break; }
          add(to); rr += dr; ff += df;
        }
      }
    }
  }
  return out;
}

function play(s, m) {
  const b = s.b.slice(), castle = { ...s.castle };
  b[m.to] = m.promo ? (s.turn === 'w' ? 'Q' : 'q') : m.piece;
  b[m.from] = '';
  if (m.epCap !== undefined) b[m.epCap] = '';
  if (m.castle) {
    const home = s.turn === 'w' ? 60 : 4;
    if (m.castle === 'k') { b[home + 1] = b[home + 3]; b[home + 3] = ''; } else { b[home - 1] = b[home - 4]; b[home - 4] = ''; }
  }
  if (m.piece === 'K') castle.K = castle.Q = false;
  if (m.piece === 'k') castle.k = castle.q = false;
  for (const [i, key] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.from === i || m.to === i) castle[key] = false;
  return { b, turn: s.turn === 'w' ? 'b' : 'w', castle, ep: m.double ? (m.from + m.to) / 2 : -1 };
}

const kingAt = (b, color) => b.indexOf(color === 'w' ? 'K' : 'k');
const inCheck = (s, color = s.turn) => attacked(s.b, kingAt(s.b, color), color === 'w' ? 'b' : 'w');
function legal(s) {
  return pseudo(s).filter((m) => { const n = play(s, m); return !attacked(n.b, kingAt(n.b, s.turn), n.turn); });
}

// small positional nudges: pawns forward, knights and bishops toward the centre
const centre = (i) => { const r = Math.floor(i / 8), f = i % 8; return 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(f - 3.5)); };
function evaluate(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const c = b[i];
    if (!c) continue;
    const t = c.toLowerCase(), w = isW(c), r = Math.floor(i / 8);
    let v = VAL[t];
    if (t === 'p') v += (w ? 6 - r : r - 1) * 8 + (centre(i) > 2 ? 10 : 0);
    else if (t === 'n' || t === 'b') v += centre(i) * 10;
    else if (t === 'q') v += centre(i) * 3;
    s += w ? v : -v;
  }
  return s;
}
function search(s, depth, alpha, beta) {
  const moves = legal(s);
  if (!moves.length) return inCheck(s) ? (s.turn === 'w' ? -1e6 - depth : 1e6 + depth) : 0;
  if (depth === 0) return evaluate(s.b);
  moves.sort((a, b) => (b.cap ? VAL[b.cap.toLowerCase()] : 0) - (a.cap ? VAL[a.cap.toLowerCase()] : 0));
  if (s.turn === 'w') {
    let best = -Infinity;
    for (const m of moves) { best = Math.max(best, search(play(s, m), depth - 1, alpha, beta)); alpha = Math.max(alpha, best); if (alpha >= beta) break; }
    return best;
  }
  let best = Infinity;
  for (const m of moves) { best = Math.min(best, search(play(s, m), depth - 1, alpha, beta)); beta = Math.min(beta, best); if (alpha >= beta) break; }
  return best;
}
function bestMove(s) {
  const moves = legal(s);
  let best = null, score = Infinity;
  // a little shuffle so equal moves vary between games
  moves.sort(() => Math.random() - 0.5).sort((a, b) => (b.cap ? 1 : 0) - (a.cap ? 1 : 0));
  for (const m of moves) {
    const v = search(play(s, m), 2, -Infinity, Infinity);
    if (v < score) { score = v; best = m; }
  }
  return best;
}

export function createChess(root, T) {
  root.innerHTML = `
    <div class="chess">
      <div class="chess__board" role="grid" aria-label="${T('lab.chess.board')}" data-i18n-aria="lab.chess.board"></div>
      <div class="chess__side">
        <p class="chess__status" aria-live="polite"></p>
        <p class="chess__hint" data-i18n="lab.chess.hint">${T('lab.chess.hint')}</p>
        <ol class="chess__log"></ol>
        <div class="chess__btns">
          <button type="button" class="lab-btn" data-a="new"><span data-i18n="lab.chess.new">${T('lab.chess.new')}</span></button>
          <button type="button" class="lab-btn lab-btn--ghost" data-a="undo"><span data-i18n="lab.chess.undo">${T('lab.chess.undo')}</span></button>
        </div>
      </div>
    </div>`;
  const boardEl = root.querySelector('.chess__board'), statusEl = root.querySelector('.chess__status'), logEl = root.querySelector('.chess__log');
  let s = start(), history = [], sel = -1, targets = [], lastMv = null, thinking = false, over = false, log = [];
  const cells = [];
  for (let i = 0; i < 64; i++) {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = `chess__sq ${(Math.floor(i / 8) + i) % 2 ? 'is-dark' : 'is-light'}`;
    c.dataset.i = i;
    c.setAttribute('role', 'gridcell');
    if (i % 8 === 0) c.dataset.rank = 8 - Math.floor(i / 8);
    if (i >= 56) c.dataset.file = FILES[i % 8];
    boardEl.append(c);
    cells.push(c);
  }
  const NAME = (c) => `${T(isW(c) ? 'lab.chess.white' : 'lab.chess.black')} ${T(`lab.chess.${c.toLowerCase()}`)}`;
  function paint() {
    const check = inCheck(s) ? kingAt(s.b, s.turn) : -1;
    cells.forEach((el, i) => {
      const c = s.b[i];
      el.innerHTML = c ? `<span class="chess__pc ${isW(c) ? 'is-w' : 'is-b'}" aria-hidden="true">${GLYPH[c.toLowerCase()]}\uFE0E</span>` : '';
      el.classList.toggle('is-sel', i === sel);
      el.classList.toggle('is-target', targets.some((m) => m.to === i));
      el.classList.toggle('is-cap', targets.some((m) => m.to === i && m.cap));
      el.classList.toggle('is-last', !!lastMv && (lastMv.from === i || lastMv.to === i));
      el.classList.toggle('is-check', i === check);
      el.setAttribute('aria-label', `${sq(i)}${c ? `, ${NAME(c)}` : ''}`);
    });
    // one line per full move: number, white's move, black's reply
    const rows = [];
    for (let i = 0; i < log.length; i += 2) rows.push(`<li>${log[i]}${log[i + 1] ? ` ${log[i + 1]}` : ''}</li>`);
    logEl.innerHTML = rows.join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
  function status() {
    const moves = legal(s);
    over = !moves.length;
    let msg;
    if (over) msg = inCheck(s) ? T(s.turn === 'w' ? 'lab.chess.lost' : 'lab.chess.won') : T('lab.chess.draw');
    else if (thinking) msg = T('lab.chess.thinking');
    else msg = inCheck(s) ? T('lab.chess.check') : T('lab.chess.yourTurn');
    statusEl.textContent = msg;
    root.querySelector('.chess').classList.toggle('is-over', over);
  }
  const notation = (m) => `${m.piece.toLowerCase() === 'p' ? '' : m.piece.toUpperCase()}${m.cap ? 'x' : ''}${sq(m.to)}${m.promo ? '=Q' : ''}`;
  // the moving piece glides from its old square to its new one
  function animate(m, done) {
    const g = window.gsap;
    if (!g || reduce) { done(); return; }
    const from = cells[m.from].getBoundingClientRect(), to = cells[m.to].getBoundingClientRect();
    done();
    const pc = cells[m.to].querySelector('.chess__pc');
    if (pc) g.fromTo(pc, { x: from.left - to.left, y: from.top - to.top, scale: 1.15 }, { x: 0, y: 0, scale: 1, duration: 0.38, ease: 'power3.out', clearProps: 'transform' });
    if (m.cap && pc) g.fromTo(cells[m.to], { '--flash': 1 }, { '--flash': 0, duration: 0.6 });
  }
  function commit(m) {
    history.push({ s, lastMv, log: log.slice() });
    const prev = s;
    s = play(s, m); lastMv = m;
    log.push(`${prev.turn === 'w' ? `${Math.ceil((log.length + 1) / 2)}. ` : ''}${notation(m)}`);
    sel = -1; targets = [];
    animate(m, paint);
    status();
  }
  function engine() {
    if (over || s.turn !== 'b') return;
    thinking = true; status();
    setTimeout(() => {
      const m = bestMove(s);
      thinking = false;
      if (m) commit(m); else status();
    }, 320);
  }
  boardEl.addEventListener('click', (e) => {
    const el = e.target.closest('.chess__sq');
    if (!el || thinking || over || s.turn !== 'w') return;
    const i = +el.dataset.i, t = targets.find((m) => m.to === i);
    if (t) { commit(t); engine(); return; }
    if (s.b[i] && colorOf(s.b[i]) === 'w') { sel = i; targets = legal(s).filter((m) => m.from === i); }
    else { sel = -1; targets = []; }
    paint();
  });
  // arrow keys move focus over the board
  boardEl.addEventListener('keydown', (e) => {
    const el = e.target.closest('.chess__sq');
    if (!el) return;
    const i = +el.dataset.i, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (d === undefined) return;
    e.preventDefault();
    const n = i + d;
    if (n >= 0 && n < 64 && !(Math.abs(d) === 1 && Math.floor(n / 8) !== Math.floor(i / 8))) cells[n].focus();
  });
  root.querySelector('[data-a="new"]').addEventListener('click', () => { s = start(); history = []; sel = -1; targets = []; lastMv = null; log = []; thinking = false; paint(); status(); });
  root.querySelector('[data-a="undo"]').addEventListener('click', () => {
    if (thinking || !history.length) return;
    // take back the engine's reply and your move together
    let h = history.pop();
    if (s.turn === 'w' && history.length) h = history.pop();
    ({ s, lastMv, log } = h); sel = -1; targets = []; paint(); status();
  });
  paint(); status();
  if (window.gsap && !reduce) window.gsap.from(root.querySelectorAll('.chess__pc'), { y: -24, autoAlpha: 0, duration: 0.5, stagger: { each: 0.012, from: 'center' }, ease: 'back.out(2)', clearProps: 'all' });
  return { relabel(nT) { T = nT; status(); paint(); } };
}
