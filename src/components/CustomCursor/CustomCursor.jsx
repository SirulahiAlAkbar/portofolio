import { useEffect, useRef, useState } from 'react'
import { gsap } from '../../animations/gsapConfig'
import { useAppState } from '../../hooks/useAppState'
import { useContent } from '../../i18n'
import styles from './CustomCursor.module.css'

/**
 * Two-part cursor: a precise dot and a lagging ring. Elements opt into
 * states with data-cursor="link|view|drag|play|copy|close|hide".
 * Only mounted for fine pointers (see App.jsx).
 */
export default function CustomCursor() {
  const { reduced } = useAppState()
  const LABELS = useContent().ui.cursor
  const dot = useRef(null)
  const ring = useRef(null)
  const [state, setState] = useState('default')
  const [visible, setVisible] = useState(false)
  const [down, setDown] = useState(false)

  useEffect(() => {
    document.documentElement.classList.add('has-custom-cursor')
    const lag = reduced ? 0.01 : 0.5
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.08, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: lag, ease: 'power3' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: lag, ease: 'power3' })

    let raf = 0
    let px = -100
    let py = -100
    // Resolve the state from whatever sits under the pointer — also after
    // scrolling, when the page moves but the mouse does not.
    const resolve = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const target = document.elementFromPoint(px, py)
        const el = target ? target.closest('[data-cursor], a, button') : null
        setState(el ? el.getAttribute('data-cursor') || 'link' : 'default')
      })
    }
    const onMove = (e) => {
      px = e.clientX
      py = e.clientY
      dx(px)
      dy(py)
      rx(px)
      ry(py)
      setVisible(true)
      resolve()
    }
    const onLeave = () => setVisible(false)
    const onDown = () => setDown(true)
    const onUp = () => setDown(false)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', resolve, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', resolve)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [reduced])

  const label = LABELS[state]
  return (
    <>
      <div
        className={`${styles.root} ${styles.ringLayer}`}
        aria-hidden="true"
        data-visible={visible}
        data-state={state}
        data-down={down}
      >
        <div ref={ring} className={styles.ringWrap}>
          <div className={styles.ring}>{label && <span className={styles.label}>{label}</span>}</div>
        </div>
      </div>
      <div className={styles.root} aria-hidden="true" data-visible={visible} data-state={state}>
        <div ref={dot} className={styles.dotWrap}>
          <div className={styles.dot} />
        </div>
      </div>
    </>
  )
}
