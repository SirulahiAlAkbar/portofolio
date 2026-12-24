/*
 * Small answers to the pointer. Every effect starts from something the visitor does and settles by itself;
 * nothing loops on its own, and nothing here runs under reduced motion.
 */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initFx({ gsap, ScrollTrigger }) {
  if (!gsap || reduce) return {};
  // a card sinks a little under a finger, so the touch is felt before the page scrolls
  $$('.card:not(.slide)').forEach((card) => {
    card.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') gsap.to(card, { scale: 0.98, duration: 0.2, ease: 'power2.out' }); });
    const up = () => gsap.to(card, { scale: 1, duration: 0.5, ease: 'power3.out' });
    card.addEventListener('pointerup', up);
    card.addEventListener('pointercancel', up);
  });
  led(gsap, ScrollTrigger);
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) { navPatch(gsap); magnets(gsap); cardLight(); }
  return {};
}

// the patch of light in the nav grows on the first link and then glides between links
function navPatch(gsap) {
  const box = $('.nav__links'), hov = $('.nav__hov');
  if (!box || !hov) return;
  let on = false;
  box.addEventListener('pointerover', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const to = { x: a.offsetLeft, width: a.offsetWidth };
    if (!on) gsap.set(hov, to);
    on = true;
    gsap.to(hov, { ...to, opacity: 1, duration: 0.5, ease: 'expo.out', overwrite: true });
  });
  box.addEventListener('pointerleave', () => { on = false; gsap.to(hov, { opacity: 0, duration: 0.3, overwrite: true }); });
}

// main buttons lean toward the pointer and spring back
function magnets(gsap) {
  $$('.hero__actions .btn, .nav__logo').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' }), y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.22); y((e.clientY - r.top - r.height / 2) * 0.3);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

// skill cards are re-rendered with the language, so the listener sits on their parent
function cardLight() {
  $('#skillRows')?.addEventListener('pointermove', (e) => {
    const c = e.target.closest('.skl__card');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
}

// light screen: the picture has depth. Scrolling moves the circles up and down, the pointer moves the layers sideways,
// and a press sends rings out from that spot.
function led(gsap, ScrollTrigger) {
  const view = $('.led__view');
  if (!view) return;
  const [big, small, rings] = $$('.led__art i', view);
  if (ScrollTrigger) {
    const st = { trigger: view, start: 'top bottom', end: 'bottom top', scrub: 0.6 };
    gsap.fromTo(big, { y: 46 }, { y: -46, ease: 'none', scrollTrigger: st });
    gsap.fromTo(small, { y: -70 }, { y: 70, ease: 'none', scrollTrigger: st });
    gsap.fromTo(rings, { scale: 0.8 }, { scale: 1.2, ease: 'none', scrollTrigger: st });
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const layers = [[big, 26], [small, -38], [rings, 16], [$('#photo'), -12]].filter(([el]) => el)
      .map(([el, k]) => [gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }), k]);
    view.addEventListener('pointermove', (e) => {
      const r = view.getBoundingClientRect(), p = (e.clientX - r.left) / r.width - 0.5;
      layers.forEach(([to, k]) => to(p * 2 * k));
    });
    view.addEventListener('pointerleave', () => layers.forEach(([to]) => to(0)));
  }
  view.addEventListener('click', (e) => {
    const r = view.getBoundingClientRect(), ping = document.createElement('span');
    ping.className = 'led__ping';
    ping.setAttribute('aria-hidden', 'true');
    ping.style.left = `${e.clientX - r.left}px`; ping.style.top = `${e.clientY - r.top}px`;
    view.append(ping);
    gsap.fromTo(ping, { scale: 0.05, opacity: 1 }, { scale: 1.5, opacity: 0, duration: 1.4, ease: 'power2.out', onComplete: () => ping.remove() });
  });
}
