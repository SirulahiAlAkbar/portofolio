import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { projects, type Project } from '../content';
import ProjectArt from '../components/ProjectArt';
import { Squiggle } from '../components/Shapes';
import { Placeholder, SHOW_PLACEHOLDERS, Words } from '../components/ui';
import { lockScroll } from '../lib/smooth';

const RadarModel = lazy(() => import('../components/RadarModel'));

const tones: Record<Project['tone'], { cls: string; vars: Record<string, string> }> = {
  ember: { cls: 'g-ember-tile grain text-paper', vars: { '--acc': '#ffb35c', '--acc2': '#2a1410' } },
  amber: { cls: 'g-amber-tile grain text-ink', vars: { '--acc': '#a8300e', '--acc2': '#ffe6c7' } },
  ink: { cls: 'g-ink-tile grain text-paper', vars: { '--acc': '#ff6a1f', '--acc2': '#1c1b19' } }
};

const deco: Record<Project['tone'], string> = { ember: 'rgba(255,179,92,.35)', amber: 'rgba(255,255,255,.55)', ink: 'rgba(255,106,31,.35)' };

function Art({ p, className = '' }: { p: Project; className?: string }) {
  const t = tones[p.tone];
  return (
    <div className={`relative grid place-items-center overflow-hidden ${t.cls} ${className}`} style={t.vars as never}>
      <motion.span
        aria-hidden="true"
        className="absolute -right-[10%] -top-[20%] aspect-square w-[55%] rounded-full blur-2xl"
        style={{ background: deco[p.tone] }}
        initial={{ scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 16, delay: 0.15 }}
      />
      <motion.span
        aria-hidden="true"
        className="absolute -bottom-[10%] left-[6%] h-[22%] w-[38%] rounded-t-full"
        style={{ background: 'currentColor', opacity: 0.08 }}
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
      />
      <div className="relative w-[78%] max-w-[440px] [&_svg]:h-auto [&_svg]:w-full">
        <ProjectArt kind={p.art} />
      </div>
    </div>
  );
}

function RadarStage() {
  const box = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  return (
    <div ref={box} className="g-ink-tile relative aspect-[16/10] text-paper md:aspect-[16/8]">
      <Suspense fallback={null}>
        <RadarModel source={box as never} readout={readout} />
      </Suspense>
      <p className="pointer-events-none absolute bottom-4 left-5 text-[13px] text-paper/60">
        Sudut servo <span ref={readout} className="tabular-nums text-orange">90°</span>. Gerakkan kursor atau jari, sensornya menoleh.
      </p>
    </div>
  );
}

