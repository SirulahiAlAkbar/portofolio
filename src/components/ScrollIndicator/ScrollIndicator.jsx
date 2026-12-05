import { useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP, scrollToTarget } from '../../animations/gsapConfig'
import { useContent } from '../../i18n'
import styles from './ScrollIndicator.module.css'

const R = 46
const C = 2 * Math.PI * R

/**
 * Rotating type badge + a ring that fills with whole-page scroll progress.
 * Click (or Enter) travels to the next chapter.
 */
export default function ScrollIndicator({ target }) {
  const root = useRef(null)
  const t = useContent().ui.scroll

  useGSAP(
    () => {
      const ring = root.current.querySelector('[data-progress]')
      const st = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => gsap.set(ring, { strokeDashoffset: C * (1 - self.progress) }),
      })
      return () => st.kill()
    },
    { scope: root },
  )

  return (
    <button
      ref={root}
      className={styles.root}
      onClick={() => scrollToTarget(target)}
      aria-label={t.aria}
      data-cursor="link"
    >
      <svg viewBox="0 0 120 120" className={styles.svg} aria-hidden="true">
        <defs>
          <path id="scroll-circle" d="M60,60 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <circle cx="60" cy="60" r={R} className={styles.track} />
        <circle
          cx="60"
          cy="60"
          r={R}
          className={styles.progress}
          data-progress
          strokeDasharray={C}
          strokeDashoffset={C}
        />
        <g className={styles.spin}>
          <text className={styles.text}>
            <textPath href="#scroll-circle">{t.ring}</textPath>
          </text>
        </g>
      </svg>
      <span className={styles.arrow}>
        <ArrowDown size={18} strokeWidth={1.6} />
      </span>
    </button>
  )
}
