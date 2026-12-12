import { useState } from 'react';
import { soundtrack } from '../content';
import { Placeholder, SecHead, SHOW_PLACEHOLDERS } from '../components/ui';

const playlistId = (url: string) => url.match(/playlist\/([A-Za-z0-9]+)/)?.[1] ?? '';

export default function Soundtrack() {
  const id = playlistId(soundtrack.spotifyUrl);
  const [hot, setHot] = useState(false);
  const bars = Array.from({ length: 56 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.75);

  return (
    <section id="playlist" data-tone="dark" className="g-filament grain relative overflow-hidden text-paper">
      <div className="wrap relative">
      <div className="sec !border-t-0">
        <SecHead squiggle="#ffe6c7" title="Soundtrack" note={soundtrack.note || 'The soundtrack of my creative mind: lagu yang sering saya putar sambil merakit dan belajar.'} />
        <div onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)}>
          <div className="wave flex h-16 items-end gap-[3px]" aria-hidden="true">
            {bars.map((b, i) => (
              <i
                key={i}
                className={`block flex-1 rounded-[1px] transition-colors duration-500 ${hot ? 'bg-glow' : 'bg-paper/80'}`}
                style={{ height: `${(hot ? 100 : 45) * b}%`, animationDelay: `${-i * 0.07}s`, animationDuration: `${0.7 + (i % 5) * 0.12}s`, transition: 'height .6s cubic-bezier(.22,1,.36,1), background-color .4s' }}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-baseline justify-between gap-3 border-t border-paper/50 pt-5">
            <p className="text-[22px] font-medium tracking-[-.02em]">{soundtrack.title || (SHOW_PLACEHOLDERS ? <Placeholder label="judul playlist" /> : 'Playlist')}</p>
            {id && (
              <a className="link-wipe text-[15px]" href={soundtrack.spotifyUrl}>
                Buka di Spotify
              </a>
            )}
          </div>

          <div className="mt-6">
            {id ? (
              <iframe
                title={`Playlist Spotify ${soundtrack.title}`}
                src={`https://open.spotify.com/embed/playlist/${id}?utm_source=generator&theme=0`}
                width="100%"
                height="380"
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                className="rounded-[12px] border-0"
              />
            ) : (
              <div className="grid min-h-[180px] place-items-center rounded-[10px] border border-dashed border-paper/40 px-6 text-center text-[15px] text-paper/80">
                <p className="max-w-[40ch]">Playlist Spotify segera hadir di sini.</p>
                <Placeholder label="isi soundtrack.spotifyUrl di src/content.ts" />
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
