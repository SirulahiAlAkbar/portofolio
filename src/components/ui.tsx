import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion';
import { Squiggle } from './Shapes';

/* Penanda halaman sudah selesai memuat. */
export const ReadyContext = createContext(false);
export const useReady = () => useContext(ReadyContext);

/* Saat dikembangkan (npm run dev), kolom kosong di content.ts tampil sebagai
   kotak "Placeholder". Di website yang sudah di-build, kolom kosong disembunyikan. */
export const SHOW_PLACEHOLDERS = import.meta.env.DEV;
export function Placeholder({ label }: { label: string }) {
  if (!SHOW_PLACEHOLDERS) return null;
  return <span className="ph">Placeholder: {label}</span>;
}

/* Kata demi kata naik pelan dari bawah, sekali saat terlihat. */
export function Words({ text, className = '', delay = 0, play }: { text: string; className?: string; delay?: number; play?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const go = play === undefined ? inView : play && inView;
  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[.08em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={go ? { y: '0%' } : undefined}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.025 }}
          >
            {w}
            {' '}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/* Elemen yang sedikit tertarik ke arah kursor. */
export function Magnetic({ children, strength = 0.25 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  const y = useSpring(useMotionValue(0), { stiffness: 260, damping: 18 });
  return (
    <motion.div
      ref={ref}
      className="inline-block"
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* Kepala bagian: judul kecil di kolom kiri. */
export function SecHead({ title, note, squiggle = '#ff6a1f' }: { title: string; note?: string; squiggle?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
      <h2 className="sec-title">
        <Words text={title} />
      </h2>
      {note && (
        <div className="lg:text-right">
          <Squiggle color={squiggle} className="mb-3 lg:ml-auto" />
          <p className="sec-note !mt-0 lg:ml-auto">{note}</p>
        </div>
      )}
    </div>
  );
}

export function useClock(timeZone: string) {
  const fmt = () => new Intl.DateTimeFormat('id-ID', { timeZone, hour: '2-digit', minute: '2-digit' }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}
