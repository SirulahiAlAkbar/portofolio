import { useState } from 'react';
import { site } from '../content';
import { Magnetic, Placeholder, useClock } from '../components/ui';
import ProximityText from '../components/ProximityText';
import { scrollToId } from '../lib/smooth';

export default function Contact() {
  const time = useClock(site.timeZone);
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
    setTimeout(() => setCopied('idle'), 2200);
  };

  return (
    <section id="kontak" data-tone="dark" className="g-ember grain relative overflow-hidden text-paper">
      <div className="wrap relative pt-[clamp(90px,12vw,160px)]">
        <h2 className="sr-only">Ayo ngobrol. Let's create something meaningful.</h2>
        <div aria-hidden="true" className="select-none">
          <p className="giant text-[clamp(96px,21vw,330px)]">Ayo</p>
          <p className="giant -mt-[.06em] text-right text-[clamp(96px,21vw,330px)]">Ngobrol</p>
        </div>
        <p className="mt-8 max-w-[34ch] text-[clamp(18px,1.6vw,22px)] leading-snug text-paper/80">
          <ProximityText text="Let's create something meaningful." min={400} max={800} radius={220} />
        </p>

        <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-6">
          <Magnetic strength={0.3}>
            <a href={`mailto:${site.email}`} className="group relative inline-flex h-14 items-center overflow-hidden rounded-full bg-paper px-7 text-[16px] font-medium text-ink" data-cursor="Tulis email">
              <span className="absolute inset-0 translate-y-full rounded-full g-filament transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
              <span className="relative">{site.email}</span>
            </a>
          </Magnetic>
          <button onClick={copy} className="link-wipe h-11 text-[15px] text-paper/70 hover:text-paper">
            {copied === 'ok' ? 'Email disalin' : copied === 'fail' ? 'Gagal menyalin, salin dari teks di tombol' : 'Salin email'}
          </button>
        </div>

        <ul className="mt-20 flex flex-wrap gap-x-10 border-t border-paper/15 pt-2">
          {site.socials.map((s) =>
            s.url ? (
              <li key={s.label}>
                <a href={s.url} className="group flex h-14 items-center text-[17px]">
                  <span className="link-wipe transition-colors group-hover:text-orange">{s.label}</span>
                </a>
              </li>
            ) : (
              <li key={s.label} className="flex h-14 items-center empty:hidden">
                <Placeholder label={`tautan ${s.label}`} />
              </li>
            )
          )}
        </ul>

        <footer className="flex flex-wrap items-center justify-between gap-4 py-8 text-[14px] text-paper/50">
          <span>© 2026 {site.name}</span>
          <span className="tabular-nums">
            {site.location}, {time} WIB
          </span>
          <button onClick={() => scrollToId('top')} className="link-wipe h-11 text-paper/80">
            Kembali ke atas
          </button>
        </footer>
      </div>
    </section>
  );
}
