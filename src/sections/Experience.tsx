import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { experiences } from '../content';
import { Placeholder, SecHead, SHOW_PLACEHOLDERS } from '../components/ui';

function Block({ title, items, label }: { title: string; items: string[]; label: string }) {
  if (!items.length && !SHOW_PLACEHOLDERS) return null;
  return (
    <div>
      <h4 className="mb-1 text-paper/65">{title}</h4>
      {items.length ? (
        <ul className="space-y-1">
          {items.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      ) : (
        <Placeholder label={label} />
      )}
    </div>
  );
}

export default function Experience() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="pengalaman" data-tone="dark" className="g-ember grain relative overflow-hidden text-paper">
      <div className="wrap relative">
      <div className="sec !border-t-0">
        <SecHead title="Pengalaman" note="Organisasi, kepanitiaan, dan kegiatan yang saya ikuti." squiggle="#ffb35c" />
        <ol className="border-t border-paper/70">
          {experiences.map((x, i) => {
            const isOpen = open === i;
            const hasMore = x.summary || x.responsibilities.length || x.achievements.length || x.photos.length || SHOW_PLACEHOLDERS;
            return (
              <li key={x.org} className="border-b border-paper/20">
                <button
                  className="group grid w-full grid-cols-[1fr_auto] items-center gap-6 py-6 text-left disabled:cursor-default"
                  onClick={() => hasMore && setOpen(isOpen ? null : i)}
                  aria-expanded={hasMore ? isOpen : undefined}
                  disabled={!hasMore}
                  data-cursor={hasMore ? (isOpen ? 'Tutup' : 'Lihat rincian') : undefined}
                >
                  <span className="grid gap-1 md:grid-cols-[1.2fr_1fr] md:items-baseline md:gap-8">
                    <span className="text-[clamp(22px,2.1vw,28px)] font-medium tracking-[-.025em]">{x.org}</span>
                    <span className="text-[15px] text-paper/65">
                      {x.role}
                      {x.place ? `, ${x.place}` : ''}
                    </span>
                  </span>
                  <span className="flex items-center gap-5">
                    <span className="text-[14px] tabular-nums text-paper/65">{x.period}</span>
                    {hasMore && (
                      <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 25 }} className="grid h-9 w-9 place-items-center rounded-full border border-paper/30 transition-colors group-hover:border-paper group-hover:bg-paper group-hover:text-ink">
                        <Plus size={16} />
                      </motion.span>
                    )}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-6 pb-8 text-[15px] md:grid-cols-2">
                        <div className="space-y-5">
                          {x.summary ? <p>{x.summary}</p> : <Placeholder label="ringkasan kegiatan" />}
                          <Block title="Tanggung jawab" items={x.responsibilities} label="tanggung jawab" />
                          <Block title="Pencapaian" items={x.achievements} label="pencapaian" />
                        </div>
                        {(x.photos.length > 0 || SHOW_PLACEHOLDERS) && (
                          <div className="grid grid-cols-2 gap-2">
                            {x.photos.length
                              ? x.photos.map((src) => <img key={src} src={src} alt={`Foto kegiatan ${x.org}`} loading="lazy" className="aspect-[4/3] w-full rounded-[4px] object-cover" />)
                              : <Placeholder label="foto kegiatan" />}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>
      </div>
    </section>
  );
}
