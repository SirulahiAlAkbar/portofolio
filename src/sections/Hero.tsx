import { useEffect, useRef, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { projects, site } from '../content';
import ProjectArt from '../components/ProjectArt';
import { prefersReduced, scrollToId } from '../lib/smooth';
import { useReady } from '../components/ui';
import { ease, tween, wait } from '../lib/tween';

/* Tiga varian hero: tiap varian satu proyek dan satu warna latar. */
const BGS = ['#C4532B', '#1E1D1B', '#7B2F1D'];
const variants = projects.slice(0, 3).map((p, i) => ({ p, bg: BGS[i % BGS.length] }));
const N = variants.length;
const HOLD = Number(new URLSearchParams(location.search).get('hold')) || 4200;
const pad = (n: number) => String(n).padStart(2, '0');

/* Bingkai desain dalam satuan u. base null = foto berdiri di tepi bawah hero. */
type Layout = { fw: number; fh: number; main: { cx: number; h: number; base: number | null }; side: { cx: number; base: number; w: number; r: number } };
const DESK: Layout = { fw: 1440, fh: 900, main: { cx: 737, h: 780, base: null }, side: { cx: 455, base: 585, w: 260, r: -6 } };
const PORT: Layout = { fw: 390, fh: 844, main: { cx: 268, h: 470, base: 650 }, side: { cx: 100, base: 470, w: 150, r: -6 } };

type Fig = { el: HTMLDivElement; x: number; y: number; r: number; s: number; o: number; vis: boolean };

export default function Hero() {
  const ready = useReady();
  const heroRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);
  const sideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const w1 = useRef<HTMLDivElement>(null);
  const w2 = useRef<HTMLDivElement>(null);
  const desc = useRef<HTMLDivElement>(null);
  const swap = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const nameEl = useRef<HTMLParagraphElement>(null);
  const specEl = useRef<HTMLParagraphElement>(null);
  const indexEl = useRef<HTMLSpanElement>(null);
  const prog = useRef<HTMLElement>(null);
  const api = useRef<{ go: (d: number) => void }>({ go: () => {} });
  const [first, second] = site.heroWords;

  useEffect(() => {
    if (!ready) return;
    const hero = heroRef.current!;
    const main = mainRef.current!;
    const reduce = prefersReduced();
    const mq = matchMedia('(orientation: portrait) and (max-width: 1100px)');
    let L = DESK;
    let U = 1;
    let alive = true;

    const sides: Fig[] = sideRefs.current.map((el) => ({ el: el!, x: 0, y: 0, r: 0, s: 1, o: 1, vis: false }));
    const apply = (f: Fig) => {
      f.el.style.transform = `translate(${f.x * U}px, ${f.y * U}px) rotate(${f.r}deg) scale(${f.s})`;
      f.el.style.opacity = String(f.o);
      f.el.style.visibility = f.vis ? 'visible' : 'hidden';
    };
    const reset = (f: Fig) => Object.assign(f, { x: 0, y: 0, r: 0, s: 1, o: 1, vis: false });

    function layout() {
      L = mq.matches ? PORT : DESK;
      const W = hero.clientWidth;
      const H = hero.clientHeight;
      U = Math.min(W / L.fw, H / L.fh);
      hero.style.setProperty('--u', `${U}px`);
      const frameTop = mq.matches ? 0 : (H / U - L.fh) / 2;
      const base = L.main.base ?? H / U - frameTop;
      const img = main.firstElementChild as HTMLImageElement;
      const asp = img.naturalWidth ? img.naturalWidth / img.naturalHeight : 0.375;
      const h = L.main.h * U;
      const w = h * asp;
      Object.assign(main.style, { height: `${h}px`, width: `${w}px`, left: `${L.main.cx * U - w / 2}px`, top: `${(base - L.main.h) * U}px` });
      sides.forEach((f) => {
        const sw = L.side.w * U;
        f.el.style.width = `${sw}px`;
        f.el.style.left = `${L.side.cx * U - sw / 2}px`;
        f.el.style.top = `${L.side.base * U - f.el.offsetHeight}px`;
        apply(f);
      });
    }

    /* Kartu proyek keluar dari balik foto, lalu kembali bersembunyi. Foto sendiri diam. */
    const tucked = () => ({ x: L.main.cx - L.side.cx, y: 0 });
    async function sideOut(f: Fig) {
      const t = tucked();
      Object.assign(f, { x: t.x, y: t.y, r: 0, s: 0.9, o: 0, vis: true });
      apply(f);
      await tween(1000, (e, raw) => {
        f.x = t.x * (1 - e);
        f.r = L.side.r * e;
        f.s = 0.9 + 0.1 * e;
        f.o = Math.min(1, raw * 2.5);
        apply(f);
      });
    }
    async function sideIn(f: Fig) {
      if (!f.vis) return;
      const t = tucked();
      await tween(
        560,
        (e) => {
          f.x = t.x * e;
          f.r = L.side.r * (1 - e);
          f.s = 1 - 0.1 * e;
          f.o = 1 - e;
          apply(f);
        },
        ease.io2
      );
      reset(f);
      apply(f);
    }

    const setText = (i: number) => {
      const p = variants[i].p;
      label.current!.textContent = `${pad(i + 1)} / ${p.category}`;
      nameEl.current!.textContent = p.title;
      specEl.current!.textContent = p.tools.join(' · ');
      indexEl.current!.textContent = pad(i + 1);
    };
    async function swapText(i: number) {
      const el = swap.current!;
      await tween(320, (e) => ((el.style.opacity = String(1 - e)), (el.style.transform = `translateY(${-10 * e * U}px)`)), ease.in2);
      setText(i);
      await tween(700, (e) => ((el.style.opacity = String(e)), (el.style.transform = `translateY(${12 * (1 - e) * U}px)`)));
    }
    const setBg = (i: number) => hero.style.setProperty('--bg', variants[i].bg);

    /* Garis waktu tipis di bilah bawah: penuh saat varian berikutnya tiba. */
    const progress = (run: boolean) => {
      const bar = prog.current!;
      bar.style.transition = 'none';
      bar.style.transform = 'scaleX(0)';
      if (!run) return;
      void bar.offsetWidth;
      bar.style.transition = `transform ${HOLD}ms linear`;
      bar.style.transform = 'scaleX(1)';
    };

    /* ---- urutan ---- */
    let idx = 0;
    let busy = true;
    let queued: number | null = null;
    let timer = 0;
    let inView = true;

    const arm = () => {
      clearTimeout(timer);
      if (reduce || !inView || !alive) return progress(false);
      progress(true);
      timer = window.setTimeout(() => go(1), HOLD);
    };
    const settle = () => {
      busy = false;
      if (queued !== null) {
        const d = queued;
        queued = null;
        go(d);
      } else arm();
    };

    async function go(dir: number) {
      if (busy) {
        queued = dir;
        return;
      }
      busy = true;
      clearTimeout(timer);
      progress(false);
      const next = (idx + dir + N) % N;
      const old = sides[idx];

      if (reduce) {
        reset(old), apply(old);
        idx = next;
        Object.assign(sides[idx], { vis: true, r: L.side.r }), apply(sides[idx]);
        setBg(idx), setText(idx);
        busy = false;
        return;
      }

      const hide = sideIn(old);
      await wait(200);
      setBg(next);
      await swapText(next);
      await hide;
      idx = next;
      await sideOut(sides[idx]);
      settle();
    }
    api.current.go = go;

    async function intro() {
      const rise = Array.from(hero.querySelectorAll<HTMLElement>('.rise'));
      const words = [w1.current!, w2.current!];
      [...rise, ...words, desc.current!, main].forEach((el) => (el.style.opacity = '0'));
      hero.classList.remove('pre');
      layout();

      if (reduce) {
        [...rise, w1.current!, desc.current!, main].forEach((el) => (el.style.opacity = ''));
        w2.current!.style.opacity = '.92';
        Object.assign(sides[0], { vis: true, r: L.side.r }), apply(sides[0]);
        busy = false;
        return;
      }

      const hr = hero.getBoundingClientRect();
      tween(900, (e) => rise.forEach((el) => ((el.style.opacity = String(e)), (el.style.transform = `translateY(${16 * (1 - e) * U}px)`))));
      const slide = (el: HTMLElement, from: number, max: number, mul: number) =>
        tween(
          1100,
          (e, raw) => {
            el.style.transform = `translateX(${from * (1 - e)}px)`;
            el.style.opacity = String(Math.min(max, ease.out3(raw) * mul));
          },
          ease.out4
        );
      await wait(300);
      const r1 = w1.current!.getBoundingClientRect();
      slide(w1.current!, -(r1.left - hr.left + r1.width + 40 * U), 1, 1.15);
      await wait(500);
      const r2 = w2.current!.getBoundingClientRect();
      slide(w2.current!, hr.right - r2.left + 40 * U, 0.92, 1.07);
      // foto hanya muncul pelan, tanpa bergerak
      tween(1400, (e) => (main.style.opacity = String(e)));
      await wait(700);
      const d = desc.current!;
      tween(900, (e) => ((d.style.opacity = String(e)), (d.style.transform = `translateY(${10 * (1 - e) * U}px)`)));
      await wait(600);
      await sideOut(sides[0]);
      settle();
    }

    /* ---- input: swipe, keyboard, tampil di layar ---- */
    let sx = 0;
    let sy = 0;
    let down = false;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button')) return;
      down = true;
      sx = e.clientX;
      sy = e.clientY;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - sy)) go(dx < 0 ? 1 : -1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!inView || document.querySelector('[aria-modal="true"]')) return;
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    const io = new IntersectionObserver(
      ([en]) => {
        inView = en.isIntersecting && en.intersectionRatio > 0.4;
        if (!inView) clearTimeout(timer), progress(false);
        else if (!busy) arm();
      },
      { threshold: [0, 0.4, 0.6] }
    );
    io.observe(hero);

    const onResize = () => layout();
    window.addEventListener('resize', onResize);
    hero.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('keydown', onKey);

    setText(0);
    const img = main.firstElementChild as HTMLImageElement;
    Promise.race([Promise.all([document.fonts?.ready, img.decode?.().catch(() => {})]), wait(4000)]).then(() => {
      if (alive) intro();
    });

    return () => {
      alive = false;
      clearTimeout(timer);
      io.disconnect();
      window.removeEventListener('resize', onResize);
      hero.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }, [ready]);

  const chev = (d: string) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );

  return (
    <section id="top" ref={heroRef} data-tone="dark" className="hx pre" style={{ '--bg': variants[0].bg } as CSSProperties}>
      <h1 className="sr-only">
        {site.name}, {site.role}, {site.school}
      </h1>

      <div className="hx-frame">
        <div ref={w1} className="hx-word hx-w1" aria-hidden="true">
          {first}
        </div>

        {variants.map((v, i) => (
          <div key={v.p.slug} ref={(el) => (sideRefs.current[i] = el)} className="hx-side" style={{ '--acc': '#ffd9a8', '--acc2': 'var(--bg)' } as CSSProperties} aria-hidden="true">
            <ProjectArt kind={v.p.art} />
          </div>
        ))}

        <div ref={mainRef} className="hx-main">
          <img src={site.heroCutout} alt={`Foto ${site.name}`} draggable={false} />
        </div>

        <div ref={w2} className="hx-word hx-w2" aria-hidden="true">
          {second}
        </div>

        <div className="hx-var rise">
          <div ref={swap} aria-live="polite">
            <span ref={label} className="hx-label">
              01 / {variants[0].p.category}
            </span>
            <p ref={nameEl} className="hx-name">
              {variants[0].p.title}
            </p>
            <p ref={specEl} className="hx-spec">
              {variants[0].p.tools.join(' · ')}
            </p>
          </div>
          <div className="hx-arrows">
            <button className="hx-round" aria-label="Proyek sebelumnya" onClick={() => api.current.go(-1)}>
              {chev('M14.5 6l-6 6 6 6')}
            </button>
            <button className="hx-round" aria-label="Proyek berikutnya" onClick={() => api.current.go(1)}>
              {chev('M9.5 6l6 6-6 6')}
            </button>
          </div>
        </div>

        <div ref={desc} className="hx-desc">
          <span className="hx-label">{site.school}</span>
          <p>
            {site.role}. {site.headlineRest}
          </p>
        </div>
      </div>

      <div className="hx-bar rise">
        <nav className="hx-links" aria-label="Profil">
          {site.socials
            .filter((s) => s.url)
            .map((s) => (
              <a key={s.label} href={s.url} target="_blank" rel="noreferrer" className="hx-link">
                {s.label}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
        </nav>
        <div className="hx-index" aria-hidden="true">
          <span ref={indexEl}>01</span>
          <span className="hx-track">
            <i ref={prog} />
          </span>
          <span>{pad(N)}</span>
        </div>
        <a href={`mailto:${site.email}`} className="hx-link hx-mail">
          Kirim email
        </a>
        <button className="hx-cta" onClick={() => scrollToId('karya')}>
          Lihat karya
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
