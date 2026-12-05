import { useRef } from 'react'
import { useContent } from '../../i18n'
import { gsap, ScrollTrigger, useGSAP } from '../../animations/gsapConfig'
import { revealLines, staggerIn } from '../../animations/transitions'
import { useAppState } from '../../hooks/useAppState'
import SplitText from '../SplitText/SplitText'
import Glyph from './Glyph'
import styles from './Skills.module.css'

export default function Skills() {
  const { reduced } = useAppState()
  const { skills, tools, sections, ui } = useContent()
  const t = ui.skills
  const root = useRef(null)
  const track = useRef(null)
  const marquee = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      revealLines(q('[data-title]')[0], { reduced })
      const mm = gsap.matchMedia()
      let onEnd = null

      // Desktop: pin the section and travel sideways through the disciplines
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const panels = q('[data-panel]')
        const distance = () => track.current.scrollWidth - window.innerWidth
        const tween = gsap.to(track.current, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: q('[data-pin]')[0],
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        })
        panels.forEach((panel) => {
          gsap.fromTo(
            panel.querySelectorAll('[data-item]'),
            { opacity: 0, x: 60 },
            {
              opacity: 1,
              x: 0,
              stagger: 0.05,
              ease: 'power3.out',
              // panels already on screen when the pin starts reveal on entry; the rest as they slide in
              scrollTrigger:
                panel.offsetLeft < window.innerWidth * 0.8
                  ? { trigger: root.current, start: 'top 40%', toggleActions: 'play none none reverse' }
                  : { trigger: panel, containerAnimation: tween, start: 'left 80%', toggleActions: 'play none none reverse' },
            },
          )
        })
      })

      // Tablet / mobile: simple vertical reveals
      mm.add('(max-width: 1023px), (prefers-reduced-motion: reduce)', () => {
        q('[data-panel]').forEach((panel) => staggerIn(panel.querySelectorAll('[data-item]'), panel, { reduced }))
      })

      // Tool marquee: speed + skew react to scroll velocity
      if (!reduced) {
        const row = marquee.current
        const loop = gsap.to(row, { xPercent: -50, ease: 'none', duration: 30, repeat: -1 })
        const skewTo = gsap.quickTo(row, 'skewX', { duration: 0.4, ease: 'power3' })
        ScrollTrigger.create({
          trigger: row,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (self) => {
            const v = self.getVelocity()
            loop.timeScale(1 + Math.min(Math.abs(v) / 300, 5))
            skewTo(gsap.utils.clamp(-12, 12, v / -200))
          },
          onLeave: () => loop.timeScale(1),
        })
        onEnd = () => {
          gsap.to(loop, { timeScale: 1, duration: 0.6 })
          skewTo(0)
        }
        ScrollTrigger.addEventListener('scrollEnd', onEnd)
      }

      return () => {
        mm.revert()
        if (onEnd) ScrollTrigger.removeEventListener('scrollEnd', onEnd)
      }
    },
    { scope: root, dependencies: [reduced] },
  )

  return (
    <section id="skills" ref={root} className={styles.section}>
      <div className={styles.pin} data-pin>
        <div ref={track} className={styles.track}>
          <header className={styles.intro}>
            <span className="section-label">05 — {sections[4].label}</span>
            <SplitText as="h2" data-title className={styles.title} lines={[t.title[0], <span className="serif accent">{t.title[1]}</span>]} />
            <p className={styles.lede}>
              {t.lede}
            </p>
            <span className={`mono ${styles.hint}`}>{t.hint}</span>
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

      <div className={styles.marqueeWrap} aria-label={t.marquee}>
        <div ref={marquee} className={styles.marquee}>
          {[0, 1].map((k) => (
            <span key={k} className={styles.marqueeSet} aria-hidden={k === 1}>
              {tools.map((t) => (
                <span key={t} className={styles.tool}>
                  {t}
                  <i className={styles.dot} />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
