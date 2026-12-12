import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { site } from '../content';
import { lockScroll, scrollToId } from '../lib/smooth';

/* Palet perintah: Ctrl/⌘ + K atau tombol Cari di navigasi. */
type Item = { label: string; hint: string; run: () => void };

export const openPalette = () => window.dispatchEvent(new Event('palette:open'));

export default function Palette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const [toast, setToast] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const notify = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(''), 1800);
  };
  const lab = (tab: 'alat' | 'eksperimen') => {
    scrollToId('lab');
    window.dispatchEvent(new CustomEvent('lab:tab', { detail: tab }));
  };
  const items: Item[] = useMemo(
    () => [
      { label: 'Lihat karya', hint: 'Bagian', run: () => scrollToId('karya') },
      { label: 'Pengalaman organisasi', hint: 'Bagian', run: () => scrollToId('pengalaman') },
      { label: 'Tentang saya', hint: 'Bagian', run: () => scrollToId('tentang') },
      { label: 'Playlist', hint: 'Bagian', run: () => scrollToId('playlist') },
      { label: 'Kalkulator kode warna resistor', hint: 'Alat', run: () => lab('alat') },
      { label: 'Kalkulator hukum Ohm', hint: 'Alat', run: () => lab('alat') },
      { label: 'Osiloskop', hint: 'Alat', run: () => lab('alat') },
      { label: 'Langkah kuda catur', hint: 'Eksperimen', run: () => lab('eksperimen') },
      { label: 'Kanvas coret-coret', hint: 'Eksperimen', run: () => lab('eksperimen') },
      { label: 'Salin alamat email', hint: 'Aksi', run: () => navigator.clipboard?.writeText(site.email).then(() => notify('Email disalin'), () => notify('Gagal menyalin email')) },
      ...site.socials.filter((s) => s.url).map((s) => ({ label: `Buka ${s.label}`, hint: 'Tautan', run: () => window.open(s.url, '_blank', 'noopener') })),
      { label: 'Kontak', hint: 'Bagian', run: () => scrollToId('kontak') },
      { label: 'Kembali ke atas', hint: 'Bagian', run: () => scrollToId('top') }
    ],
    []
  );
  const list = items.filter((it) => it.label.toLowerCase().includes(q.toLowerCase().trim()));

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') setOpen(false);
    };
    const o = () => setOpen(true);
    window.addEventListener('keydown', key);
    window.addEventListener('palette:open', o);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('palette:open', o);
    };
  }, []);
  useEffect(() => {
    lockScroll(open);
    if (open) {
      setQ('');
      setI(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);

  const run = (it?: Item) => {
    if (!it) return;
    setOpen(false);
    setTimeout(it.run, 220);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[80] flex items-start justify-center bg-ink/30 px-4 pt-[14vh] backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Palet perintah"
              className="w-full max-w-[560px] overflow-hidden rounded-[16px] bg-paper shadow-[0_30px_80px_-20px_rgba(28,27,25,.5)] ring-1 ring-line"
              initial={{ y: -12, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -8, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-line px-4">
                <Search size={18} className="text-stone" />
                <input
                  ref={input}
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    setI(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(list.length - 1, v + 1)); }
                    if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
                    if (e.key === 'Enter') run(list[i]);
                  }}
                  placeholder="Cari bagian, alat, atau aksi"
                  className="h-14 w-full bg-transparent text-[16px] outline-none placeholder:text-stone"
                  aria-label="Cari"
                />
                <kbd className="rounded-md bg-paper2 px-2 py-1 text-[12px] text-stone">Esc</kbd>
              </div>
              <ul className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
                {list.length === 0 && <li className="px-3 py-6 text-center text-[14px] text-stone">Tidak ada hasil untuk "{q}"</li>}
                {list.map((it, k) => (
                  <li key={it.label}>
                    <button
                      onMouseEnter={() => setI(k)}
                      onClick={() => run(it)}
                      className={`relative flex h-11 w-full items-center justify-between rounded-[10px] px-3 text-left text-[15px] ${k === i ? 'text-ink' : 'text-ink/80'}`}
                    >
                      {k === i && <motion.span layoutId="palhl" className="absolute inset-0 rounded-[10px] bg-paper2" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                      <span className="relative">{it.label}</span>
                      <span className="relative text-[12px] text-stone">{it.hint}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div className="fixed bottom-6 left-1/2 z-[85] -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-[14px] text-paper" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
