import { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';

/* Garis gelombang di bawah judul, tergambar saat terlihat */
export function Squiggle({ color = '#ff6a1f', className = '' }: { color?: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  return (
    <svg ref={ref} viewBox="0 0 120 16" className={`block h-3 w-24 overflow-visible ${className}`} aria-hidden="true">
      <motion.path
        d="M2 8q7.5 -10 15 0t15 0t15 0t15 0t15 0t15 0t15 0t15 0"
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        initial={{ pathLength: 0 } as never}
        animate={(inView ? { pathLength: 1 } : undefined) as never}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      />
    </svg>
  );
}

/* Cahaya hangat seperti filamen menyala, bergeser pelan mengikuti kursor */
export function Glow({ className = '', strength = 60, play = true }: { className?: string; strength?: number; play?: boolean }) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  useEffect(() => {
    const m = (e: PointerEvent) => {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', m, { passive: true });
    return () => window.removeEventListener('pointermove', m);
  }, []);
  const x = useTransform(useSpring(px, { stiffness: 40, damping: 16 }), (v) => v * strength);
  const y = useTransform(useSpring(py, { stiffness: 40, damping: 16 }), (v) => v * strength);
  return (
    <motion.div className={`pointer-events-none absolute ${className}`} style={{ x, y }} aria-hidden="true">
      <motion.div
        className="h-full w-full rounded-full"
        style={{
          background: 'radial-gradient(closest-side, rgba(255,106,31,.55), rgba(200,64,15,.28) 45%, rgba(255,179,92,.10) 70%, transparent)',
          filter: 'blur(30px)'
        }}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={play ? { scale: [1, 1.08, 1], opacity: 1 } : undefined}
        transition={{ scale: { duration: 6, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 1.4 } }}
      />
    </motion.div>
  );
}
