import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { site } from '../content';
import { prefersReduced } from '../lib/smooth';

/* Pembuka singkat: nama muncul, lalu layar terbuka ke atas. */
export default function Loader({ onDone }: { onDone: () => void }) {
  const [leave, setLeave] = useState(false);
  useEffect(() => {
    if (prefersReduced()) return onDone();
    const min = new Promise((r) => setTimeout(r, 900));
    Promise.all([min, document.fonts?.ready ?? Promise.resolve()]).then(() => setLeave(true));
  }, []);
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center bg-paper text-ink"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      animate={leave ? { clipPath: 'inset(0 0 100% 0)' } : undefined}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => leave && onDone()}
      aria-hidden="true"
    >
      <div className="overflow-hidden">
        <motion.p className="text-[17px] font-medium tracking-tight" initial={{ y: '110%' }} animate={{ y: leave ? '-110%' : '0%' }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          {site.name}
        </motion.p>
      </div>
    </motion.div>
  );
}
