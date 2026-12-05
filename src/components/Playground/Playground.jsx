import { lazy, Suspense, useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Magnet, RotateCcw, Wind, Zap } from 'lucide-react'
import { useAppState } from '../../hooks/useAppState'
import { useInView } from '../../hooks/useInView'
import { useIsMobile } from '../../hooks/useMediaQuery'
import { useGSAP } from '../../animations/gsapConfig'
import { revealLines, staggerIn } from '../../animations/transitions'
import SplitText from '../SplitText/SplitText'
import { useContent } from '../../i18n'
import styles from './Playground.module.css'

const InteractiveScene = lazy(() => import('../../scenes/InteractiveScene'))

export default function Playground() {
  const { reduced, touch } = useAppState()
  const { ui } = useContent()
  const t = ui.playground
  const mobile = useIsMobile()
  const root = useRef(null)
  const stage = useRef(null)
  // Mount the WebGL scene shortly before it scrolls into view, then pause it when off-screen
  const near = useInView(stage, { rootMargin: '600px 0px', once: true })
  const visible = useInView(stage, { rootMargin: '100px 0px' })

  const controls = useRef({ gravity: true, magnet: false, shake: 0, reset: 0 })
  const [gravity, setGravity] = useState(true)
  const [magnet, setMagnet] = useState(false)
  const [throws, setThrows] = useState(0)

  const onThrow = useCallback(() => setThrows((n) => n + 1), [])
  const onHover = useCallback(
    (on) => {
      if (stage.current) stage.current.dataset.cursor = on ? 'drag' : touch ? '' : 'play'
    },
    [touch],
  )

  useGSAP(
    () => {
      revealLines(root.current.querySelector('[data-title]'), { reduced })
      staggerIn(root.current.querySelectorAll('[data-in]'), root.current, { reduced })
    },
    { scope: root, dependencies: [reduced] },
  )

  const toggleGravity = () => {
    controls.current.gravity = !controls.current.gravity
    setGravity(controls.current.gravity)
  }
  const toggleMagnet = () => {
    controls.current.magnet = !controls.current.magnet
    setMagnet(controls.current.magnet)
  }

  const tools = [
    { id: 'gravity', label: gravity ? t.gravityOn : t.zeroG, icon: Wind, onClick: toggleGravity, pressed: !gravity },
    ...(touch ? [] : [{ id: 'magnet', label: t.magnet, icon: Magnet, onClick: toggleMagnet, pressed: magnet }]),
    { id: 'shake', label: t.shake, icon: Zap, onClick: () => (controls.current.shake += 1) },
    { id: 'reset', label: t.reset, icon: RotateCcw, onClick: () => (controls.current.reset += 1) },
  ]

  return (
    <section id="playground" ref={root} className={styles.section}>
      <header className={styles.head}>
        <span className="section-label" data-in>
          02 — Playground
        </span>
        <SplitText
          as="h2"
          className={styles.title}
          data-title
          lines={[t.title[0], <span className="serif accent">{t.title[1]}</span>, t.title[2]]}
        />
        <div className={styles.copy}>
          <p data-in>
            {t.copy}
          </p>
          <ul className={`${styles.how} mono`} data-in>
            {(touch ? t.touch : t.pointer).map(([verb, rest]) => (
              <li key={verb + rest}>
                <span>{verb}</span> {rest}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <div ref={stage} className={styles.stage} data-cursor={touch ? undefined : 'play'}>
        {near && (
          <Suspense fallback={<div className={styles.loading}><span className="mono">{t.loading}</span></div>}>
            <InteractiveScene
              controls={controls}
              touch={touch}
              mobile={mobile}
              active={visible}
              onThrow={onThrow}
              onHover={onHover}
            />
          </Suspense>
        )}

        <div className={styles.hud}>
          <span className="mono">{t.figure}</span>
          <span className="mono">
            {t.throws} <motion.b key={throws} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{String(throws).padStart(3, '0')}</motion.b>
          </span>
        </div>

        <div className={styles.dock} role="toolbar" aria-label={t.dock}>
          {tools.map(({ id, label, icon: Icon, onClick, pressed }) => (
            <motion.button
              key={id}
              className={styles.tool}
              onClick={onClick}
              aria-pressed={pressed}
              whileTap={{ scale: 0.92 }}
              data-cursor="link"
            >
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>{label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
