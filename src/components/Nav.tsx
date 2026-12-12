import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { site } from '../content';
import { lockScroll, scrollToId } from '../lib/smooth';
import { useClock, useReady } from './ui';
import { openPalette } from './Palette';
import { Search } from 'lucide-react';

const links = [
  { id: 'karya', label: 'Karya' },
  { id: 'pengalaman', label: 'Pengalaman' },
  { id: 'tentang', label: 'Tentang' },
  { id: 'playlist', label: 'Playlist' },
  { id: 'kontak', label: 'Kontak' }
];

export default function Nav() {
  const ready = useReady();
  const time = useClock(site.timeZone);
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const f = () => {
      setScrolled(window.scrollY > 24);
      // warna nav mengikuti bagian yang ada tepat di bawahnya
      const els = document.elementsFromPoint(window.innerWidth / 2, 40);
      const sec = els.map((el) => (el as HTMLElement).closest?.('section')).find(Boolean) as HTMLElement | undefined;
      setDark(sec?.getAttribute('data-tone') === 'dark');
    };
    f();
    window.addEventListener('scroll', f, { passive: true });
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', f);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    lockScroll(open);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  const go = (id: string) => {
    const wasOpen = open;
    setOpen(false);
    setTimeout(() => scrollToId(id), wasOpen ? 300 : 0);
  };
  const onDark = dark && !open;

  return (
    <>
      <motion.header
        className={`fixed inset-x-0 top-0 z-50 px-3 transition-colors duration-300 ${onDark ? 'text-paper' : 'text-ink'}`}
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ duration: 0.8, delay: 0.4 }}
      >
        <div
          className={`mx-auto flex items-center gap-6 text-[15px] transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
            scrolled && !open
              ? `mt-3 h-12 max-w-[720px] rounded-full border px-5 shadow-[0_10px_30px_-18px_rgba(28,27,25,.35)] backdrop-blur-md ${onDark ? 'border-paper/15 bg-ink/75' : 'border-line bg-paper/80'}`
              : 'mt-0 h-16 max-w-[1280px] rounded-none border border-transparent px-[clamp(8px,3.4vw,36px)]'
          }`}
        >
          <button onClick={() => go('top')} className="mr-auto font-semibold tracking-tight" aria-label="Kembali ke atas">
            {scrolled && !open ? site.shortName : site.name}
          </button>
          <nav aria-label="Navigasi utama" className="hidden md:block">
            <ul className={`flex transition-all duration-500 ${scrolled ? 'gap-5' : 'gap-6'}`}>
              {links.map((l) => (
                <li key={l.id}>
                  <button onClick={() => go(l.id)} className={`relative py-2 transition-opacity ${active === l.id ? 'opacity-100' : 'opacity-55 hover:opacity-100'}`}>
                    {l.label}
                    {active === l.id && <motion.span layoutId="navline" className="absolute inset-x-0 bottom-1 h-px bg-current" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          {!scrolled && <span className="hidden tabular-nums opacity-55 xl:inline">Sleman {time}</span>}
          <button onClick={openPalette} className="flex h-9 items-center gap-2 rounded-full px-3 text-[13px] opacity-70 border border-[color-mix(in_srgb,currentColor_28%,transparent)] transition-opacity hover:opacity-100" aria-label="Buka palet perintah">
            <Search size={14} />
            <span className="hidden sm:inline">Cari</span>
            <kbd className="hidden font-sans text-[11px] opacity-60 lg:inline">Ctrl K</kbd>
          </button>
          <button className="h-11 md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu">
            {open ? 'Tutup' : 'Menu'}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="fixed inset-0 z-40 flex flex-col justify-end bg-paper px-5 pb-10 text-ink"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ul>
              {links.map((l, i) => (
                <li key={l.id} className="overflow-hidden border-t border-line">
                  <motion.button
                    onClick={() => go(l.id)}
                    className="block w-full py-3 text-left text-[40px] font-medium tracking-[-.03em]"
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.05 + i * 0.04 }}
                  >
                    {l.label}
                  </motion.button>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] text-stone">
              {site.status}, Sleman {time}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
