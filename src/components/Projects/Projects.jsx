import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useContent } from '../../i18n'
import { gsap, useGSAP } from '../../animations/gsapConfig'
import { maskReveal, revealLines } from '../../animations/transitions'
import { useAppState } from '../../hooks/useAppState'
import SplitText from '../SplitText/SplitText'
import ProjectDetail from './ProjectDetail'
import styles from './Projects.module.css'

const EASE = [0.76, 0, 0.24, 1]

/** Each project has its own reveal for the floating preview. */
const PREVIEW_VARIANTS = {
  wipe: {
    initial: { clipPath: 'inset(100% 0% 0% 0%)' },
    animate: { clipPath: 'inset(0% 0% 0% 0%)' },
    exit: { clipPath: 'inset(0% 0% 100% 0%)' },
  },
  iris: {
    initial: { clipPath: 'circle(0% at 50% 50%)' },
    animate: { clipPath: 'circle(75% at 50% 50%)' },
    exit: { clipPath: 'circle(0% at 50% 50%)' },
  },
  split: {
    initial: { clipPath: 'inset(0% 50% 0% 50%)' },
    animate: { clipPath: 'inset(0% 0% 0% 0%)' },
    exit: { clipPath: 'inset(50% 0% 50% 0%)' },
  },
  tilt: {
    initial: { opacity: 0, rotate: -14, scale: 0.6 },
    animate: { opacity: 1, rotate: -4, scale: 1 },
    exit: { opacity: 0, rotate: 8, scale: 0.7 },
  },
}

export default function Projects() {
  const { reduced, touch } = useAppState()
  const { projects, sections, ui } = useContent()
  const t = ui.projects
  const root = useRef(null)
  const preview = useRef(null)
  const list = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [openIndex, setOpenIndex] = useState(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      revealLines(q('[data-title]')[0], { reduced })
      // rows draw their rule line, then the content rises
      q('[data-row]').forEach((row) => {
        if (reduced) return
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: 'top 90%', once: true } })
          .fromTo(row.querySelector('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: 'expo.inOut' })
          .fromTo(row.querySelectorAll('[data-cell]'), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 1 }, 0.3)
      })
      q('[data-thumb]').forEach((el, i) => maskReveal(el, { from: i % 2 ? 'left' : 'bottom', reduced }))
    },
    { scope: root, dependencies: [reduced, touch] },
  )

  // Floating preview follows the cursor with a little lag + velocity tilt
  useEffect(() => {
    if (touch) return
    const el = preview.current
    const xTo = gsap.quickTo(el, 'x', { duration: 0.65, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.65, ease: 'power3' })
    const rTo = gsap.quickTo(el, 'rotation', { duration: 0.8, ease: 'power3' })
    let lastX = 0
    let lastY = 0
    const onMove = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
      rTo(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.35))
      lastX = e.clientX
      lastY = e.clientY
    }
    // Smooth-scrolling can carry the list away from a still cursor — hide the preview then
    const onScroll = () => {
      const r = list.current?.getBoundingClientRect()
      if (r && (lastY < r.top || lastY > r.bottom || lastX < r.left || lastX > r.right)) setHovered(null)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [touch])

  const current = hovered !== null ? projects[hovered] : null

  return (
    <section id="work" ref={root} className={styles.section}>
      <header className={styles.head}>
        <span className="section-label">03 — {sections[2].label}</span>
        <SplitText
          as="h2"
          data-title
          className={styles.title}
          lines={[
            t.title[0],
            <>
              <span className="serif accent">{t.title[1]}</span>
              <sup className={styles.count}>({String(projects.length).padStart(2, '0')})</sup>
            </>,
          ]}
        />
        <p className={styles.note}>
          {t.note}
        </p>
      </header>

      <ol ref={list} className={styles.list} onPointerLeave={() => setHovered(null)}>
        {projects.map((p, i) => (
          <li key={p.id} data-row className={styles.item}>
            <span className={styles.rule} data-rule />
            <button
              className={styles.row}
              data-hover={p.hover}
              data-dim={hovered !== null && hovered !== i}
              onClick={() => setOpenIndex(i)}
              onPointerEnter={() => !touch && setHovered(i)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHovered(i)}
              onBlur={() => setHovered(null)}
              data-cursor="view"
              aria-label={`${t.open}: ${p.title}`}
            >
              <span className={`${styles.cell} ${styles.index} mono`} data-cell>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className={`${styles.cell} ${styles.name}`} data-cell>
                <span className={styles.roll}>
                  <span>{p.title}</span>
                  <span aria-hidden="true" className="serif">
                    {p.title}
                  </span>
                </span>
              </span>
              <span className={`${styles.cell} ${styles.cat} mono`} data-cell>
                {p.category}
              </span>
              <span className={`${styles.cell} ${styles.year} mono`} data-cell>
                {p.year}
              </span>
              <span className={`${styles.cell} ${styles.arrow}`} data-cell>
                <ArrowUpRight size={28} strokeWidth={1.4} />
              </span>
              {touch && (
                <span className={styles.thumb} data-thumb>
                  <img src={p.image} alt="" loading="lazy" width="1200" height="900" />
                </span>
              )}
            </button>
          </li>
        ))}
      </ol>

      {!touch && (
        <div ref={preview} className={styles.preview} aria-hidden="true">
          <AnimatePresence mode="popLayout">
            {current && (
              <motion.figure
                key={current.id}
                className={styles.previewFrame}
                variants={PREVIEW_VARIANTS[current.hover]}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.7, ease: EASE }}
              >
                <motion.img
                  src={current.image}
                  alt=""
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                />
                <figcaption className="mono">{current.platform}</figcaption>
              </motion.figure>
            )}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {openIndex !== null && (
          <ProjectDetail
            key="detail"
            index={openIndex}
            onClose={() => setOpenIndex(null)}
            onNext={() => setOpenIndex((i) => (i + 1) % projects.length)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
