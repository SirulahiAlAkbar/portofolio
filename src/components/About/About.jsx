import { useRef } from 'react'
import { useContent } from '../../i18n'
import { gsap, useGSAP } from '../../animations/gsapConfig'
import { maskReveal, parallax, staggerIn } from '../../animations/transitions'
import { useAppState } from '../../hooks/useAppState'
import styles from './About.module.css'

/**
 * Pecah statement menjadi kata untuk efek "menyala satu per satu".
 * - Bahasa berspasi: dipisah per spasi.
 * - Bahasa tanpa spasi (Jepang): dipisah per "|" dan tanpa pemisah.
 * Kata di dalam {kurung kurawal} diberi gaya serif aksen.
 */
function parseStatement(text) {
  const piped = text.includes('|')
  const parts = piped ? text.split('|') : text.split(' ')
  const words = []
  let hl = false
  for (const raw of parts) {
    let t = raw
    const open = t.startsWith('{')
    if (open) (hl = true), (t = t.slice(1))
    const close = t.endsWith('}')
    if (close) t = t.slice(0, -1)
    words.push({ text: t, hl })
    if (close) hl = false
  }
  return { words, sep: piped ? '' : ' ' }
}

export default function About() {
  const { reduced } = useAppState()
  const { about, site, sections } = useContent()
  const root = useRef(null)
  const { words, sep } = parseStatement(about.statement)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)

      // Statement: words light up one by one as you scroll through it
      if (reduced) gsap.set(q('[data-word]'), { opacity: 1 })
      else
        gsap.fromTo(
          q('[data-word]'),
          { opacity: 0.12 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: q('[data-statement]')[0], start: 'top 75%', end: 'bottom 45%', scrub: true },
          },
        )

      maskReveal(q('[data-mask]')[0], { from: 'bottom', reduced })
      parallax(q('[data-portrait-wrap]')[0], { speed: 0.08, reduced })
      parallax(q('[data-sticker]')[0], { speed: 0.4, reduced })
      staggerIn(q('[data-in]'), q('[data-body]')[0], { reduced })

      // Count-up stats
      q('[data-count]').forEach((el) => {
        const to = parseFloat(el.dataset.count)
        const obj = { v: reduced ? to : 0 }
        el.textContent = Math.round(obj.v)
        if (reduced) return
        gsap.to(obj, {
          v: to,
          duration: 2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => (el.textContent = Math.round(obj.v)),
        })
      })
    },
    // statement berganti saat bahasa berganti → animasi kata dipasang ulang
    { scope: root, dependencies: [reduced, about.statement], revertOnUpdate: true },
  )

  return (
    <section id="about" ref={root} className={styles.section}>
      <span className="section-label">02 — {sections[1].label}</span>

      <p className={styles.statement} data-statement>
        {words.map((w, i) => (
          <span key={i} data-word className={w.hl ? 'serif accent' : undefined}>
            {w.text}
            {sep}
          </span>
        ))}
      </p>

      <div className={styles.grid}>
        <div className={styles.portraitCol} data-portrait-wrap>
          <figure className={styles.portrait} data-mask>
            {/* TODO: ganti potret placeholder dengan foto Anda (lihat site.portrait di content.js) */}
            <img src={site.portrait} alt={about.portraitAlt} loading="lazy" width="800" height="1000" />
          </figure>
          <figcaption className={`mono ${styles.caption}`}>{about.figure} 03 — {site.name}, {site.location}</figcaption>
          <span className={styles.sticker} data-sticker aria-hidden="true">
            {about.sticker.map((line, i) => (
              <span key={i}>
                {i > 0 && <br />}
                {line}
              </span>
            ))}
          </span>
        </div>

        <div className={styles.body} data-body>
          {about.body.map((p, i) => (
            <p key={i} data-in className={i === 0 ? styles.lead : undefined}>
              {p}
            </p>
          ))}

          <dl className={styles.stats}>
            {about.stats.map((s) => (
              <div key={s.label} className={styles.stat} data-in>
                <dt className="mono">{s.label}</dt>
                <dd>
                  <span data-count={s.value}>{s.value}</span>
                  {s.suffix && <span className="accent">{s.suffix}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
