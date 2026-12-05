import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import { useContent } from '../../i18n'
import { lockScroll } from '../../animations/gsapConfig'
import styles from './ProjectDetail.module.css'

const EASE = [0.76, 0, 0.24, 1]
const OUT = [0.22, 1, 0.36, 1]

/** Full-screen case-study view. Framer Motion owns its mount/unmount choreography. */
export default function ProjectDetail({ index, onClose, onNext }) {
  const { projects, ui } = useContent()
  const t = ui.projects
  const p = projects[index]
  const next = projects[(index + 1) % projects.length]
  const closeBtn = useRef(null)
  const panel = useRef(null)
  // Hanya tautan yang URL-nya terisi yang ditampilkan.
  const linkList = [
    [t.github, p.links?.github],
    [t.demo, p.links?.demo],
  ].filter(([, href]) => href)

  useEffect(() => {
    const prev = document.activeElement
    lockScroll(true)
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      // simple focus trap
      if (e.key === 'Tab') {
        const f = panel.current.querySelectorAll('button, a[href]')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus())
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      prev?.focus?.({ preventScroll: true })
    }
  }, [onClose])

  useEffect(() => {
    panel.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [index])

  return (
    <motion.div
      ref={panel}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-title"
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: 0.95, ease: EASE }}
      data-lenis-prevent
    >
      <div className={styles.bar}>
        <span className="mono">
          {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} — {t.detail}
        </span>
        <button ref={closeBtn} className={styles.close} onClick={onClose} data-cursor="close" aria-label={t.closeAria}>
          <span className="mono">{t.close}</span>
          <X size={18} strokeWidth={1.6} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={p.id}
          className={styles.article}
          initial="hidden"
          animate="show"
          exit="leave"
          variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.35 } }, leave: { opacity: 0, transition: { duration: 0.3 } } }}
        >
          <header className={styles.head}>
            <div className={styles.titleMask}>
              <motion.h3
                id="project-title"
                className={styles.title}
                variants={{ hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 1.1, ease: OUT } } }}
              >
                {p.title}
              </motion.h3>
            </div>
            <motion.dl className={styles.meta} variants={fade}>
              {[
                [t.meta.platform, p.platform],
                [t.meta.category, p.category],
                [t.meta.year, p.year],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="mono">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </motion.dl>
          </header>

          <motion.figure
            className={styles.figure}
            variants={{
              hidden: { clipPath: 'inset(12% 12% 12% 12% round 2rem)' },
              show: { clipPath: 'inset(0% 0% 0% 0% round 0.6rem)', transition: { duration: 1.3, ease: EASE } },
            }}
          >
            <motion.img
              src={p.image}
              alt={`${p.title} — ${t.imageAlt}`}
              width="1200"
              height="900"
              variants={{ hidden: { scale: 1.25 }, show: { scale: 1, transition: { duration: 1.6, ease: OUT } } }}
            />
          </motion.figure>

          <div className={styles.body}>
            <motion.p className={styles.summary} variants={fade}>
              {p.summary}
            </motion.p>
            <motion.ul className={styles.details} variants={fade}>
              {p.details.map((d, i) => (
                <li key={i}>
                  <span className="mono accent">{String(i + 1).padStart(2, '0')}</span>
                  {d}
                </li>
              ))}
            </motion.ul>
            <motion.div className={styles.links} variants={fade}>
              {linkList.length ? (
                linkList.map(([label, href]) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer" className={styles.link}>
                    <span className="mono">{label}</span>
                    <ArrowUpRight size={16} strokeWidth={1.6} />
                  </a>
                ))
              ) : (
                <span className={`mono ${styles.linksEmpty}`}>{t.linksSoon}</span>
              )}
            </motion.div>
          </div>

          <motion.button className={styles.next} onClick={onNext} variants={fade} data-cursor="view">
            <span className="mono">{t.next}</span>
            <span className={styles.nextTitle}>
              {next.title}
              <ArrowRight size={40} strokeWidth={1.2} />
            </span>
          </motion.button>
        </motion.article>
      </AnimatePresence>
    </motion.div>
  )
}

const fade = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: OUT } },
}
