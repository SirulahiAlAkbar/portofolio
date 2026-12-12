import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

/* ---------- Kalkulator kode warna resistor (4 gelang) ---------- */
type Band = { name: string; hex: string; digit?: number; mult?: number; tol?: number };
const BANDS: Band[] = [
  { name: 'Hitam', hex: '#1c1b19', digit: 0, mult: 1 },
  { name: 'Cokelat', hex: '#7a4a2a', digit: 1, mult: 10, tol: 1 },
  { name: 'Merah', hex: '#c62f1f', digit: 2, mult: 100, tol: 2 },
  { name: 'Oranye', hex: '#ff7a1a', digit: 3, mult: 1e3 },
  { name: 'Kuning', hex: '#f2c230', digit: 4, mult: 1e4 },
  { name: 'Hijau', hex: '#2f8f4e', digit: 5, mult: 1e5, tol: 0.5 },
  { name: 'Biru', hex: '#2f5fc4', digit: 6, mult: 1e6, tol: 0.25 },
  { name: 'Ungu', hex: '#7a3fb0', digit: 7, mult: 1e7, tol: 0.1 },
  { name: 'Abu-abu', hex: '#8d8a85', digit: 8 },
  { name: 'Putih', hex: '#f7f5f0', digit: 9 },
  { name: 'Emas', hex: '#c9a24a', mult: 0.1, tol: 5 },
  { name: 'Perak', hex: '#b9bcbf', mult: 0.01, tol: 10 }
];
const nf = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
export function fmtOhm(v: number) {
  if (!isFinite(v)) return '—';
  if (v >= 1e6) return `${nf.format(v / 1e6)} MΩ`;
  if (v >= 1e3) return `${nf.format(v / 1e3)} kΩ`;
  return `${nf.format(v)} Ω`;
}

function BandSelect({ label, value, options, onChange }: { label: string; value: string; options: Band[]; onChange: (v: string) => void }) {
  const cur = options.find((o) => o.name === value)!;
  return (
    <label className="grid gap-1 text-[13px]">
      <span className="text-stone">{label}</span>
      <span className="relative flex h-10 items-center rounded-full bg-paper pl-9 pr-3 ring-1 ring-line focus-within:ring-2 focus-within:ring-orange">
        <span className="absolute left-3 h-4 w-4 rounded-full ring-1 ring-black/10" style={{ background: cur.hex }} />
        <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full appearance-none bg-transparent text-[14px] outline-none">
          {options.map((o) => (
            <option key={o.name} value={o.name}>
              {o.name}
            </option>
          ))}
        </select>
      </span>
    </label>
  );
}

export function ResistorTool() {
  const digits = BANDS.filter((b) => b.digit !== undefined);
  const mults = BANDS.filter((b) => b.mult !== undefined);
  const tols = BANDS.filter((b) => b.tol !== undefined);
  const [b1, setB1] = useState('Kuning');
  const [b2, setB2] = useState('Ungu');
  const [m, setM] = useState('Merah');
  const [t, setT] = useState('Emas');
  const get = (n: string) => BANDS.find((b) => b.name === n)!;
  const value = ((get(b1).digit ?? 0) * 10 + (get(b2).digit ?? 0)) * (get(m).mult ?? 1);
  const tol = get(t).tol ?? 5;
  const bands = [b1, b2, m, t].map(get);

  return (
    <div>
      <div className="grid aspect-[4/3] w-full place-items-center rounded-[8px] bg-[#fbfaf7]">
        <svg viewBox="0 0 300 120" className="w-[88%]" aria-hidden="true">
          <line x1="0" y1="60" x2="300" y2="60" stroke="#9a968f" strokeWidth="5" strokeLinecap="round" />
          <path d="M70 30Q70 22 82 22H102Q110 22 116 28H184Q190 22 198 22H218Q230 22 230 30V90Q230 98 218 98H198Q190 98 184 92H116Q110 98 102 98H82Q70 98 70 90Z" fill="#e8d6b6" stroke="#cdb994" strokeWidth="1.5" />
          {bands.map((b, i) => (
            <motion.rect
              key={i}
              x={[88, 112, 140, 200][i]}
              y={i === 0 || i === 3 ? 22 : 28}
              width="12"
              height={i === 0 || i === 3 ? 76 : 64}
              rx="2"
              animate={{ fill: b.hex }}
              transition={{ duration: 0.35 }}
            />
          ))}
        </svg>
      </div>
      <p className="mt-4 text-[clamp(26px,2.4vw,32px)] font-medium tracking-[-.03em]">
        {fmtOhm(value)} <span className="text-[16px] font-normal text-stone">±{nf.format(tol)}%</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <BandSelect label="Gelang 1" value={b1} options={digits.filter((d) => d.digit !== 0)} onChange={setB1} />
        <BandSelect label="Gelang 2" value={b2} options={digits} onChange={setB2} />
        <BandSelect label="Pengali" value={m} options={mults} onChange={setM} />
        <BandSelect label="Toleransi" value={t} options={tols} onChange={setT} />
      </div>
    </div>
  );
}

