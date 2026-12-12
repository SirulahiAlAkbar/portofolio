import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/* Palet lab: layar arang hangat, papan krem-pasir, kertas putih tulang,
   dengan oranye dan bara sebagai warna aktif. */
export const LAB = {
  screen: '#24221f',
  grid: 'rgba(243,241,237,.07)',
  trace: '#ff6a2b',
  light: '#f7f4ef',
  dark: '#e2d9cc',
  mark: '#ffd9c7',
  sheet: '#fbfaf7',
  ink: '#1c1b19',
  orange: '#ff4f00',
  ember: '#a8300e'
};

/* Osiloskop: frekuensi dan amplitudo bisa diatur; kursor menambah harmonik. */
export function Oscilloscope() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [freq, setFreq] = useState(3);
  const [amp, setAmp] = useState(60);
  const st = useRef({ freq: 3, amp: 60, mx: -1, h: 0 });
  st.current.freq = freq;
  st.current.amp = amp;

  useEffect(() => {
    const c = cv.current!;
    const g = c.getContext('2d')!;
    let raf = 0;
    let vis = true;
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting));
    io.observe(c);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (!vis) return;
      const d = Math.min(2, devicePixelRatio || 1);
      const W = c.clientWidth, H = c.clientHeight;
      if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) {
        c.width = Math.round(W * d);
        c.height = Math.round(H * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = LAB.screen;
      g.fillRect(0, 0, W, H);
      g.strokeStyle = LAB.grid;
      g.lineWidth = 1;
      for (let i = 1; i < 8; i++) { const x = (W / 8) * i; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let i = 1; i < 6; i++) { const y = (H / 6) * i; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.strokeStyle = 'rgba(243,241,237,.16)';
      g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
      const s = st.current;
      s.h += ((s.mx >= 0 ? 1 : 0) - s.h) * 0.06;
      const ph = reduce ? 0 : t / 600;
      const A = (s.amp / 100) * H * 0.38;
      g.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const u = x / W;
        const near = s.mx >= 0 ? Math.exp(-((u - s.mx) ** 2) * 30) : 0;
        const y = H / 2 + Math.sin(u * Math.PI * 2 * s.freq - ph) * A + Math.sin(u * Math.PI * 2 * s.freq * 3 - ph * 2) * A * 0.35 * s.h * near;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = LAB.trace;
      g.lineWidth = 2.25;
      g.shadowColor = 'rgba(255,106,43,.55)';
      g.shadowBlur = 6;
      g.stroke();
      g.shadowBlur = 0;
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const row = 'grid grid-cols-[5.5em_minmax(0,1fr)_3.2em] items-center gap-3';
  return (
    <div>
      <canvas
        ref={cv}
        className="block aspect-[4/3] w-full rounded-[8px]"
        style={{ background: LAB.screen }}
        onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); st.current.mx = (e.clientX - r.left) / r.width; }}
        onPointerLeave={() => (st.current.mx = -1)}
        aria-label="Layar osiloskop"
      />
      <div className="mt-4 grid gap-2 text-[14px]">
        <label className={row}>
          <span className="text-stone">Frekuensi</span>
          <input type="range" min={1} max={10} value={freq} onChange={(e) => setFreq(+e.target.value)} className="h-8 w-full accent-orange" />
          <span className="text-right tabular-nums">{freq} Hz</span>
        </label>
        <label className={row}>
          <span className="text-stone">Amplitudo</span>
          <input type="range" min={10} max={100} value={amp} onChange={(e) => setAmp(+e.target.value)} className="h-8 w-full accent-orange" />
          <span className="text-right tabular-nums">{amp}%</span>
        </label>
      </div>
    </div>
  );
}

