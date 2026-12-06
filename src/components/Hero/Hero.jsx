import { useRef } from 'react'
import { useContent } from '../../i18n'
import { gsap, useGSAP, EASE } from '../../animations/gsapConfig'
import { useAppState } from '../../hooks/useAppState'
import SplitText from '../SplitText/SplitText'
import ScrollIndicator from '../ScrollIndicator/ScrollIndicator'
import styles from './Hero.module.css'

export default function Hero() {
  const { ready, reduced } = useAppState()
  const { hero, site } = useContent()
  const root = useRef(null)

  // Entrance on load
  useGSAP(
    () => {
      if (!ready) return
      const tl = gsap.timeline({ defaults: { ease: EASE.out } })
      if (reduced) {
        tl.set(['.line-inner', '[data-fade]'], { yPercent: 0, y: 0, opacity: 1 })
        return
      }
      tl.fromTo('.line-inner', { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.11 }, 0.1)
        .fromTo('[data-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
        .fromTo('[data-rule]', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: EASE.inOut }, 0.2)
    },
    { scope: root, dependencies: [ready, reduced] },
  )

  const lines = [
    <span data-line="0" className={styles.l0}>{hero.lines[0]}</span>,
    <span data-line="1" className={`${styles.l1} serif accent`}>{hero.lines[1]}</span>,
    <span data-line="2" className={styles.l2}>{hero.lines[2]}</span>,
  ]

  return (
    <section id="hero" ref={root} className={styles.hero}>
      <div className={styles.top}>
        <span className="mono" data-fade>
          {site.name}
        </span>
        <span className={`mono ${styles.kicker}`} data-fade>
          {hero.kicker}
        </span>
        <span className="mono" data-fade>
          {site.role}
        </span>
      </div>

      <h1 className={styles.headline} aria-label={`${site.name} — ${hero.lines.join(' ')}`}>
        <SplitText as="span" lines={lines} aria-hidden="true" lineClassName={styles.lineMask} />
      </h1>

      <div className={styles.rule} data-rule />

      <div className={styles.bottom}>
        <div data-fade>
          <ScrollIndicator target="#about" />
        </div>
        <p className={styles.intro} data-fade>
          {hero.intro}
        </p>
      </div>
    </section>
  )
}
