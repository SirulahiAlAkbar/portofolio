/*
 * Renders the CV content in the chosen language, then wires the motion.
 * - GSAP drives the hero intro, heading reveals, parallax,
 *   the velocity skew on the project row and the scroll progress
 * - Lenis smooths scrolling on the GSAP ticker, so there is one animation clock
 * - language (EN / ID / DE) and theme (light / dark) switch in place, without a reload
 * - a script error shows a banner that leads to the circuit game on 404.html
 * If GSAP fails to load, the page still renders and reveals with CSS alone.
 */
import Lenis from 'lenis';
import { galaxyCanvas } from './galaxy.js';
import { LANGS, localized, pickLang, translator, ledNames } from './i18n.js';
import { createSolarScene } from './solar.js';
import { initPlayer } from './player.js';
import { initLab } from './lab.js';
import { initFx } from './fx.js';
import { createGlobe } from './globe.js';
import { createWater } from './water.js';
import { initLabRoom } from './labroom.js';
import { places } from './data.js';

const { gsap, ScrollTrigger, SplitText } = window;
const G = !!(gsap && ScrollTrigger && SplitText);
if (G) gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// One sunlit wash for every card: spruce on the shadow side, brass where the light lands.
const TINTS = ['linear-gradient(155deg, color-mix(in oklab, var(--accent) 18%, var(--paper-2)), var(--paper-2) 55%, color-mix(in oklab, var(--brass) 22%, var(--paper-2)))'];

let lang = pickLang();
let t = translator(lang);
let D = localized(lang);
const fullName = `${D.profile.firstName} ${D.profile.lastName}`;
let scene = null;
let globe = null;
let labRoom = null;
let fx = null;

/* ---------- errors lead to the game ---------- */
function showError() {
  const b = $('#banner');
  if (!b || !b.hidden) return;
  b.innerHTML = `<span>${esc(t('error.text'))}</span><a href="404.html?e=1">${esc(t('error.link'))}</a>`;
  b.hidden = false;
}
addEventListener('error', (e) => { if (!e.filename || e.filename.startsWith(location.origin)) showError(); });
addEventListener('unhandledrejection', showError);

let refreshWork = null; // set by initWork, re-run when the language changes

