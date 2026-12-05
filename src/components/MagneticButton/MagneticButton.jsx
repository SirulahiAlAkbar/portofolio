import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useAppState } from '../../hooks/useAppState'
import styles from './MagneticButton.module.css'

/**
 * A button/link that leans toward the cursor (Framer Motion springs).
 * Renders <a> when `href` is given, otherwise <button>. On touch devices it
 * stays still and gives a press-scale response instead.
 */
export default function MagneticButton({ href, children, className = '', strength = 0.35, variant = 'solid', round = false, cursor = 'link', ...rest }) {
  const { touch } = useAppState()
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.4 })
  const ix = useTransform(sx, (v) => v * 0.5)
  const iy = useTransform(sy, (v) => v * 0.5)

  const onMove = (e) => {
    if (touch) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  const Comp = href ? motion.a : motion.button
  return (
    <Comp
      ref={ref}
      href={href}
      className={`${styles.btn} ${styles[variant]} ${round ? styles.round : ''} ${className}`}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      whileTap={{ scale: 0.94 }}
      data-cursor={cursor}
      {...(href && /^https?:/.test(href) ? { target: '_blank', rel: 'noreferrer' } : {})}
      {...rest}
    >
      <span className={styles.fill} aria-hidden="true" />
      <motion.span className={styles.label} style={{ x: ix, y: iy }}>
        {children}
      </motion.span>
    </Comp>
  )
}
