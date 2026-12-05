import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useContent } from '../../i18n'
import { gsap, useGSAP } from '../../animations/gsapConfig'
import { revealLines, staggerIn } from '../../animations/transitions'
import { useAppState } from '../../hooks/useAppState'
import { useLocalTime } from '../../hooks/useLocalTime'
import SplitText from '../SplitText/SplitText'
import MagneticButton from '../MagneticButton/MagneticButton'
import styles from './Contact.module.css'

export default function Contact() {
  const { reduced } = useAppState()
  const { site, sections, ui } = useContent()
  const t = ui.contact
  const root = useRef(null)
  const [copied, setCopied] = useState(false)
  const time = useLocalTime(site.timezone)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      revealLines(q('[data-title]')[0], { reduced, stagger: 0.1 })
      staggerIn(q('[data-in]'), q('[data-grid]')[0], { reduced })
      if (!reduced)
        gsap.fromTo(
          q('[data-cta]'),
          { scale: 0, rotate: -40 },
          { scale: 1, rotate: 0, duration: 1.4, ease: 'elastic.out(1, 0.6)', scrollTrigger: { trigger: q('[data-cta]')[0], start: 'top 90%', once: true } },
        )
    },
    { scope: root, dependencies: [reduced] },
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
    } catch {
      // Clipboard can be blocked (insecure origin / permissions) — fall back to a hidden textarea
      const ta = Object.assign(document.createElement('textarea'), { value: site.email })
      ta.style.cssText = 'position:fixed;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      document.execCommand?.('copy')
      ta.remove()
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2200)
  }

  return (
    <section id="contact" ref={root} className={styles.section}>
      <span className="section-label">06 — {sections[5].label}</span>

      <div className={styles.headRow}>
      <SplitText
        as="h2"
        data-title
        className={styles.title}
        lines={[t.title1, <>{t.title2[0]}<span className="serif">{t.title2[1]}</span>{t.title2[2]}</>]}
      />

      <div className={styles.ctaWrap} data-cta>
        <MagneticButton href={`mailto:${site.email}?subject=${encodeURIComponent(t.subject)}`} round strength={0.45}>
          {t.cta[0]}
          <br />
          {t.cta[1]}
          <ArrowUpRight size={18} strokeWidth={1.6} />
        </MagneticButton>
      </div>
      </div>

      <div className={styles.grid} data-grid>
        <div className={styles.block} data-in>
          <span className="mono">{t.email}</span>
          <button className={styles.email} onClick={copy} data-cursor="copy" aria-label={`${t.copyAria} ${site.email}`}>
            {/* <wbr> → email yang panjang dipotong setelah "@" di layar sempit */}
            <span>
              {site.email.split('@')[0]}@<wbr />
              {site.email.split('@')[1]}
            </span>
            <span className={styles.copyIcon}>{copied ? <Check size={20} /> : <Copy size={20} />}</span>
          </button>
          <AnimatePresence>
            {copied && (
              <motion.span
                className={`${styles.toast} mono`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                role="status"
              >
                {t.copied}
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className={styles.block} data-in>
          <span className="mono">{t.elsewhere}</span>
          <ul className={styles.socials}>
            {site.socials.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer" className={styles.social}>
                  <span>{s.label}</span>
                  <ArrowUpRight size={18} strokeWidth={1.6} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.block} data-in>
          <span className="mono">{t.status}</span>
          <p className={styles.status}>
            <span className={styles.pulse} aria-hidden="true" />
            {site.availability}
          </p>
          <p className="mono">
            {site.location} — {time} {t.localTime}
          </p>
        </div>
      </div>
    </section>
  )
}