/* ---------- render: structure once ---------- */
function renderOnce() {
  const cv = $('#cvBtn');
  if (D.profile.cv) cv.href = D.profile.cv; else cv.remove();
  const photo = $('#photo');
  if (D.profile.photo) photo.src = D.profile.photo; else photo.closest('figure').remove();

  $('#cards').innerHTML = D.projects.map((p, i) => `
    <article class="card slide" role="group" aria-roledescription="slide" aria-label="${i + 1} / ${D.projects.length}">
      ${p.video
        ? `<div class="card__art card__art--video" style="background:${TINTS[i % TINTS.length]}">
            <video class="card__video" src="${esc(p.video)}" poster="${esc(p.poster || '')}" preload="none" playsinline width="1024" height="576"></video>
            <button class="card__play" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><span></span></button>
          </div>`
        : `<div class="card__art" style="background:${TINTS[i % TINTS.length]}" data-art="${esc(p.images?.[0] || '')}" role="img"></div>`}
      <div class="card__body">
        <p class="card__num">${String(i + 1).padStart(2, '0')}</p>
        <h3></h3>
        <p class="card__sum"></p>
        <ul class="tags"></ul>
        ${p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">View project</a>` : ''}
      </div>
    </article>`).join('');

  if (!D.experience.length) { $('#experience').remove(); $$('a[href="#experience"]').forEach((a) => a.remove()); }

  $('#langMenu').innerHTML = LANGS.map((l) => `<button role="menuitemradio" data-lang="${l.code}" lang="${l.code}"><small>${l.short}</small>${esc(l.name)}</button>`).join('');
  $('#footCopy').textContent = `© ${new Date().getFullYear()} ${fullName}`;
}

/* Rolling label: each letter carries a brass copy of itself one line below (text-shadow);
   on hover the letters slide up one after another. Screen readers get the plain word. */
function roll(el, text = el.textContent) {
  if (!text.trim()) return;
  const step = text.length > 14 ? 9 : 24;
  el.classList.add('roll');
  el.innerHTML = `<span class="roll__line" aria-hidden="true">${[...text].map((ch, i) => `<span class="roll__c" style="--i:${i * step}ms">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('')}</span><span class="sr-only">${esc(text)}</span>`;
}

/* ---------- render: everything that changes with the language ---------- */
let skillsShown = false;
function renderText() {
  document.documentElement.lang = lang;
  document.title = t('meta.title');
  const values = { ...D.profile, fullName };
  $$('[data-field]').forEach((el) => { const v = values[el.dataset.field]; if (v) el.textContent = v; });
  $$('[data-split]').forEach((el) => { if (el._split) { el._split.revert(); el._split = null; } });
  $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$('.nav__links a, .nav__mail-text').forEach((el) => roll(el));
  $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  $('#heroTitle').setAttribute('aria-label', fullName);
  $('#photo').alt = D.profile.photoAlt || fullName;

  // about
  $('#aboutLead').textContent = D.about.lead;
  $('#aboutBody').innerHTML = [...D.about.body, D.about.goal].filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
  $('#eduList').innerHTML = D.about.education.map((e) => `<li><b>${esc(e.place)}</b><span>${esc(e.title)}<br>${esc(e.period)}</span></li>`).join('');
  $('#interestList').innerHTML = D.about.interests.map((x) => `<li>${esc(x)}</li>`).join('');
  $('#hobbyList').innerHTML = (D.about.hobbies || []).map((x) => `<li>${esc(x)}</li>`).join('');
  $('#hobbyBlock').hidden = !D.about.hobbies?.length;

  // projects: text only, the drawings stay
  $$('.card').forEach((card, i) => {
    const p = D.projects[i];
    $('h3', card).textContent = p.title;
    $('.card__sum', card).textContent = p.summary;
    $('.tags', card).innerHTML = p.tech.map((x) => `<li>${esc(x)}</li>`).join('');
    const video = $('.card__video', card);
    if (video) {
      video.setAttribute('aria-label', `${t('projects.video')} ${p.title}`);
      $('.card__play span', card).textContent = t('projects.watch');
    } else $('.card__art', card).setAttribute('aria-label', `${t('projects.drawing')} ${p.title}`);
  });

  refreshWork?.();

  // experience
  if (D.experience.length) {
    $('#expList').innerHTML = D.experience.map((e) => `
      <article class="exp__item">
        <p class="exp__year">${esc(e.year || '')}</p>
        <div><h3 class="exp__role">${esc(e.role)}</h3><p class="exp__org">${esc(e.org)}</p>${e.desc ? `<p class="exp__desc">${esc(e.desc)}</p>` : ''}</div>
      </article>`).join('');
  }

  // skills
  const hide = G && !reduce && !skillsShown ? ' style="opacity:0"' : '';
  const soft = D.softSkills.map((x, i) => (lang === 'de' ? x : i ? x.toLowerCase() : x[0] + x.slice(1).toLowerCase())).join(', ');
  const skillCard = (name, items, cls = '') => `<div class="skl__card${cls}"${hide}><h3 class="skl__name">${esc(name)}</h3><p class="skl__items">${esc(items)}</p></div>`;
  $('#skillRows').innerHTML = D.skills.map((g) => skillCard(g.name, g.items.join(', '))).join('')
    + (soft ? skillCard(t('skills.soft'), `${soft}.`, ' skl__card--soft') : '');

  // contact
  const mail = $('#mailLink');
  const c = D.contact;
  const navMail = $('#navMail');
  if (c.email) navMail.href = `mailto:${c.email}`; else navMail.remove();
  if (c.email) { mail.href = `mailto:${c.email}`; mail.innerHTML = esc(c.email).replace('@', '@<wbr>'); } else mail.remove();
  const links = [
    c.linkedin && ['LinkedIn', c.linkedin, true],
    c.github && ['GitHub', c.github, true],
    c.instagram && ['Instagram', c.instagram, true],
    c.phone && [c.phone.replace(/^(\+62)(\d{3})(\d{4})(\d+)$/, '$1 $2 $3 $4'), `tel:${c.phone}`],
    D.profile.cv && [t('hero.cv'), D.profile.cv, false, true],
  ].filter(Boolean);
  $('#contactLinks').innerHTML = links.map(([x, h, ext, dl]) => `<li><a href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}${dl ? ' download' : ''}>${esc(x)}</a></li>`).join('');


  $('#langNow').textContent = LANGS.find((l) => l.code === lang).short;
  $$('#langMenu button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.lang === lang)));
  themeLabel();
  initLab(t, ledNames[lang]);
  labRoom?.relabel(t);
  scene?.refresh();
  globe?.refresh();
  if (!G || reduce) $$('.split-wait').forEach((el) => el.classList.remove('split-wait'));
}

/* ---------- project drawings plot themselves on reveal ---------- */
async function plot(art) {
  const src = art.dataset.art;
  if (!src) return;
  try {
    const box = document.createElement('div');
    box.innerHTML = await (await fetch(src)).text();
    const svg = box.querySelector('svg');
    if (!svg) return;
    svg.removeAttribute('width'); svg.removeAttribute('height');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');
    art.append(svg);
    if (reduce) return;
    const strokes = [...svg.querySelectorAll('g > *')];
    strokes.forEach((el) => { el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1'; el.style.strokeDashoffset = '1'; });
    art._draw = () => strokes.forEach((el, i) => {
      el.style.transition = `stroke-dashoffset 1600ms cubic-bezier(.65,0,.35,1) ${200 + i * 160}ms`;
      el.style.strokeDashoffset = '0';
    });
    if (art._pending) art._draw();
  } catch { /* the tinted panel stays as it is */ }
}

/* ---------- project videos: poster first, play on request with native controls, pause when scrolled away ---------- */
function initVideos() {
  $$('.card__art--video').forEach((box) => {
    const video = $('video', box), btn = $('.card__play', box);
    btn.addEventListener('click', () => {
      video.controls = true;
      btn.hidden = true;
      video.play().catch(() => {});
      video.focus();
    });
    // while the film plays, the billboard copy steps aside so the whole panel is the video
    const slide = box.closest('.slide');
    video.addEventListener('play', () => slide?.classList.add('is-playing'));
    video.addEventListener('pause', () => slide?.classList.remove('is-playing'));
    video.addEventListener('ended', () => slide?.classList.remove('is-playing'));
    new IntersectionObserver(([en]) => { if (!en.isIntersecting && !video.paused) video.pause(); }, { threshold: 0.2 }).observe(box);
  });
}

function initReveal() {
  const els = $$('[data-reveal]');
  $$('[data-art]').forEach(plot);
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('is-in');
    const art = $('[data-art]', en.target);
    if (art) { if (art._draw) art._draw(); else art._pending = true; }
    io.unobserve(en.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  els.forEach((e) => io.observe(e));
}

/* ---------- GSAP motion ---------- */
function heroIntro() {
  const rise = () => $$('[data-rise]').forEach((e, i) => { e.style.setProperty('--d', `${i * 110}ms`); e.classList.add('is-in'); });
  if (!G || reduce) { scene?.intro?.(); rise(); return; }
  const split = SplitText.create('#heroTitle', { type: 'chars,words', mask: 'words', aria: 'none' });
  // a moving letter is not painted by its parent's text gradient, so each one carries its own slice of it
  const em = $('#heroTitle em'), box = em.getBoundingClientRect(), paint = getComputedStyle(em).backgroundImage;
  split.chars.filter((c) => em.contains(c)).map((c) => [c, c.getBoundingClientRect().left - box.left]).forEach(([c, x]) => {
    Object.assign(c.style, { backgroundImage: paint, backgroundSize: `${box.width}px 100%`, backgroundPosition: `${-x}px 0`, backgroundRepeat: 'no-repeat', webkitBackgroundClip: 'text', backgroundClip: 'text', paddingRight: '0.08em', marginRight: '-0.08em' });
  });
  // the capsule opens out from its middle, then the labels rise letter by letter
  gsap.timeline({ delay: 0.25 })
    .fromTo('.nav__bar', { clipPath: 'inset(0% 46% 0% 46% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath' })
    .from('.nav__logo', { scale: 0.4, rotate: -90, duration: 1, ease: 'expo.out', clearProps: 'transform' }, 0.35)
    .from('.nav__links .roll__c, .nav__mail .roll__c', { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.012, clearProps: 'transform' }, 0.6)
    .from('.nav__end > *', { autoAlpha: 0, y: 8, duration: 0.6, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }, 0.8);
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.addLabel('page', 0.5)
    .from('.hero__copy .hero__kicker', { y: 24, autoAlpha: 0, duration: 1, ease: 'expo.out' }, 'page-=0.1')
    .from(split.chars, { yPercent: 115, rotate: 7, duration: 1.3, stagger: 0.035, onComplete: () => split.revert() }, 'page')
    .add(rise, 'page+=0.5');
  const space = scene?.intro?.();
  if (space) tl.add(space, 'page-=0.45');
}

function headingReveals() {
  $$('[data-split]').forEach((el) => {
    if (!G || reduce) return;
    const chars = el.dataset.split === 'chars';
    ScrollTrigger.create({
      trigger: el, start: 'top 92%', once: true,
      onEnter: () => {
        const s = SplitText.create(el, chars ? { type: 'chars,words', mask: 'words' } : { type: 'lines', mask: 'lines' });
        el._split = s;
        el.classList.remove('split-wait');
        gsap.from(chars ? s.chars : s.lines, {
          yPercent: chars ? 110 : 105, rotate: chars ? 6 : 0, duration: chars ? 1.2 : 1.1, ease: 'expo.out', stagger: chars ? 0.04 : 0.09,
          onComplete: () => { if (el._split === s) { s.revert(); el._split = null; } },
        });
      },
    });
  });
}

function scrollMotion() {
  if (!G || reduce) return;
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  // the solar system tips flat and the camera dives in as the hero scrolls away
  ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.6, onUpdate: (self) => scene?.setScroll?.(self.progress) });
  // hero copy drifts up and fades as the system takes over
  gsap.to('.hero__copy', { yPercent: -14, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  // photo moves inside its frame
  // skills: the cards rise in reading order
  ScrollTrigger.create({
    trigger: '#skillRows', start: 'top 80%', once: true,
    onEnter: () => {
      skillsShown = true;
      gsap.fromTo('#skillRows > div', { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'expo.out', clearProps: 'transform' });
    },
  });
  // the address in Contact is typed out by the scroll once, letter after letter
  ScrollTrigger.create({
    trigger: '#mailLink', start: 'top 88%', once: true,
    onEnter: () => {
      const s = SplitText.create('#mailLink', { type: 'chars', aria: 'none' });
      gsap.from(s.chars, { opacity: 0, y: 26, rotate: 8, duration: 0.8, stagger: 0.022, ease: 'back.out(1.8)', onComplete: () => s.revert() });
    },
  });
  // lab tools and the experience card tip up into place
  gsap.utils.toArray('#expList').forEach((el) => {
    gsap.from(el, { rotationX: 14, y: 70, transformPerspective: 1100, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 60%', scrub: true } });
  });
}

/* ---------- About on the light screen ---------- */
// The panel lights up once when it scrolls into view: the picture opens from the middle, its light reaches the page,
// then the text comes up. Reduced motion: the screen is simply on.
function initLed() {
  const led = $('#led');
  if (!led || !G || reduce) return;
  const view = $('.led__view', led);
  const parts = [$('.about__photo', led), $('#aboutLead'), $('#aboutBody'), ...$$('.led__cols > div', led)].filter(Boolean);
  gsap.set(view, { clipPath: 'inset(0% 50% 0% 50%)' });
  gsap.set(led, { '--glow': 0 });
  gsap.set(parts, { autoAlpha: 0, y: 18 });
  ScrollTrigger.create({
    trigger: led, start: 'top 65%', once: true,
    onEnter: () => gsap.timeline()
      .to(view, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' })
      .to(led, { '--glow': 0.42, duration: 0.9, ease: 'power2.out' }, 0.5)
      .to(parts, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'expo.out', clearProps: 'transform' }, 0.7),
  });
}

/* ---------- background tones ---------- */
function initBackground() {
  const bg = $('#bg');
  const fields = $$('i', bg);
  const secs = $$('[data-tone]');
  let tone = '';
  const pick = () => {
    let cur = secs[0];
    for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * 0.5) cur = s;
    if (cur && cur.dataset.tone !== tone) { tone = cur.dataset.tone; bg.dataset.tone = tone; }
  };
  addEventListener('scroll', pick, { passive: true });
  pick();
  if (reduce || !G) return;
  // each field wanders on its own slow loop; scrolling nudges them apart
  let last = 0;
  gsap.ticker.add((time) => {
    if (time - last < 1 / 30) return;
    last = time;
    const s = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    fields.forEach((f, i) => {
      const k = time * (0.05 + i * 0.017);
      const x = Math.sin(k + i * 2.1) * 8 + (i - 1) * s * 6;
      const y = Math.cos(k * 1.3 + i) * 6 - s * 10 * (i % 2 ? 1 : -1);
      f.style.transform = `translate3d(${x.toFixed(2)}vmax, ${y.toFixed(2)}vmax, 0) scale(${(1 + Math.sin(k * 0.8 + i) * 0.08).toFixed(3)})`;
    });
  });
}

/* ---------- projects: cards on the inside of a slowly turning ring, reflected on a dark floor ----------
   The ring turns on its own (pausable, off for reduced motion, still while hovered, focused, dragged or a film plays).
   Drag, arrows, arrow keys or a click on a side card bring a project to the front. */
function initWork() {
  const ring = $('#ring'), stage = $('#ringStage'), slides = $$('.slide', stage), n = slides.length;
  const spinBtn = $('#ringSpin');
  $('#workTotal').textContent = String(n).padStart(2, '0');
  let offset = 0, R = 900, AX = 700, STEP = 22, cur = -1, hover = false, drag = false, userPaused = reduce, visible = false, tween = null;
  const draw = (slide) => { const art = $('[data-art]', slide); if (art) { if (art._draw) art._draw(); else art._pending = true; } };
  const wrap = (d) => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  const water = reduce ? null : createWater(stage);
  const measure = () => {
    const w = stage.clientWidth;
    R = Math.max(460, w * 0.6); AX = R * 0.93; STEP = w < 640 ? 32 : 21;
    stage.style.perspective = `${Math.round(R * 1.08)}px`;
    const s0 = slides[0];
    water?.size(s0.offsetTop + s0.offsetHeight / 2 - 2);
  };
  const info = () => {
    const s = slides[cur];
    $('#workNow').textContent = String(cur + 1).padStart(2, '0');
    $('#ringTitle').textContent = $('h3', s).textContent;
    $('#ringSum').textContent = $('.card__sum', s).textContent;
    $('#ringTags').innerHTML = $('.tags', s).innerHTML;
  };
  refreshWork = () => { if (cur >= 0) info(); spinLabel(); };
  const spinLabel = () => { if (!spinBtn.isConnected) return; $('#ringSpinLabel').textContent = t(userPaused ? 'projects.play' : 'projects.pause'); spinBtn.setAttribute('aria-pressed', String(userPaused)); };
  const layout = () => {
    slides.forEach((s, i) => {
      const d = wrap(i - offset), a = d * STEP, fade = Math.min(1, Math.max(0, (n / 2 - Math.abs(d)) / 0.6));
      s.style.transform = `translate(-50%, -50%) translateZ(${AX.toFixed(1)}px) rotateY(${(-a).toFixed(2)}deg) translateZ(${(-R).toFixed(1)}px)`;
      s.style.opacity = fade.toFixed(3);
      s.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
    });
    const c = ((Math.round(offset) % n) + n) % n;
    if (c !== cur) {
      cur = c;
      slides.forEach((s, k) => {
        const on = k === cur;
        s.classList.toggle('is-active', on);
        const play = $('.card__play', s); if (play) play.inert = !on;
        if (!on) { const v = $('video', s); if (v && !v.paused) v.pause(); }
      });
      info();
      if (visible) water?.drop(0.5, 0.12, 2.4);
    }
  };
  const goTo = (target) => {
    const to = offset + wrap(target - offset);
    if (tween) tween.kill();
    if (G && !reduce) tween = gsap.to(proxy, { v: to, duration: 0.9, ease: 'power3.out', onUpdate: () => { offset = proxy.v; layout(); } });
    else { offset = to; layout(); }
    proxy.v = offset;
  };
  const proxy = { v: 0 };
  $('#projPrev').addEventListener('click', () => goTo(Math.round(offset) - 1));
  $('#projNext').addEventListener('click', () => goTo(Math.round(offset) + 1));
  slides.forEach((s, i) => s.addEventListener('click', (e) => { if (Math.abs(moved) > 6) return; if (e.target.closest('video, .card__play')) return; if (i !== cur) goTo(offset + wrap(i - offset)); else openView(cur); }));
  const keys = (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(Math.round(offset) - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); goTo(Math.round(offset) + 1); } };
  ring.addEventListener('keydown', keys);
  spinBtn.addEventListener('click', () => { userPaused = !userPaused; spinLabel(); });
  if (reduce) spinBtn.remove();
  stage.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hover = true; });
  stage.addEventListener('pointerleave', () => { hover = false; });

  // drag: sideways moves turn the ring, vertical swipes stay with the page
  let x0 = 0, y0 = 0, start = 0, moved = 0, decided = false, lastX = 0, lastT = 0, vel = 0;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('button, video[controls]')) return;
    drag = true; decided = false; moved = 0; x0 = lastX = e.clientX; y0 = e.clientY; start = offset; lastT = performance.now(); vel = 0;
    if (tween) tween.kill();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const mx = e.clientX - x0, my = e.clientY - y0;
    if (!decided) {
      if (Math.abs(mx) < 6 && Math.abs(my) < 6) return;
      decided = true;
      if (Math.abs(my) > Math.abs(mx)) { drag = false; return; }
      stage.setPointerCapture(e.pointerId); stage.classList.add('is-dragging');
    }
    moved = mx;
    const now = performance.now(); vel = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
    offset = start - mx / (stage.clientWidth * 0.16); proxy.v = offset; layout();
  });
  const end = () => {
    if (!drag) return;
    drag = false; stage.classList.remove('is-dragging');
    if (decided) goTo(Math.round(offset - vel * 3));
    setTimeout(() => { moved = 0; }, 0);
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  // the slow turn: about one card every 9 seconds, only while the ring is on screen
  let last = performance.now();
  const tick = () => {
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const playing = slides.some((s) => s.classList.contains('is-playing'));
    const still = userPaused || hover || drag || playing || ring.contains(document.activeElement) || pv.open || (tween && tween.isActive());
    if (visible && !still) { offset += dt * 0.11; proxy.v = offset; layout(); }
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    // every drawing plots once the ring is on screen, the front one first
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) slides.forEach(draw); }, { threshold: 0.2 }).observe(stage);
  } else { visible = true; slides.forEach(draw); }
  /* project view: the front card grows into a panel (FLIP), the drawing replots itself, arrows walk the ring */
  const pv = $('#pv'), panel = $('.pv__panel', pv), media = $('#pvMedia');
  const pad = (k) => String(k).padStart(2, '0');
  let pvAt = 0, pvToken = 0;
  const fillView = async (i) => {
    pvAt = i;
    const p = D.projects[i], token = ++pvToken;
    $('#pvNow').textContent = pad(i + 1); $('#pvTotal').textContent = pad(n);
    $('#pvTitle').textContent = p.title;
    $('#pvSum').textContent = p.summary;
    $('#pvTags').innerHTML = p.tech.map((x) => `<li>${esc(x)}</li>`).join('');
    media.innerHTML = '';
    media.classList.toggle('is-video', !!p.video);
    if (p.video) {
      media.innerHTML = `<video src="${esc(p.video)}" poster="${esc(p.poster || '')}" controls playsinline preload="metadata" width="1024" height="576" aria-label="${esc(`${t('projects.video')} ${p.title}`)}"></video>`;
      return;
    }
    const src = p.images?.[0];
    if (!src) return;
    try {
      const box = document.createElement('div');
      box.innerHTML = await (await fetch(src)).text();
      const svg = box.querySelector('svg');
      if (!svg || token !== pvToken) return;
      svg.removeAttribute('width'); svg.removeAttribute('height');
      svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', `${t('projects.drawing')} ${p.title}`);
      media.append(svg);
      if (!G || reduce) return;
      const strokes = [...svg.querySelectorAll('g > *')];
      strokes.forEach((el) => el.setAttribute('pathLength', '1'));
      gsap.fromTo(strokes, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, stagger: 0.12, ease: 'power2.inOut', delay: 0.2 });
    } catch { /* the panel keeps its tint */ }
  };
  const openView = (i) => {
    if (pv.open) return;
    slides.forEach((s) => { const v = $('video', s); if (v && !v.paused) v.pause(); });
    fillView(i);
    const from = $('.card__art', slides[i]).getBoundingClientRect();
    pv.showModal();
    document.documentElement.classList.add('pv-open');
    lenis?.stop();
    if (!G || reduce) return;
    const to = panel.getBoundingClientRect();
    gsap.fromTo(panel, { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: '0 0', borderRadius: 40 },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 18, duration: 0.8, ease: 'expo.out', clearProps: 'transform,borderRadius' });
    gsap.fromTo($$('.pv__body > *', pv), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, delay: 0.28, ease: 'power3.out', clearProps: 'all' });
    gsap.fromTo(pv, { '--veil': 0 }, { '--veil': 1, duration: 0.5, ease: 'power2.out' });
  };
  const shut = () => {
    media.innerHTML = '';
    pv.close();
    document.documentElement.classList.remove('pv-open');
    lenis?.start();
  };
  const closeView = () => {
    if (!pv.open) return;
    if (!G || reduce) { shut(); return; }
    gsap.to(panel, { y: 40, autoAlpha: 0, scale: 0.97, duration: 0.32, ease: 'power2.in', onComplete: () => { gsap.set(panel, { clearProps: 'all' }); shut(); } });
    gsap.to(pv, { '--veil': 0, duration: 0.32 });
  };
  const walk = (dir) => {
    const i = (pvAt + dir + n) % n;
    goTo(offset + wrap(i - offset));
    if (G && !reduce) {
      const parts = [media, $('.pv__body', pv)];
      gsap.to(parts, { x: -dir * 30, autoAlpha: 0, duration: 0.22, ease: 'power2.in', onComplete: () => {
        fillView(i);
        gsap.fromTo(parts, { x: dir * 30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out', clearProps: 'all' });
      } });
    } else fillView(i);
  };
  $('#ringOpen').addEventListener('click', () => openView(cur));
  $('#pvClose').addEventListener('click', closeView);
  $('#pvPrev').addEventListener('click', () => walk(-1));
  $('#pvNext').addEventListener('click', () => walk(1));
  pv.addEventListener('cancel', (e) => { e.preventDefault(); closeView(); });
  pv.addEventListener('click', (e) => { if (e.target === pv) closeView(); });
  pv.addEventListener('keydown', (e) => {
    if (e.target.closest('video')) return;
    if (e.key === 'ArrowLeft') walk(-1);
    if (e.key === 'ArrowRight') walk(1);
  });

  measure(); layout(); spinLabel();
  addEventListener('resize', () => { measure(); layout(); });
  if (!reduce) requestAnimationFrame(tick);
}

/* ---------- footer globe ---------- */
function initGlobe() {
  const root = $('#globe');
  if (!root) return;
  // label offsets [x, y] on wide screens, then [x, y] on phones; Switzerland and Germany sit close, so their names point apart
  const offsets = { home: [-130, -36, -18, -44], ugm: [46, -38, 30, -40], ch: [-110, 34, -18, 40], de: [44, -44, 26, -42], fi: [48, -26, 26, -30], jp: [46, -34, 26, -34] };
  const pinned = places.map((p) => {
    const o = offsets[p.id] || [40, -30, 30, -30];
    const q = { ...p, lx: o[0], ly: o[1], mlx: o[2], mly: o[3] };
    if (p.nameKey) Object.defineProperty(q, 'name', { get: () => t(p.nameKey) });
    return q;
  });
  const period = (p) => D.about.education[p.edu]?.period || '';
  const describe = (p) => {
    if (p.kinds.includes('dream')) return { chip: t('globe.dream'), sub: t('globe.dreamLine') };
    if (p.kinds.includes('home')) return { chip: t('globe.home'), sub: `${t('globe.homeLine')} · ${p.place}, ${period(p)}` };
    return { chip: period(p), sub: p.place };
  };
  $$('.globe__filter button').forEach((b) => { const f = b.dataset.f; $('small', b).textContent = String(places.filter((p) => f === 'all' || p.kinds.includes(f)).length); });
  const toggle = $('#globeToggle');
  // without WebGL the same places become a plain list
  const flatList = () => {
    const ul = document.createElement('ul');
    ul.className = 'globe__list';
    ul.innerHTML = pinned.map((p) => { const d = describe(p); return `<li><b>${esc(p.name)}</b><span>${esc(d.sub)}</span><span>${esc(d.chip)}</span></li>`; }).join('');
    $('.globe__list', root)?.remove();
    root.append(ul);
  };
  const fallback = () => { root.classList.add('is-flat'); toggle?.remove(); const lead = $('.globe__lead', root); lead.dataset.i18n = 'globe.leadFlat'; lead.textContent = t('globe.leadFlat'); flatList(); globe = { refresh: flatList }; };
  try {
    globe = createGlobe({ root, canvas: $('#globeCanvas'), pinsEl: $('#globePins'), card: $('#globeCard'), places: pinned, text: (k) => t(k), describe, onError: fallback });
  } catch (err) { console.warn('Globe unavailable:', err); globe = null; }
  if (!globe) { fallback(); return; }
  if (root.classList.contains('is-flat')) return;
  $$('.globe__filter button').forEach((b) => b.addEventListener('click', () => {
    $$('.globe__filter button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    globe.setFilter(b.dataset.f);
  }));
  if (reduce) toggle?.remove();
  toggle?.addEventListener('click', () => {
    const p = !globe.paused;
    globe.setPaused(p);
    toggle.setAttribute('aria-pressed', String(p));
    toggle.dataset.i18n = p ? 'foot.play' : 'foot.pause';
    toggle.textContent = t(toggle.dataset.i18n);
  });
}

/* ---------- scroll, nav, menu ---------- */
let lenis = null;
function initScroll() {
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: false });
    if (G) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (id !== '#top' && !target) return;
    e.preventDefault();
    closeMenu();
    if (lenis) lenis.scrollTo(target, { offset: -20, duration: 1.4 });
    else (target === 0 ? scrollTo(0, 0) : target.scrollIntoView());
  }));

  const nav = $('#nav');
  const links = $$('.nav__links a');
  // the spruce slab follows the current tab; widths change with the language, so it re-measures on resize too
  const ind = $('.nav__ind');
  const moveInd = () => {
    const a = links.find((l) => l.hasAttribute('aria-current'));
    if (!ind) return;
    if (!a || !a.offsetWidth) { ind.style.opacity = '0'; return; }
    ind.style.opacity = '1'; ind.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2 - 2}px)`;
  };
  if (ind && 'ResizeObserver' in window) new ResizeObserver(moveInd).observe($('.nav__links'));
  const secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    const busy = $('#player').classList.contains('is-open') || !$('#langMenu').hidden;
    nav.classList.toggle('is-hidden', y > lastY && y > innerHeight * 0.6 && !busy);
    lastY = y;
    let cur = null;
    for (const s of secs) if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s;
    links.forEach((a) => (cur && a.getAttribute('href') === `#${cur.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    moveInd();
  }, { passive: true });
}

