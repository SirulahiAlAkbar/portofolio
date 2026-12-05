import { useRef } from 'react'
import { ArrowUp } from 'lucide-react'
import { useContent } from '../../i18n'
import { gsap, useGSAP, scrollToTarget } from '../../animations/gsapConfig'
import { useAppState } from '../../hooks/useAppState'
import MagneticButton from '../MagneticButton/MagneticButton'
import styles from './Footer.module.css'

export default function Footer() {
  const { reduced } = useAppState()
  const { sections, site, ui } = useContent()
  const t = ui.footer
  const root = useRef(null)
  const letters = site.footerMark.split('')

  useGSAP(
    () => {
      if (reduced) return
      const q = gsap.utils.selector(root)
      gsap.fromTo(
        q('[data-letter]'),
        { yPercent: 100 },
        {
          yPercent: 0,
          stagger: { each: 0.04, from: 'center' },
          duration: 1.3,
          ease: 'expo.out',
          scrollTrigger: { trigger: q('[data-mark]')[0], start: 'top 95%', once: true },
        },
      )
    },
    { scope: root, dependencies: [reduced] },
  )

  const go = (id) => (e) => {
    e.preventDefault()
    scrollToTarget(`#${id}`)
  }

  return (
    <footer ref={root} className={styles.footer}>
      <div className={styles.top}>
        <nav aria-label={t.navAria} className={styles.col}>
          <span className="mono">{t.nav}</span>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={go(s.id)} className={styles.link}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.col}>
          <span className="mono">{t.social}</span>
          <ul>
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className={styles.link}>
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${styles.col} ${styles.colRight}`}>
          <MagneticButton variant="light" onClick={() => scrollToTarget(0)} aria-label={t.top}>
            {t.top} <ArrowUp size={16} strokeWidth={1.6} />
          </MagneticButton>
        </div>
      </div>

      <div className={styles.mark} data-mark aria-hidden="true">
        {letters.map((l, i) => (
          <span key={i} className={styles.letterMask}>
            <span data-letter className={l === ' ' ? styles.space : undefined}>
              {l === ' ' ? ' ' : l}
            </span>
          </span>
        ))}
        <span className={styles.markDot} />
      </div>

      <div className={styles.bottom}>
        <span className="mono">© {new Date().getFullYear()} {site.name}</span>
        <span className="mono">{t.built}</span>
        <span className="mono">{site.location}</span>
      </div>
    </footer>
  )
}
