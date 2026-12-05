import styles from './Skills.module.css'

/** Small hand-drawn-feeling animated marks, one per discipline. Pure SVG + CSS. */
export default function Glyph({ type }) {
  switch (type) {
    case 'grid':
      return (
        <svg viewBox="0 0 120 120" className={`${styles.glyph} ${styles.gGrid}`} aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={(i % 3) * 40 + 6} y={Math.floor(i / 3) * 40 + 6} width="28" height="28" style={{ '--i': i }} />
          ))}
        </svg>
      )
    case 'wave':
      return (
        <svg viewBox="0 0 120 120" className={`${styles.glyph} ${styles.gWave}`} aria-hidden="true">
          {Array.from({ length: 7 }, (_, i) => (
            <line key={i} x1={12 + i * 16} x2={12 + i * 16} y1="30" y2="90" style={{ '--i': i }} />
          ))}
        </svg>
      )
    case 'orbit':
      return (
        <svg viewBox="0 0 120 120" className={`${styles.glyph} ${styles.gOrbit}`} aria-hidden="true">
          <ellipse cx="60" cy="60" rx="50" ry="18" />
          <ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(60 60 60)" />
          <ellipse cx="60" cy="60" rx="50" ry="18" transform="rotate(-60 60 60)" />
          <circle cx="60" cy="60" r="10" className={styles.fill} />
          <g className={styles.orbiter}>
            <circle cx="110" cy="60" r="5" className={styles.fill} />
          </g>
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 120 120" className={`${styles.glyph} ${styles.gStack}`} aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M60 ${22 + i * 18} L104 ${40 + i * 18} L60 ${58 + i * 18} L16 ${40 + i * 18} Z`} style={{ '--i': i }} />
          ))}
        </svg>
      )
  }
}
