import { useRef } from 'react'
import { useContent } from '../../i18n'
import { gsap, useGSAP } from '../../animations/gsapConfig'
import { revealLines, staggerIn } from '../../animations/transitions'
import { useAppState } from '../../hooks/useAppState'
import SplitText from '../SplitText/SplitText'
import Glyph from './Glyph'
import styles from './Skills.module.css'

export default function Skills() {
  const { reduced } = useAppState()
  const { skills, sections, ui } = useContent()
  const t = ui.skills
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      revealLines(q('[data-title]')[0], { reduced })
      q('[data-panel]').forEach((panel) => staggerIn(panel.querySelectorAll('[data-item]'), panel, { reduced }))
    },
    { scope: root, dependencies: [reduced] },
  )

  return (
    <section id="skills" ref={root} className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.track}>
          <header className={styles.intro}>
            <span className="section-label">04 — {sections[3].label}</span>
            <SplitText as="h2" data-title className={styles.title} lines={[t.title[0], <span className="serif accent">{t.title[1]}</span>]} />
            <p className={styles.lede}>
              {t.lede}
            </p>
          </header>

          {skills.map((s) => (
            <article key={s.index} className={styles.panel} data-panel>
              <div className={styles.panelTop}>
                <span className={styles.num}>{s.index}</span>
                <Glyph type={s.glyph} />
              </div>
              <h3 className={styles.panelTitle}>{s.title}</h3>
              <p className={styles.blurb}>{s.blurb}</p>
              <ul className={styles.items}>
                {s.items.map((item) => (
                  <li key={item} data-item>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

    </section>
  )
}
