import { useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

/* Teks yang ketebalan hurufnya mengikuti jarak kursor (font variabel),
   dengan animasi muncul per kata. Dipakai di judul utama dan kontak. */
export default function ProximityText({
  text,
  className = '',
  play,
  delay = 0,
  min = 500,
  max = 860,
  radius = 220
}: {
  text: string;
  className?: string;
  play?: boolean;
  delay?: number;
  min?: number;
  max?: number;
  radius?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const chars = useRef<HTMLSpanElement[]>([]);
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const go = play === undefined ? inView : play && inView;

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const w = chars.current.map(() => min);
    const p = { x: -9999, y: -9999 };
    let raf = 0;
    let running = false;
    const step = () => {
      const els = chars.current;
      const rects = els.map((el) => el.getBoundingClientRect());
      let moving = false;
      for (let i = 0; i < els.length; i++) {
        const r = rects[i];
        const d = Math.hypot(p.x - (r.left + r.width / 2), p.y - (r.top + r.height / 2));
        const t = min + (max - min) * Math.max(0, 1 - d / radius) ** 1.6;
        const nw = w[i] + (t - w[i]) * 0.18;
        if (Math.abs(nw - w[i]) > 0.5) moving = true;
        w[i] = nw;
      }
      for (let i = 0; i < els.length; i++) els[i].style.fontVariationSettings = `"wght" ${w[i].toFixed(0)}`;
      if (moving) raf = requestAnimationFrame(step);
      else running = false;
    };
    const kick = () => {
      if (!running) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };
    const move = (e: PointerEvent) => {
      if (!fine && e.pointerType === 'mouse') return;
      p.x = e.clientX;
      p.y = e.clientY;
      kick();
    };
    const leave = () => {
      p.x = p.y = -9999;
      kick();
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerleave', leave);
    window.addEventListener('scroll', kick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerleave', leave);
      window.removeEventListener('scroll', kick);
    };
  }, [min, max, radius]);

  let k = 0;
  return (
    <span ref={ref} className={className} aria-label={text}>
      {text.split(' ').map((word, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden pb-[.1em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '105%' }}
            animate={go ? { y: '0%' } : undefined}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.03 }}
          >
            {[...word].map((ch) => {
              const idx = k++;
              return (
                <span key={idx} ref={(el) => el && (chars.current[idx] = el)} style={{ fontVariationSettings: `"wght" ${min}` }}>
                  {ch}
                </span>
              );
            })}
            {' '}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