/* ---------- Kalkulator hukum Ohm dengan animasi arus ---------- */
type Mode = 'V' | 'I' | 'R';
export function OhmTool() {
  const [mode, setMode] = useState<Mode>('I');
  const [V, setV] = useState(9);
  const [I, setI] = useState(20); // mA
  const [R, setR] = useState(470);
  const res = useMemo(() => {
    const v = mode === 'V' ? (I / 1000) * R : V;
    const i = mode === 'I' ? (R > 0 ? (V / R) * 1000 : NaN) : I;
    const r = mode === 'R' ? (I > 0 ? V / (I / 1000) : NaN) : R;
    return { v, i, r, p: v * (i / 1000) };
  }, [mode, V, I, R]);
  const speed = isFinite(res.i) && res.i > 0 ? Math.max(0.35, Math.min(6, 40 / res.i)) : 0;

  const field = (k: Mode, label: string, unit: string, val: number, set: (n: number) => void) => (
    <label className="grid gap-1 text-[13px]">
      <span className="text-stone">{label}</span>
      {mode === k ? (
        <span className="flex h-10 items-center rounded-full bg-ink px-4 text-[14px] tabular-nums text-paper">
          {k === 'R' ? fmtOhm(res.r) : `${nf.format(k === 'V' ? res.v : res.i)} ${unit}`}
        </span>
      ) : (
        <span className="flex h-10 items-center rounded-full bg-paper px-4 ring-1 ring-line focus-within:ring-2 focus-within:ring-orange">
          <input type="number" min={0} step="any" value={val} onChange={(e) => set(Math.max(0, +e.target.value))} className="w-full bg-transparent text-[16px] tabular-nums outline-none" />
          <span className="text-stone">{unit}</span>
        </span>
      )}
    </label>
  );

  return (
    <div>
      <div className="grid aspect-[4/3] w-full place-items-center rounded-[8px] bg-[#24221f]">
        <svg viewBox="0 0 300 200" className="w-[86%]" aria-hidden="true">
          <rect x="40" y="40" width="220" height="120" rx="10" fill="none" stroke="rgba(243,241,237,.25)" strokeWidth="3" />
          {speed > 0 && (
            <rect x="40" y="40" width="220" height="120" rx="10" fill="none" stroke="#ffb35c" strokeWidth="3" strokeDasharray="4 18" strokeLinecap="round" style={{ animation: `flow ${speed}s linear infinite` }} />
          )}
          <rect x="28" y="80" width="24" height="40" rx="3" fill="#24221f" />
          <line x1="22" y1="88" x2="58" y2="88" stroke="#f3f1ed" strokeWidth="4" />
          <line x1="30" y1="104" x2="50" y2="104" stroke="#f3f1ed" strokeWidth="4" />
          <text x="66" y="104" fill="#f3f1ed" fontSize="13" fontFamily="inherit">{nf.format(res.v)} V</text>
          <rect x="120" y="28" width="60" height="24" rx="4" fill="#24221f" stroke="#ff6a1f" strokeWidth="3" />
          <text x="150" y="76" textAnchor="middle" fill="#f3f1ed" fontSize="13" fontFamily="inherit">{fmtOhm(res.r)}</text>
          <text x="150" y="186" textAnchor="middle" fill="#ffb35c" fontSize="13" fontFamily="inherit">{isFinite(res.i) ? `${nf.format(res.i)} mA` : 'arus tidak terhitung'}</text>
        </svg>
      </div>
      <div className="mt-4 flex gap-1 rounded-full bg-paper p-1 ring-1 ring-line" role="group" aria-label="Pilih yang dihitung">
        {(['V', 'I', 'R'] as Mode[]).map((k) => (
          <button key={k} onClick={() => setMode(k)} aria-pressed={mode === k} className="relative h-8 flex-1 rounded-full text-[13px]">
            {mode === k && <motion.span layoutId="ohmpill" className="g-filament absolute inset-0 rounded-full" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className={`relative ${mode === k ? 'text-paper' : 'text-stone'}`}>Hitung {k === 'V' ? 'tegangan' : k === 'I' ? 'arus' : 'hambatan'}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {field('V', 'Tegangan', 'V', V, setV)}
        {field('I', 'Arus', 'mA', I, setI)}
        {field('R', 'Hambatan', 'Ω', R, setR)}
      </div>
      <p className="mt-3 text-[13px] text-stone">
        Daya: <span className="tabular-nums text-ink">{isFinite(res.p) ? `${nf.format(res.p * 1000)} mW` : '—'}</span>
      </p>
    </div>
  );
}
