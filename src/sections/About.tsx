import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { about, projects, skillGroups } from '../content';
import { SecHead, SHOW_PLACEHOLDERS, Placeholder } from '../components/ui';

function Skills() {
  const [active, setActive] = useState<string | null>(null);
  const used = active ? projects.filter((p) => p.tools.some((t) => t.toLowerCase() === active.toLowerCase())) : [];
  return (
    <div className="mt-16">
      <h3 className="border-b border-line pb-3 text-[15px] text-stone">Keahlian</h3>
      <div className="mt-6 space-y-6">
        {skillGroups.map((g) => (
          <div key={g.group} className="grid gap-3 md:grid-cols-[10em_1fr]">
            <p className="pt-2 text-[14px] text-stone">{g.group}</p>
            <ul className="flex flex-wrap gap-2">
              {g.items.map((s) => (
                <li key={s}>
                  <button
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(s)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}
                    onFocus={() => setActive(s)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive(active === s ? null : s)}
                    aria-pressed={active === s}
                    className={`h-10 rounded-full border px-4 text-[15px] transition-colors duration-200 ${active === s ? 'border-ink bg-ink text-paper' : 'border-line hover:border-ink'}`}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-6 min-h-[48px] text-[15px]" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p key={active ?? 'none'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="text-stone">
            {!active
              ? 'Arahkan kursor atau ketuk salah satu untuk melihat proyek yang memakainya.'
              : used.length
                ? <>Dipakai di <span className="text-ink">{used.map((p) => p.title).join(', ')}</span>.</>
                : 'Sudah saya pelajari atau pakai, di luar daftar proyek di atas.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="tentang" className="wrap">
      <div className="sec">
        <SecHead title="Tentang" />
        <div>
          <p className="max-w-[30ch] text-[clamp(24px,2.4vw,32px)] font-medium leading-[1.2] tracking-[-.025em]">{about.lead}</p>
          <div className="mt-6 max-w-[58ch] space-y-4 text-[17px] leading-relaxed text-ink/75">
            {about.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {(about.philosophy || SHOW_PLACEHOLDERS) && (
            <figure className="mt-10 max-w-[52ch] border-l-2 border-orange pl-5">
              {about.philosophy ? <blockquote className="text-[20px] leading-snug tracking-[-.01em]">{about.philosophy}</blockquote> : <Placeholder label="prinsip kerja" />}
            </figure>
          )}

          <div className="mt-14 grid gap-8 sm:grid-cols-3">
            {(
              [
                ['Cara kerja', about.traits],
                ['Minat teknologi', about.techInterests],
                ['Di luar lab', about.interests]
              ] as const
            ).map(([h, list]) => (
              <div key={h}>
                <h3 className="border-b border-line pb-3 text-[15px] text-stone">{h}</h3>
                <ul className="mt-3 space-y-1.5 text-[16px]">
                  {list.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <Skills />
        </div>
      </div>
    </section>
  );
}