const sheet = () => $('#sheet');
function closeMenu() {
  const s = sheet();
  if (!s || s.hidden) return;
  s.hidden = true;
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  $('#menuBtn').textContent = t('nav.menu');
}
function initMenu() {
  const btn = $('#menuBtn');
  btn.addEventListener('click', () => {
    const open = sheet().hidden;
    sheet().hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? t('nav.close') : t('nav.menu');
    if (open) {
      if (G && !reduce) gsap.from($$('#sheet a'), { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
      $('a', sheet()).focus({ preventScroll: true });
    }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet().hidden) { closeMenu(); btn.focus(); } });
  matchMedia('(min-width: 1024px)').addEventListener('change', closeMenu);
}

/* ---------- language ---------- */
function initLang() {
  const btn = $('#langBtn'), menu = $('#langMenu');
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) $('[aria-checked="true"]', menu)?.focus();
  });
  document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.lang')) close(); });
  menu.addEventListener('keydown', (e) => {
    const items = $$('button', menu);
    const i = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { items[(i + 1) % items.length].focus(); e.preventDefault(); }
    if (e.key === 'ArrowUp') { items[(i - 1 + items.length) % items.length].focus(); e.preventDefault(); }
    if (e.key === 'Escape') { close(); btn.focus(); }
  });
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (!b) return;
    close();
    if (b.dataset.lang === lang) return;
    const apply = () => {
      lang = b.dataset.lang;
      localStorage.setItem('lang', lang);
      t = translator(lang);
      D = localized(lang);
      renderText();
      if (G) ScrollTrigger.refresh();
    };
    if (!G || reduce) { apply(); return; }
    // words leave, the new language settles in
    const parts = ['main', '.foot', '.nav__links', '#menuBtn', '.nav__sound-label'];
    gsap.to(parts, { autoAlpha: 0, y: -6, duration: 0.22, ease: 'power2.in', onComplete: () => {
      apply();
      gsap.fromTo(parts, { y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', clearProps: 'transform' });
    } });
  });
}

