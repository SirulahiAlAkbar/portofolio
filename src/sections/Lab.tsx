import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Words } from '../components/ui';
import { Squiggle } from '../components/Shapes';
import { Doodle, Knight, Oscilloscope } from '../lab/Experiments';
import { OhmTool, ResistorTool } from '../lab/Tools';

type Tab = 'alat' | 'eksperimen';
const TABS: { id: Tab; label: string; items: { title: string; note: string; el: JSX.Element }[] }[] = [
  {
    id: 'alat',
    label: 'Alat',
    items: [
      { title: 'Kode warna resistor', note: 'Pilih warna tiap gelang untuk melihat nilai hambatan dan toleransinya.', el: <ResistorTool /> },
      { title: 'Hukum Ohm', note: 'Pilih besaran yang dihitung, isi dua lainnya. Titik kuning menunjukkan arus: makin besar arusnya, makin cepat alirannya.', el: <OhmTool /> },
      { title: 'Osiloskop', note: 'Atur frekuensi dan amplitudo. Arahkan kursor ke layar untuk menambah harmonik ketiga.', el: <Oscilloscope /> }
    ]
  },
  {
    id: 'eksperimen',
    label: 'Eksperimen',
    items: [
      { title: 'Langkah kuda', note: 'Kuda catur bergerak membentuk huruf L. Klik petak bertitik oranye.', el: <Knight /> },
      { title: 'Coretan', note: 'Kanvas kecil untuk menggambar. Gambarnya tidak disimpan.', el: <Doodle /> }
    ]
  }
];

export default function Lab() {
  const [tab, setTab] = useState<Tab>('alat');
  useEffect(() => {
    const on = (e: Event) => setTab((e as CustomEvent<Tab>).detail);
    window.addEventListener('lab:tab', on);
    return () => window.removeEventListener('lab:tab', on);
  }, []);
  const cur = TABS.find((t) => t.id === tab)!;

  return (
    <section id="lab" className="wrap">
      <div className="border-t border-line py-[clamp(80px,11vw,150px)]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="sec-title">
              <Words text="Lab" />
            </h2>
            <Squiggle className="mt-3" />
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <p className="sec-note !mt-0 max-w-[38ch] lg:text-right">Alat hitung elektro yang saya pakai belajar, dan eksperimen kecil soal catur dan menggambar.</p>
            <div className="flex gap-1 rounded-full bg-paper2 p-1" role="tablist" aria-label="Isi lab">
              {TABS.map((t) => (
                <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className="relative h-10 rounded-full px-5 text-[14px]">
                  {tab === t.id && <motion.span layoutId="labtab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <span className={`relative ${tab === t.id ? 'text-paper' : 'text-stone'}`}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            role="tabpanel"
            className={`mt-12 grid gap-5 ${cur.items.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:mx-auto lg:max-w-[880px]'}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {cur.items.map((it) => (
              <div key={it.title} className="flex flex-col rounded-[14px] bg-paper2 p-4 sm:p-5">
                <h3 className="mb-4 text-[17px] font-medium tracking-[-.015em]">{it.title}</h3>
                {it.el}
                <p className="mt-auto pt-4 text-[13px] leading-relaxed text-stone">{it.note}</p>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
