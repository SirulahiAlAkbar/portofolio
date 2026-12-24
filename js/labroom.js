/*
 * The Lab opens behind two doors. Until the visitor presses "Open the lab" only the closed bench shows;
 * the doors then slide apart and the tabs come in (Electronics, Drawing, Cube, Chess).
 * "Leave the lab" shuts the doors again; the open tab and the work in it are kept for the next visit.
 * Drawing, the cube and chess are loaded the first time their tab opens, so they cost nothing before.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = () => window.gsap;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initLabRoom(getT) {
  const gate = $('#labGate'), room = $('#labRoom'), enter = $('#labEnter'), exit = $('#labExit');
  if (!gate || !room) return { relabel() {} };
  const tabs = $$('[role="tab"]', room), ink = $('.lab__ink', room);
  const built = {};
  let T = getT(), opened = false, busy = false;

  function placeInk(tab, instant) {
    const r = tab.getBoundingClientRect(), p = tab.parentElement.getBoundingClientRect();
    const to = { x: r.left - p.left + tab.parentElement.scrollLeft, width: r.width };
    if (instant || reduce || !G()) { ink.style.transform = `translateX(${to.x}px)`; ink.style.width = `${to.width}px`; }
    else G().to(ink, { ...to, duration: 0.55, ease: 'expo.out' });
  }

  async function build(id) {
    if (built[id]) return;
    built[id] = true;
    const host = $(`#pan-${id} .lab__tool`, room);
    try {
      if (id === 'draw') built.draw = (await import('./sketch.js')).createSketch(host, T);
      if (id === 'chess') built.chess = (await import('./chess.js')).createChess(host, T);
      if (id === 'cube') built.cube = buildCube(host, (await import('./rubik.js')).createRubik);
    } catch (err) {
      console.warn(`Lab tool ${id} failed:`, err);
      host.innerHTML = `<p class="lab__err" data-i18n="lab.toolErr">${T('lab.toolErr')}</p>`;
    }
  }

  function buildCube(host, createRubik) {
    const tx = (k) => `<span data-i18n="${k}">${T(k)}</span>`;
    host.innerHTML = `
      <div class="rb">
        <div class="rb__view"><p class="rb__nogl" hidden data-i18n="lab.toolErr">${T('lab.toolErr')}</p></div>
        <div class="rb__side">
          <p class="rb__status" aria-live="polite"></p>
          <p class="rb__hint" data-i18n="lab.cube.hint">${T('lab.cube.hint')}</p>
          <div class="rb__moves" role="group" data-i18n-aria="lab.cube.turns" aria-label="${T('lab.cube.turns')}">
            ${['U', 'D', 'L', 'R', 'F', 'B'].map((m) => `<button type="button" class="rb__mv" data-m="${m}">${m}</button><button type="button" class="rb__mv" data-m="${m}" data-p="1">${m}′</button>`).join('')}
          </div>
          <div class="rb__btns">
            <button type="button" class="lab-btn" data-a="scramble">${tx('lab.cube.scramble')}</button>
            <button type="button" class="lab-btn lab-btn--ghost" data-a="rewind" disabled>${tx('lab.cube.rewind')}</button>
          </div>
        </div>
      </div>`;
    const status = $('.rb__status', host), rew = $('[data-a="rewind"]', host);
    let last = { moves: 0 };
    const say = (s = last) => {
      last = s;
      status.textContent = s.solved ? T('lab.cube.solved', s.moves) : s.scrambled ? T('lab.cube.moves', s.moves) : T('lab.cube.ready');
      rew.disabled = !s.canRewind || s.busy;
      host.querySelector('.rb').classList.toggle('is-solved', !!s.solved);
    };
    const api = createRubik($('.rb__view', host), { onState: say });
    if (!api) { $('.rb__nogl', host).hidden = false; $$('button', host).forEach((b) => { b.disabled = true; }); }
    say({ moves: 0 });
    $('.rb__moves', host).addEventListener('click', (e) => { const b = e.target.closest('.rb__mv'); if (b) api?.move(b.dataset.m, !!b.dataset.p); });
    $('.rb__btns', host).addEventListener('click', (e) => { const a = e.target.closest('button')?.dataset.a; if (a) api?.[a](); });
    host.addEventListener('keydown', (e) => {
      const k = e.key.toUpperCase();
      if (!api || e.ctrlKey || e.metaKey || e.altKey || !'UDLRFB'.includes(k) || k.length !== 1) return;
      if (e.target.matches('input, textarea')) return;
      e.preventDefault();
      api.move(k, e.shiftKey);
    });
    // turn names per button, in the visitor's language
    const names = () => $$('.rb__mv', host).forEach((b) => b.setAttribute('aria-label', T('lab.cube.turn', b.dataset.m, !!b.dataset.p)));
    names();
    return { relabel(nT) { T = nT; names(); say(); } };
  }

  function select(tab, focus) {
    const id = tab.dataset.tab, prev = tabs.find((t) => t.getAttribute('aria-selected') === 'true');
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    if (focus) tab.focus();
    placeInk(tab);
    build(id);
    if (prev === tab) return;
    const out = prev && $(`#${prev.getAttribute('aria-controls')}`), inn = $(`#${tab.getAttribute('aria-controls')}`);
    if (out) out.hidden = true;
    inn.hidden = false;
    if (!reduce && G()) G().fromTo(inn, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform' });
    window.ScrollTrigger?.refresh();
  }
  tabs.forEach((t) => t.addEventListener('click', () => select(t)));
  room.querySelector('[role="tablist"]').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    select(tabs[(n + tabs.length) % tabs.length], true);
  });

  const current = () => tabs.find((x) => x.getAttribute('aria-selected') === 'true');
  const doorL = $('.lab__door--l', gate), doorR = $('.lab__door--r', gate), sign = $('.lab__gate-in', gate);

  function open() {
    if (opened || busy) return;
    opened = true;
    enter.setAttribute('aria-expanded', 'true');
    const show = () => {
      gate.hidden = true; room.hidden = false;
      placeInk(current(), true);
      current().focus({ preventScroll: true });
      window.ScrollTrigger?.refresh();
    };
    if (reduce || !G()) { show(); return; }
    busy = true;
    const g = G(), tools = $$('.tool', $(`#${current().getAttribute('aria-controls')}`));
    g.killTweensOf([doorL, doorR]);
    g.timeline({ onComplete: () => { busy = false; window.ScrollTrigger?.refresh(); } })
      .to(sign, { autoAlpha: 0, y: -18, duration: 0.35, ease: 'power2.in' })
      .to(doorL, { xPercent: -101, duration: 1, ease: 'expo.inOut' }, 0.2)
      .to(doorR, { xPercent: 101, duration: 1, ease: 'expo.inOut' }, 0.2)
      .add(show, 0.95)
      .fromTo([...tabs, exit], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, ease: 'expo.out', clearProps: 'opacity,transform' }, 1)
      .fromTo(tools, { opacity: 0, y: 60, rotationX: 12, transformPerspective: 1100, transformOrigin: '50% 100%' }, { opacity: 1, y: 0, rotationX: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', clearProps: 'opacity,transform' }, 1.05);
  }

  function close() {
    if (!opened || busy) return;
    const swap = () => { room.hidden = true; gate.hidden = false; window.ScrollTrigger?.refresh(); };
    const done = () => { opened = busy = false; enter.setAttribute('aria-expanded', 'false'); enter.focus({ preventScroll: true }); };
    if (reduce || !G()) { swap(); done(); return; }
    busy = true;
    G().timeline({ onComplete: done })
      .to(room, { opacity: 0, duration: 0.25, ease: 'power2.in' })
      .add(swap)
      .set(room, { clearProps: 'opacity' })
      .to(doorL, { xPercent: 0, duration: 0.8, ease: 'expo.inOut' })
      .to(doorR, { xPercent: 0, duration: 0.8, ease: 'expo.inOut' }, '<')
      .to(sign, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'expo.out' }, '-=0.15');
  }
  exit.addEventListener('click', close);
  enter.addEventListener('click', open);
  // the doors part a little when the pointer is on the button
  if (!reduce && G()) {
    const crack = (v) => { G().to(doorL, { xPercent: -v, duration: 0.6, ease: 'expo.out' }); G().to(doorR, { xPercent: v, duration: 0.6, ease: 'expo.out' }); };
    enter.addEventListener('pointerenter', () => !opened && crack(3));
    enter.addEventListener('pointerleave', () => !opened && crack(0));
    enter.addEventListener('focus', () => !opened && enter.matches(':focus-visible') && crack(3));
    enter.addEventListener('blur', () => !opened && crack(0));
  }
  addEventListener('resize', () => { const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true'); if (opened && t) placeInk(t, true); });

  return {
    relabel(nT) {
      T = nT;
      built.draw?.relabel?.(nT); built.chess?.relabel?.(nT); built.cube?.relabel?.(nT);
      const t = tabs.find((x) => x.getAttribute('aria-selected') === 'true');
      if (opened && t) requestAnimationFrame(() => placeInk(t, true));
    },
  };
}