/* ---------- theme ---------- */
const isDark = () => document.documentElement.dataset.theme === 'dark';
function themeLabel() {
  $('#themeBtn').setAttribute('aria-label', isDark() ? t('theme.toLight') : t('theme.toDark'));
  $('meta[name="theme-color"]').content = isDark() ? '#0c1014' : '#f1f0eb';
}
function initTheme() {
  const btn = $('#themeBtn');
  btn.addEventListener('click', (e) => {
    const next = isDark() ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      localStorage.setItem('theme', next);
      scene?.setTheme(next === 'dark');
      globe?.setTheme(next === 'dark');
      themeLabel();
    };
    if (!document.startViewTransition || reduce) { apply(); return; }
    const r = btn.getBoundingClientRect();
    const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 800, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
  });
}

/* ---------- boot ---------- */
renderOnce();
renderText();
/* ---------- contact sky: stars, the Milky Way and a spiral galaxy above the limb; city lights on the night side ---------- */
// Geometry mirrors the CSS radial-gradient on .contact: centre (50%, 150%), radii 130% x 100%, limb at 74.6%.
// The footer is the same planet surface: both canvases lay the same strips, the footer one offset by the contact height.
function initSky() {
  const cv = $('#contactSky'), sc = $('#contactSurf'), fc = $('#footLights');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  // value noise: continents and city density on the surface
  const seed = Math.random() * 1000;
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vnoise(x, y) * 0.6 + vnoise(x * 2.1, y * 2.1) * 0.28 + vnoise(x * 4.3, y * 4.3) * 0.12;

  const galaxyImg = galaxyCanvas(384, { tilt: -0.5, squash: 0.42, seed: 31 });
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // one bright star with a halo and four fine rays, painted large and drawn small so it stays sharp
  const flare = document.createElement('canvas'); flare.width = flare.height = 256;
  {
    const f = flare.getContext('2d'); f.translate(128, 128);
    const halo = f.createRadialGradient(0, 0, 0, 0, 0, 60);
    halo.addColorStop(0, 'rgba(236, 246, 255, 1)'); halo.addColorStop(0.14, 'rgba(236, 246, 255, 0.95)'); halo.addColorStop(0.24, 'rgba(200, 228, 240, 0.3)'); halo.addColorStop(1, 'rgba(200, 228, 240, 0)');
    f.fillStyle = halo; f.fillRect(-128, -128, 256, 256);
    f.fillStyle = 'rgba(240, 248, 255, 0.9)';
    for (let i = 0; i < 4; i++) { f.rotate(Math.PI / 2); f.beginPath(); f.moveTo(0, -4); f.quadraticCurveTo(26, -1, 124, 0); f.quadraticCurveTo(26, 1, 0, 4); f.fill(); }
  }
  let W = 0, H = 0, FH = 0, dpr = 1, stars = [], layer = null, E = null;
  const limbY = (x) => { if (!E) return Infinity; const k = (x - E.cx) / E.rx; return Math.abs(k) >= 1 ? Infinity : E.cy - E.ry * Math.sqrt(1 - k * k); };

  function paintGalaxy(g) {
    // Milky Way: a faint diagonal band of dust and tiny stars
    const ang = -0.32, bx = W * 0.5, by = H * 0.28, len = Math.hypot(W, H);
    g.save(); g.translate(bx, by); g.rotate(ang);
    const band = g.createLinearGradient(0, -H * 0.18, 0, H * 0.18);
    band.addColorStop(0, 'rgba(160, 205, 195, 0)'); band.addColorStop(0.5, 'rgba(170, 210, 200, 0.07)'); band.addColorStop(1, 'rgba(160, 205, 195, 0)');
    g.fillStyle = band; g.fillRect(-len / 2, -H * 0.18, len, H * 0.36);
    for (let i = 0; i < W * 1.4; i++) {
      g.fillStyle = `rgba(225, 238, 232, ${rnd(0.08, 0.5)})`;
      g.fillRect(rnd(-len / 2, len / 2), gauss() * H * 0.1, rnd(0.4, 1), rnd(0.4, 1));
    }
    g.restore();
    // spiral galaxy in the empty upper right, the same painted one as in the hero
    const narrow = W < 700, gs = Math.min(W, H) * (narrow ? 0.5 : 0.55);
    g.save(); g.globalCompositeOperation = 'lighter';
    g.drawImage(galaxyImg, W * (narrow ? 0.78 : 0.8) - gs / 2, H * (narrow ? 0.12 : 0.24) - gs / 2, gs, gs);
    g.restore();
  }

  // The night side is painted once into two flat strips, x across and height-below-the-limb down,
  // then bent onto the curve every frame (see surface()), shifted sideways so the planet turns.
  const SPIN = 5, DRIFT = 3;                                     // px/s for the ground, extra px/s for the clouds
  let ground = null, sky2 = null, DY = 0, spin = 0;
  // noise that repeats every `p` units across, so the strip wraps without a seam
  const wrap = (f, u, v, p, o) => { const k = u / p; return f(u + o, v) * (1 - k) + f(u - p + o, v) * k; };  // u in [0, p)
  function paintGround() {
    const c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(DY * dpr);
    const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'lighter';
    const tries = Math.round(W * DY / 14), cap = Math.round(W * DY / 120);
    let n = 0;
    for (let i = 0; i < tries && n < cap; i++) {
      const x = rnd(0, W), dy = rnd(2, DY), depth = Math.sqrt(dy);  // compressed near the rim, spread out closer to us
      const u = x / W * 5, v = depth * 0.22;
      const land = wrap(fbm, u, v, 5, seed);
      if (land < 0.5) continue;                                  // ocean stays dark
      const city = wrap(fbm, u * 3.2, v * 3.2, 16, 40);
      const p = Math.pow(Math.max(0, city - 0.42) / 0.58, 2.2) * 1.6 + (land > 0.53 && land < 0.545 ? 0.25 : 0); // coastlines get a thin string
      if (Math.random() > p) continue;
      n++;
      const near = Math.min(1, depth / 22), r = 0.35 + near * 0.9 + (city > 0.75 ? 0.5 : 0), a = Math.min(1, 0.35 + city * 0.8);
      const big = city > 0.8 && Math.random() < 0.25;
      for (const ox of [0, -W, W]) {                             // lights near an edge also land on the other side
        const lx = x + ox;
        if (lx < -30 || lx > W + 30) continue;
        if (big) { const gl = g.createRadialGradient(lx, dy, 0, lx, dy, r * 9); gl.addColorStop(0, 'rgba(255, 190, 110, 0.22)'); gl.addColorStop(1, 'rgba(255, 190, 110, 0)'); g.fillStyle = gl; g.fillRect(lx - r * 9, dy - r * 9, r * 18, r * 18); }
        g.fillStyle = `rgba(255, 176, 96, ${a * 0.22})`; g.beginPath(); g.arc(lx, dy, r * 2.6, 0, 6.283); g.fill();
        g.fillStyle = `rgba(255, 226, 168, ${a})`; g.fillRect(lx - r / 2, dy - r / 2, r, r);
      }
    }
    return c;
  }
  // Night clouds: thin grey streaks lit only by moonlight, over the lights so they dim what lies beneath.
  // Painted at quarter resolution and scaled up, which keeps them soft.
  function paintClouds() {
    const s = 4, cw = Math.ceil(W / s), ch = Math.max(1, Math.ceil(DY / s));
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), img = g.createImageData(cw, ch), px = img.data;
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const dy = j * s, u = i * s / W * 2.2, v = Math.sqrt(dy) * 0.2;
      const n = wrap(fbm, u, v * 1.8, 2.2, seed * 0.37) * 0.75 + wrap(fbm, u * 3.1, v * 4, 6.82, 7) * 0.25;
      const a = smooth(0.5, 0.74, n) * 0.55 * smooth(0, 10, dy);
      if (a <= 0) continue;
      const k = (j * cw + i) * 4;
      px[k] = 92; px[k + 1] = 110; px[k + 2] = 116; px[k + 3] = a * 255;
    }
    g.putImageData(img, 0, 0);
    // scaled up once here, so the thin columns cut from it later stay smooth
    const big = document.createElement('canvas'); big.width = Math.ceil(W); big.height = Math.ceil(DY);
    const bg = big.getContext('2d'); bg.imageSmoothingQuality = 'high'; bg.drawImage(c, 0, 0, cw * s, ch * s);
    return big;
  }
  // lay a strip onto the curve: canvas g covers page rows top..top+h, the strip is shifted by `off` px
  function lay(g, strip, off, top, h, col) {
    const sx = strip.width / W, sy = strip.height / DY;
    for (let X = 0; X < W; X += col) {
      const ly = limbY(X + col / 2) - top;
      if (ly >= h) continue;
      const cut = Math.max(0, -ly);                              // rows above this canvas are skipped
      const rows = Math.min(DY - cut, h - ly - cut);
      if (rows <= 0) continue;
      let src = (X - off) % W; if (src < 0) src += W;
      const w1 = Math.min(col, W - src);
      g.drawImage(strip, src * sx, cut * sy, w1 * sx, rows * sy, X, ly + cut, w1, rows);
      if (w1 < col) g.drawImage(strip, 0, cut * sy, (col - w1) * sx, rows * sy, X + w1, ly + cut, col - w1, rows);
    }
  }
  // The curve is drawn on the GPU: a fragment shader looks up each pixel's height below the limb in the strips,
  // so the surface slides by fractions of a pixel every frame. One WebGL canvas sits in the contact section, one
  // in the footer. Where WebGL is missing the same canvases get a still 2D copy laid with lay().
  const FRAG = `precision highp float;
    uniform sampler2D g, c; uniform vec2 res; uniform vec4 E; uniform float dpr, W, DY, top, offG, offC, dim, ty;
    void main() {
      float x = gl_FragCoord.x / dpr, yl = (res.y - gl_FragCoord.y) / dpr, y = yl + top, k = (x - E.x) / E.z;
      if (abs(k) >= 1.0) discard;
      float dy = y - (E.y - E.w * sqrt(1.0 - k * k));
      if (dy < 0.0 || dy > DY) discard;
      vec4 a = texture2D(g, vec2(fract((x - offG) / W), dy / DY)), b = texture2D(c, vec2(fract((x - offC) / W), dy / DY));
      float keep = 1.0 - dim * smoothstep(0.0, 36.0, yl);          // footer: dimmer, eased in from the seam
      if (ty > 0.0) keep *= clamp(abs(yl - ty) / 34.0, 0.0, 1.0);   // and darker around the line of text
      gl_FragColor = vec4(a.rgb * a.a * (1.0 - b.a) + b.rgb * b.a, a.a * (1.0 - b.a) + b.a) * keep;
    }`;
  function surface(canvas) {
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    const tex = (unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t; };
    const tG = tex(0), tC = tex(1);
    gl.uniform1i(u('g'), 0); gl.uniform1i(u('c'), 1);
    const offG = u('offG'), offC = u('offC');
    return {
      // top: page row of the canvas's first line, h: its height, dim/ty: footer dimming (0 for none)
      upload(top, h, dim, ty) {
        canvas.width = Math.ceil(W * dpr); canvas.height = Math.ceil(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tG); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ground);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tC); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sky2);
        gl.uniform2f(u('res'), canvas.width, canvas.height); gl.uniform4f(u('E'), E.cx, E.cy, E.rx, E.ry);
        gl.uniform1f(u('dpr'), dpr); gl.uniform1f(u('W'), W); gl.uniform1f(u('DY'), DY);
        gl.uniform1f(u('top'), top); gl.uniform1f(u('dim'), dim); gl.uniform1f(u('ty'), ty);
      },
      render(off) {
        gl.uniform1f(offG, off); gl.uniform1f(offC, off * (1 + DRIFT / SPIN));
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    };
  }
  // fallback for a canvas without WebGL: lay the strips once, still, with the same footer dimming
  function still(canvas, top, h, dim, ty) {
    canvas.width = Math.ceil(W * dpr); canvas.height = Math.ceil(h * dpr);
    const g = canvas.getContext('2d');
    if (!g) return;                                              // already holds a WebGL context
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    lay(g, ground, 0, top, h, 3); lay(g, sky2, 0, top, h, 4);
    if (!dim) return;
    g.globalCompositeOperation = 'destination-out';
    const d = g.createLinearGradient(0, 0, 0, 36); d.addColorStop(0, 'rgba(0, 0, 0, 0)'); d.addColorStop(1, `rgba(0, 0, 0, ${dim})`);
    g.fillStyle = d; g.fillRect(0, 0, W, h);
    if (ty > 0) { const b = g.createLinearGradient(0, ty - 34, 0, ty + 34); b.addColorStop(0, 'rgba(0, 0, 0, 0)'); b.addColorStop(0.5, 'rgba(0, 0, 0, 1)'); b.addColorStop(1, 'rgba(0, 0, 0, 0)'); g.fillStyle = b; g.fillRect(0, ty - 34, W, 68); }
  }
  const surfs = [];
  function paintSurface() { for (const s of surfs) s.render(spin); }
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 1.25);
    W = cv.clientWidth; H = cv.clientHeight;
    const narrow = innerWidth < 1024;
    E = sc || fc ? { cx: W / 2, cy: H * (narrow ? 1.52 : 1.5), rx: W * (narrow ? 2.2 : 1.3) * 0.746, ry: H * 0.746 } : null;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height;
    const lg = layer.getContext('2d'); lg.setTransform(dpr, 0, 0, dpr, 0, 0);
    // everything in the sky is clipped to space above the limb
    lg.save(); lg.beginPath(); lg.moveTo(0, 0); lg.lineTo(W, 0);
    for (let x = W; x >= 0; x -= 8) lg.lineTo(x, Math.min(H, limbY(x)));
    lg.closePath(); lg.clip(); paintGalaxy(lg); lg.restore();
    stars = [];
    const n = Math.round(W * H / 2400);
    for (let i = 0; i < n * 3 && stars.length < n; i++) {
      const x = rnd(0, W), y = rnd(0, H);
      if (y < limbY(x) - 3) stars.push({ x, y, r: Math.random() < 0.08 ? rnd(1, 1.6) : rnd(0.3, 0.9), a: rnd(0.25, 0.9), tw: rnd(0, 6.28), sp: rnd(0.6, 1.8) });
    }
    FH = fc ? fc.clientHeight : 0;
    if (E) { DY = Math.ceil(H + FH - (E.cy - E.ry)) + 4; ground = paintGround(); sky2 = paintClouds(); }
    if (fc) {
      fc.style.width = `${W}px`;
      fc.style.left = `${cv.getBoundingClientRect().left - fc.parentElement.getBoundingClientRect().left}px`;
    }
    // footer: dimmer overall, darker around its first line of text on wide screens
    const txt = fc?.parentElement.querySelector('span');
    const fty = txt && innerWidth >= 640 ? txt.offsetTop + txt.offsetHeight / 2 + 2 : 0, fdim = innerWidth >= 640 ? 0.4 : 0.5;
    const jobs = [[sc, 0, H, 0, 0], [fc, H - 2, FH, fdim, fty]].filter((j) => j[0]);
    if (!surfs.length && !surfs.tried) { surfs.tried = true; for (const j of jobs) { const s = surface(j[0]); if (s) surfs.push(Object.assign(s, { job: j })); else surfs.failed = true; } }
    if (surfs.failed) { surfs.length = 0; for (const j of jobs) still(...j); }
    else for (const s of surfs) { const j = jobs.find((x) => x[0] === s.job[0]); s.upload(...j.slice(1)); }
  }

  let time = 0, shoot = null;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(layer, 0, 0, W, H);
    for (const s of stars) {
      const a = reduce ? s.a : s.a * (0.65 + 0.35 * Math.sin(time * s.sp + s.tw));
      ctx.fillStyle = `rgba(232, 242, 236, ${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      if (s.r > 1) { const k = s.r * 30; ctx.globalAlpha = a; ctx.drawImage(flare, s.x - k / 2, s.y - k / 2, k, k); ctx.globalAlpha = 1; }
    }
    if (shoot && shoot.t > 0) {
      const p = shoot.t, x = shoot.x + shoot.dx * p, y = shoot.y + shoot.dy * p;
      const g = ctx.createLinearGradient(x, y, x - shoot.dx * 0.18, y - shoot.dy * 0.18);
      g.addColorStop(0, `rgba(240, 248, 244, ${0.9 * (1 - p)})`); g.addColorStop(1, 'rgba(240, 248, 244, 0)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - shoot.dx * 0.18, y - shoot.dy * 0.18); ctx.stroke();
    }
  }
  build(); paintSurface(); draw();
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); paintSurface(); draw(); }, 150); });
  const btn = $('#earthToggle');
  if (reduce) { btn?.remove(); return; }
  // The planet turns while it is on screen. The footer button pauses it (motion longer than 5 s needs a way to stop).
  let raf = 0, last = 0, seen = false, paused = false;
  const loop = (now) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now; time = now / 1000;
    if (!paused) spin += dt * SPIN;
    if (shoot) { shoot.t = Math.max(0, Math.min(1, (now - shoot.at) / 1100)); if (shoot.t >= 1) shoot = null; }
    paintSurface(); draw();
    raf = seen && (!paused || shoot) ? requestAnimationFrame(loop) : 0;
  };
  const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
  const vis = new Set();
  new IntersectionObserver((ents) => {
    ents.forEach((en) => (en.isIntersecting ? vis.add(en.target) : vis.delete(en.target)));
    const was = seen; seen = vis.size > 0;
    if (seen && !was && vis.has(cv)) shoot = { x: rnd(W * 0.35, W * 0.8), y: rnd(H * 0.05, H * 0.2), dx: -rnd(220, 380), dy: rnd(90, 160), t: 0, at: performance.now() + 600 };
    if (seen) run();
  }, { threshold: 0.05 }).observe(cv);
  if (fc) new IntersectionObserver(([en]) => { en.isIntersecting ? vis.add(fc) : vis.delete(fc); seen = vis.size > 0; if (seen) run(); }).observe(fc);
  btn?.addEventListener('click', () => {
    paused = !paused;
    btn.setAttribute('aria-pressed', String(paused));
    btn.dataset.i18n = paused ? 'foot.play' : 'foot.pause';
    btn.textContent = t(btn.dataset.i18n);
    if (!paused && seen) run();
  });
}

/* ---------- loading screen ---------- */
const root = document.documentElement;
// moves the orbit line, then lets the browser paint it before the next heavy step
const loaded = (p) => { $('#loader').style.setProperty('--p', p); return new Promise((r) => { requestAnimationFrame(() => setTimeout(r)); setTimeout(r, 120); }); };
async function leaveLoader() {
  // wait for the nebula, unless the page opened further down where the hero does not run
  const until = performance.now() + 6000;
  while (scene && root.classList.contains('is-loading') && scrollY < innerHeight && scene.progress() < 1 && performance.now() < until) await loaded(0.6 + scene.progress() * 0.4);
  await loaded(1);
  const el = $('#loader');
  if (root.classList.contains('is-loading')) {
    el.classList.add('is-leaving');
    root.classList.remove('is-loading');
    setTimeout(() => el.remove(), 900);
  } else el.remove();
  lenis?.start();
}

await loaded(0.2);
initScroll();
lenis?.stop();
initMenu();
initLang();
initTheme();
initReveal();
initBackground();
initLed();
initWork();
initVideos();
initSky();
await loaded(0.3);
initGlobe();
await loaded(0.45);
labRoom = initLabRoom(() => t);
try { initPlayer(D.playlist); } catch (err) { console.warn('Player unavailable:', err); $('#playerToggle')?.remove(); }

const fallback = () => {
  const img = $('#heroFallback');
  $('#heroCanvas')?.remove();
  $('#ledReadout')?.remove();
  if (D.profile.photo) { img.src = D.profile.photo; img.alt = D.profile.photoAlt || fullName; img.hidden = false; }
};
try {
  scene = createSolarScene({ canvas: $('#heroCanvas'), hero: $('#hero'), label: $('#partLabel'), text: (...a) => t(...a), dark: isDark(), gsap: G ? gsap : null, onError: fallback });
  if (!scene) fallback();
} catch (err) { console.warn('3D scene unavailable:', err); fallback(); }

fx = initFx({ gsap: G ? gsap : null, ScrollTrigger: G ? ScrollTrigger : null });
await loaded(0.6);
await leaveLoader();
heroIntro();
headingReveals();
scrollMotion();
if (G) { if (document.readyState === 'complete') ScrollTrigger.refresh(); else addEventListener('load', () => ScrollTrigger.refresh()); }
