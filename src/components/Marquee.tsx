import { projects } from '../content';

/* Pita teks berjalan di bawah hero: kategori dan nama proyek. */
const words = ['Arduino', ...projects.map((p) => p.title.split(' ')[0]), 'Elektro', 'UGM'];

export default function Marquee() {
  const row = (hidden: boolean) =>
    words.map((w, i) => (
      <span key={`${hidden}-${i}`} className="flex items-center" aria-hidden={hidden || undefined}>
        <span className={`marquee-word text-[clamp(56px,8vw,120px)] ${i % 2 ? 'outline' : ''}`}>{w}</span>
        <span className="mx-[.35em] text-[clamp(28px,3.5vw,52px)] text-orange" aria-hidden="true">
          ✶
        </span>
      </span>
    ));
  return (
    <section aria-label="Topik" data-tone="dark" className="overflow-hidden border-y border-paper/10 bg-ink py-[clamp(18px,2.4vw,32px)] text-paper">
      <div className="marquee">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
