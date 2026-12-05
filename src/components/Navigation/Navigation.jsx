import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sectionIds } from '../../data/content'
import { LANGS, useContent, useLang } from '../../i18n'
import { useActiveSection } from '../../hooks/useActiveSection'
import { useAppState } from '../../hooks/useAppState'
import { scrollToTarget, lockScroll } from '../../animations/gsapConfig'
import { useLocalTime } from '../../hooks/useLocalTime'
import styles from './Navigation.module.css'

const ids = sectionIds
const EASE = [0.22, 1, 0.36, 1]

export default function Navigation() {
  const { ready } = useAppState()
  const { sections, site, ui } = useContent()
  const { lang, setLang } = useLang()
  const t = ui.nav
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const time = useLocalTime(site.timezone)
  const activeIndex = Math.max(0, ids.indexOf(active))

  // Hide when scrolling down, reveal when scrolling up
  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (Math.abs(y - lastY) < 6) return
      setHidden(y > lastY && y > 200)
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!ready) return
    lockScroll(open)
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, ready])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    // wait for the overlay to start closing before travelling
    setTimeout(() => scrollToTarget(`#${id}`, { offset: 0 }), open ? 350 : 0)
  }

  return (
    <>
      <motion.header
        className={styles.bar}
        initial={{ y: '-110%' }}
        animate={{ y: ready && (!hidden || open) ? '0%' : '-110%' }}
        transition={{ duration: 0.8, ease: EASE, delay: ready && !hidden ? 0.15 : 0 }}
      >
        <a href="#hero" className={styles.logo} onClick={go('hero')} aria-label={`${site.name} — ${t.home}`}>
          <span className={styles.logoMark} />
          {site.shortName}
        </a>

        <div className={styles.indicator} aria-live="polite">
          <span className={styles.indexNum}>{String(activeIndex + 1).padStart(2, '0')}</span>
          <span className={styles.slash}>/</span>
          <span className={styles.labelMask}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={active}
                className={styles.label}
                initial={{ y: '100%' }}
                animate={{ y: '0%' }}
                exit={{ y: '-100%' }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                {sections[activeIndex].label}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className={styles.progress}>
            {ids.map((id, i) => (
              <span key={id} className={styles.tick} data-on={i <= activeIndex} />
            ))}
          </span>
        </div>

        <div className={styles.right}>
          <div className={styles.langs} role="group" aria-label={t.language}>
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                lang={l.code}
                className={styles.langBtn}
                aria-pressed={lang === l.code}
                aria-label={l.name}
                title={l.name}
                onClick={() => setLang(l.code)}
              >
                {l.short}
              </button>
            ))}
          </div>
          <span className={styles.time}>
            {site.location.split(',')[0]} {time}
          </span>
          <button
            className={styles.menuBtn}
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            data-cursor="link"
          >
            <span className={styles.menuText} data-open={open}>
              <span>{t.menu}</span>
              <span>{t.close}</span>
            </span>
            <span className={styles.burger} data-open={open}>
              <i />
              <i />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            className={styles.overlay}
            aria-label={t.main}
            initial={{ clipPath: 'circle(0% at 96% 4%)' }}
            animate={{ clipPath: 'circle(150% at 96% 4%)' }}
            exit={{ clipPath: 'circle(0% at 96% 4%)' }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <ol className={styles.links}>
              {sections.map((s, i) => (
                <li key={s.id} className={styles.linkItem}>
                  <span className={styles.linkMask}>
                    <motion.a
                      href={`#${s.id}`}
                      onClick={go(s.id)}
                      className={styles.link}
                      data-active={active === s.id}
                      initial={{ y: '110%' }}
                      animate={{ y: '0%' }}
                      exit={{ y: '110%', transition: { duration: 0.35, ease: EASE } }}
                      transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.05 }}
                    >
                      <span className={styles.linkNum}>{String(i + 1).padStart(2, '0')}</span>
                      <span className={styles.linkText}>{s.label}</span>
                    </motion.a>
                  </span>
                </li>
              ))}
            </ol>

            <motion.div
              className={styles.menuFoot}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: 0.65, duration: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <a href={`mailto:${site.email}`} className={styles.footLink}>
                {site.email}
              </a>
              <ul className={styles.socials}>
                {site.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer" className={styles.footLink}>
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
