/*
 * Sketchpad for the Lab (drawing is one of the hobbies in data.js).
 * Strokes are kept as point lists, so a resize redraws them sharp and undo removes whole strokes.
 * Pen pressure thickens the line where the device reports it. Mirror draws a second stroke reflected
 * about the centre line. Save writes a PNG on the visitor's own machine; nothing is uploaded.
 */
const INKS = ['#1b1f1e', '#23514a', '#7fb8a6', '#c9a24a', '#c9483a', '#5d7fae'];

export function createSketch(root, T) {
  const tx = (k) => `<span data-i18n="${k}">${T(k)}</span>`;
  root.innerHTML = `
    <div class="sk">
      <div class="sk__bar">
        <div class="sk__inks" role="radiogroup" data-i18n-aria="lab.draw.colour" aria-label="${T('lab.draw.colour')}">
          ${INKS.map((c, i) => `<button type="button" class="sk__ink" role="radio" aria-checked="${i === 0}" style="--c:${c}" data-c="${c}" aria-label="${T('lab.draw.inks')[i]}"></button>`).join('')}
        </div>
        <label class="sk__size"><span class="sr-only" data-i18n="lab.draw.size">${T('lab.draw.size')}</span>
          <input type="range" min="1" max="28" value="4" aria-label="${T('lab.draw.size')}" data-i18n-aria="lab.draw.size"><i aria-hidden="true"></i></label>
        <div class="sk__btns">
          <button type="button" class="lab-btn lab-btn--ghost" data-a="erase" aria-pressed="false">${tx('lab.draw.eraser')}</button>
          <button type="button" class="lab-btn lab-btn--ghost" data-a="mirror" aria-pressed="false">${tx('lab.draw.mirror')}</button>
          <button type="button" class="lab-btn lab-btn--ghost" data-a="undo">${tx('lab.draw.undo')}</button>
          <button type="button" class="lab-btn lab-btn--ghost" data-a="clear">${tx('lab.draw.clear')}</button>
          <button type="button" class="lab-btn" data-a="save">${tx('lab.draw.save')}</button>
        </div>
      </div>
      <div class="sk__paper">
        <canvas role="img" aria-label="${T('lab.draw.canvas')}" data-i18n-aria="lab.draw.canvas"></canvas>
        <span class="sk__axis" aria-hidden="true"></span>
        <p class="sk__hint" data-i18n="lab.draw.hint">${T('lab.draw.hint')}</p>
      </div>
    </div>`;
  const wrap = root.querySelector('.sk'), paper = root.querySelector('.sk__paper'), cv = root.querySelector('canvas'), g = cv.getContext('2d');
  const size = root.querySelector('input[type="range"]'), dot = root.querySelector('.sk__size i');
  let ink = INKS[0], erase = false, mirror = false, strokes = [], cur = null, W = 0, H = 0;
  const dpr = Math.min(devicePixelRatio || 1, 2);

  // points are stored in 0..1 paper units, so strokes survive a resize
  function line(s) {
    const pts = s.pts;
    if (!pts.length) return;
    g.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
    g.strokeStyle = s.color; g.fillStyle = s.color; g.lineCap = 'round'; g.lineJoin = 'round';
    const draw = (fx) => {
      const P = (p) => [fx(p[0]) * W, p[1] * H];
      if (pts.length === 1) { const [x, y] = P(pts[0]); g.beginPath(); g.arc(x, y, (s.size * pts[0][2]) / 2, 0, 6.283); g.fill(); return; }
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = P(pts[i - 1]), [x1, y1] = P(pts[i]);
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        g.lineWidth = s.size * (pts[i - 1][2] + pts[i][2]) / 2;
        g.beginPath();
        if (i === 1) g.moveTo(x0, y0); else { const [xp, yp] = P(pts[i - 2]); g.moveTo((xp + x0) / 2, (yp + y0) / 2); }
        g.quadraticCurveTo(x0, y0, mx, my);
        if (i === pts.length - 1) g.lineTo(x1, y1);
        g.stroke();
      }
    };
    draw((x) => x);
    if (s.mirror) draw((x) => 1 - x);
  }
  function redraw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    let from = 0;
    strokes.forEach((s, i) => { if (s.clear) from = i + 1; });
    strokes.slice(from).forEach(line);
    g.globalCompositeOperation = 'source-over';
  }
  const fit = () => {
    W = paper.clientWidth; H = paper.clientHeight;
    if (!W || !H) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    redraw();
  };
  new ResizeObserver(fit).observe(paper);

  const empty = () => { const last = strokes.findLastIndex((s) => s.clear); return strokes.length - last - 1 === 0; };
  const sync = () => {
    wrap.classList.toggle('is-empty', empty());
    root.querySelector('[data-a="undo"]').disabled = !strokes.length;
    root.querySelector('[data-a="clear"]').disabled = empty();
  };
  const pt = (e) => { const r = cv.getBoundingClientRect(); const p = e.pointerType === 'pen' && e.pressure ? 0.35 + e.pressure * 1.1 : 1; return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, p]; };
  cv.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    cv.setPointerCapture(e.pointerId);
    cur = { color: ink, size: +size.value, erase, mirror, pts: [pt(e)] };
    strokes.push(cur);
    redraw(); sync();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!cur) return;
    // coalesced events keep fast strokes smooth on 60 Hz screens
    (e.getCoalescedEvents?.() || [e]).forEach((ev) => cur.pts.push(pt(ev)));
    redraw();
  });
  const end = () => { cur = null; };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);

  const showDot = () => { dot.style.setProperty('--s', `${size.value}px`); dot.style.setProperty('--c', erase ? 'transparent' : ink); };
  size.addEventListener('input', showDot);
  root.querySelector('.sk__inks').addEventListener('click', (e) => {
    const b = e.target.closest('.sk__ink');
    if (!b) return;
    ink = b.dataset.c;
    root.querySelectorAll('.sk__ink').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    if (erase) toggle('erase');
    showDot();
  });
  function toggle(a) {
    const b = root.querySelector(`[data-a="${a}"]`), on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    if (a === 'erase') erase = on; else { mirror = on; wrap.classList.toggle('is-mirror', on); }
    showDot();
  }
  root.querySelector('.sk__btns').addEventListener('click', (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'erase' || a === 'mirror') toggle(a);
    else if (a === 'undo') { strokes.pop(); redraw(); sync(); }
    else if (a === 'clear') { if (!empty()) { strokes.push({ clear: true }); redraw(); sync(); } }   // undo brings the drawing back
    else if (a === 'save') {
      const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
      const o = out.getContext('2d');
      o.fillStyle = getComputedStyle(paper).backgroundColor || '#fff'; o.fillRect(0, 0, out.width, out.height);
      o.drawImage(cv, 0, 0);
      const link = document.createElement('a');
      link.download = 'sketch.png'; link.href = out.toDataURL('image/png'); link.click();
    }
  });
  showDot(); sync(); fit();
  return { relabel(nT) { T = nT; root.querySelectorAll('.sk__ink').forEach((b, i) => b.setAttribute('aria-label', T('lab.draw.inks')[i])); } };
}