/* Kuda catur: klik petak yang ditandai. */
const MOVES = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const START = { x: 0, y: 4 };
export function Knight() {
  const [k, setK] = useState(START);
  const [prev, setPrev] = useState<{ x: number; y: number } | null>(null);
  const [n, setN] = useState(0);
  const legal = (x: number, y: number) => MOVES.some(([dx, dy]) => k.x + dx === x && k.y + dy === y);
  return (
    <div>
      <div className="grid aspect-[4/3] w-full place-items-center">
      <div className="relative grid aspect-square h-full grid-cols-5 grid-rows-5 overflow-hidden rounded-[8px]">
        {Array.from({ length: 25 }, (_, i) => {
          const x = i % 5, y = Math.floor(i / 5), ok = legal(x, y);
          const was = prev && prev.x === x && prev.y === y;
          return (
            <button
              key={i}
              disabled={!ok}
              onClick={() => { setPrev(k); setK({ x, y }); setN((v) => v + 1); }}
              className={`group relative transition-colors ${ok ? 'cursor-pointer' : 'cursor-default'}`}
              style={{ background: was ? LAB.mark : (x + y) % 2 ? LAB.dark : LAB.light }}
              aria-label={ok ? `Pindahkan kuda ke kolom ${x + 1}, baris ${y + 1}` : `Petak kolom ${x + 1}, baris ${y + 1}`}
            >
              {ok && <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-200 group-hover:scale-150" style={{ background: LAB.orange }} />}
            </button>
          );
        })}
        <motion.div
          className="pointer-events-none absolute left-0 top-0 grid h-1/5 w-1/5 place-items-center"
          animate={{ x: `${k.x * 100}%`, y: `${k.y * 100}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        >
          <motion.svg key={n} viewBox="0 0 40 40" className="h-[78%] w-[78%]" initial={{ y: 0 }} animate={{ y: [0, -8, 0] }} transition={{ duration: 0.4 }} aria-hidden="true">
            <path d="M10 36H32M12 32H30L28 22C34 20 35 12 31 8C27 3 20 3 15 7L9 13L12 16L17 14C14 19 12 25 12 32Z" fill={LAB.ink} />
            <circle cx="23" cy="11" r="1.6" fill={LAB.light} />
          </motion.svg>
        </motion.div>
      </div>
      </div>
      <div className="mt-4 flex h-8 items-center justify-between text-[14px]">
        <span className="text-stone">
          Langkah <span className="tabular-nums text-ink">{n}</span>
        </span>
        {n > 0 && (
          <button onClick={() => { setK(START); setPrev(null); setN(0); }} className="link-wipe h-8">
            Ulangi
          </button>
        )}
      </div>
    </div>
  );
}

/* Kanvas coret-coret */
const PENS = [
  { c: LAB.ink, name: 'Arang' },
  { c: LAB.orange, name: 'Oranye' },
  { c: LAB.ember, name: 'Bara' }
];
export function Doodle() {
  const cv = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const [pen, setPen] = useState(PENS[0].c);
  const [empty, setEmpty] = useState(true);
  useEffect(() => {
    const c = cv.current!;
    let w = 0;
    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (Math.round(r.width) === w) return; // hanya ukur ulang kalau lebarnya berubah
      w = Math.round(r.width);
      const g = c.getContext('2d')!;
      const old = document.createElement('canvas');
      old.width = c.width; old.height = c.height;
      if (c.width) old.getContext('2d')!.drawImage(c, 0, 0);
      c.width = r.width * d; c.height = r.height * d;
      g.setTransform(1, 0, 0, 1, 0, 0);
      if (old.width) g.drawImage(old, 0, 0, c.width, c.height);
      g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = 'round'; g.lineJoin = 'round';
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(c);
    return () => ro.disconnect();
  }, []);
  const pos = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const clear = () => {
    const c = cv.current!, g = c.getContext('2d')!;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore();
    setEmpty(true);
  };
  return (
    <div>
      <div className="relative">
        <canvas
          ref={cv}
          className="block aspect-[4/3] w-full touch-none rounded-[8px]"
          style={{ backgroundColor: LAB.sheet, backgroundImage: 'radial-gradient(rgba(28,27,25,.14) 1px, transparent 1px)', backgroundSize: '16px 16px' }}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = pos(e); setEmpty(false); }}
          onPointerMove={(e) => {
            if (!last.current) return;
            const p = pos(e), g = e.currentTarget.getContext('2d')!;
            g.strokeStyle = pen; g.lineWidth = 4; g.beginPath(); g.moveTo(...last.current); g.lineTo(...p); g.stroke(); last.current = p;
          }}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
          aria-label="Kanvas coret-coret"
        />
        {empty && <span className="pointer-events-none absolute inset-0 grid place-items-center text-[14px] text-stone">Gambar di sini</span>}
      </div>
      <div className="mt-4 flex h-8 items-center gap-2">
        {PENS.map((p) => (
          <button
            key={p.c}
            onClick={() => setPen(p.c)}
            aria-label={`Tinta ${p.name}`}
            aria-pressed={pen === p.c}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
          >
            <span
              className="block rounded-full transition-all duration-200"
              style={{ background: p.c, width: pen === p.c ? 22 : 16, height: pen === p.c ? 22 : 16, boxShadow: pen === p.c ? `0 0 0 2px ${LAB.sheet}, 0 0 0 3.5px ${p.c}` : 'none' }}
            />
          </button>
        ))}
        <button onClick={clear} className="link-wipe ml-auto h-8 shrink-0 text-[14px]">
          Hapus
        </button>
      </div>
    </div>
  );
}