function Detail({ p, onClose }: { p: Project; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    lockScroll(true);
    btn.current?.focus();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', k);
    };
  }, []);
  return (
    <motion.div className="fixed inset-0 z-[60] overflow-y-auto bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} data-lenis-prevent>
      <div className="flex min-h-full items-end justify-center md:items-center md:p-10">
        <motion.article
          role="dialog"
          aria-modal="true"
          aria-labelledby="pd-title"
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[980px] overflow-hidden rounded-t-[14px] bg-paper md:rounded-[10px]"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {p.art === 'radar' ? <RadarStage /> : <Art p={p} className="aspect-[16/10] md:aspect-[16/8]" />}
          <button ref={btn} onClick={onClose} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-paper text-ink shadow-sm" aria-label="Tutup detail proyek">
            <X size={18} />
          </button>
          <div className="grid gap-8 p-6 md:grid-cols-[1.5fr_1fr] md:p-10">
            <div>
              <p className="text-[14px] text-stone">
                {p.category}
                {p.year ? `, ${p.year}` : ''}
              </p>
              <h3 id="pd-title" className="mt-1 text-[clamp(32px,4vw,48px)] font-medium leading-[1.05] tracking-[-.035em]">
                {p.title}
              </h3>
              <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-ink/80">{p.description}</p>
            </div>
            <div className="space-y-6 text-[15px]">
              <div>
                <h4 className="border-b border-line pb-2 text-stone">Alat dan teknologi</h4>
                <p className="mt-2">{p.tools.join(', ')}</p>
              </div>
              {(p.codeUrl || p.demoUrl || SHOW_PLACEHOLDERS) && (
                <div>
                  <h4 className="border-b border-line pb-2 text-stone">Tautan</h4>
                  <div className="mt-2 flex flex-col items-start gap-2">
                    {p.codeUrl ? <a className="link-wipe" href={p.codeUrl}>Kode di GitHub</a> : <Placeholder label="tautan kode" />}
                    {p.demoUrl ? <a className="link-wipe" href={p.demoUrl}>Video demo</a> : <Placeholder label="tautan video demo" />}
                    {!p.year && <Placeholder label="tahun proyek" />}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.article>
      </div>
    </motion.div>
  );
}

export default function Projects() {
  const [sel, setSel] = useState<Project | null>(null);
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  // proyek yang berada di tengah layar jadi aktif
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: '-48% 0px -48% 0px' }
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);
  const cur = projects[active];

  return (
    <section id="karya" className="wrap">
      <div className="border-t border-line pt-[clamp(80px,11vw,150px)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="sec-title">
              <Words text="Karya" />
            </h2>
            <Squiggle className="mt-3" />
          </div>
          <p className="sec-note max-w-[38ch] lg:text-right">Alat yang saya rakit dan program sendiri. Pilih salah satu untuk melihat detailnya.</p>
        </div>

        <div className="mt-14 grid gap-10 pb-[clamp(80px,11vw,150px)] lg:grid-cols-12">
          <ul className="border-t border-ink lg:col-span-6">
            {projects.map((p, i) => (
              <li key={p.slug} ref={(el) => (rows.current[i] = el)} data-i={i} className="border-b border-line">
                <button
                  className={`group grid w-full gap-4 py-8 text-left transition-opacity duration-500 lg:py-14 ${active === i ? 'lg:opacity-100' : 'lg:opacity-30 lg:hover:opacity-70'}`}
                  onClick={() => setSel(p)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
                  onFocus={() => setActive(i)}
                  data-cursor="Lihat detail"
                >
                  <Art p={p} className="aspect-[16/10] rounded-[8px] lg:hidden" />
                  <span className="flex items-baseline justify-between gap-6">
                    <span className="text-[clamp(28px,3vw,44px)] font-medium leading-[1.05] tracking-[-.035em] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-2">
                      {p.title}
                    </span>
                    <span className="shrink-0 text-[14px] text-stone">{p.category}</span>
                  </span>
                  <span className="max-w-[46ch] text-[16px] text-stone">{p.summary}</span>
                </button>
              </li>
            ))}
          </ul>

          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-[14vh]">
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-[12px]">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={cur.slug}
                    className="absolute inset-0"
                    initial={{ clipPath: 'inset(100% 0 0 0 round 12px)' }}
                    animate={{ clipPath: 'inset(0% 0 0 0 round 12px)' }}
                    exit={{ opacity: 0.6 }}
                    transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
                  >
                    <motion.div className="h-full w-full" initial={{ scale: 1.15 }} animate={{ scale: 1 }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}>
                      <Art p={cur} className="h-full w-full" />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
                <button
                  onClick={() => setSel(cur)}
                  className="absolute bottom-4 right-4 z-10 h-10 rounded-full bg-paper px-4 text-[14px] font-medium text-ink shadow-sm transition-colors hover:bg-ink hover:text-paper"
                >
                  Buka detail
                </button>
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-6 text-[14px]">
                <AnimatePresence mode="wait">
                  <motion.p key={cur.slug} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="text-stone">
                    {cur.tools.join(', ')}
                  </motion.p>
                </AnimatePresence>
                <span className="tabular-nums text-stone">
                  {active + 1} dari {projects.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>{sel && <Detail p={sel} onClose={() => setSel(null)} />}</AnimatePresence>
    </section>
  );
}
