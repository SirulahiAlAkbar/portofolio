import styles from './Grain.module.css'

/** Fixed film-grain overlay. SVG turbulence is generated once by the browser — no image request. */
export default function Grain() {
  return <div className={styles.grain} aria-hidden="true" />
}
