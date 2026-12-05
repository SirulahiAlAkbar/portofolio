import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../../animations/gsapConfig'
import { useAppState } from '../../hooks/useAppState'
import { LANGS, useContent, useLang } from '../../i18n'
import styles from './Preloader.module.css'

/*
 * Dua tahap sebelum situs terbuka:
 *  1. loading — angka + garis progres. Hanya transform/opacity dan satu teks
 *     yang berubah, jadi tetap mulus walau chunk 3D sedang diunduh.
 *  2. gerbang — nama, peran, pilihan bahasa, dan tombol "Masuk". Tirai baru
 *     terangkat setelah pengunjung menekan tombol (atau Enter).
 * Selama tahap gerbang, scene 3D Hero sudah boleh render (onGate) supaya
 * shader dikompilasi sebelum tirai terangkat, bukan saat transisi.
 */

/** Semua yang dibutuhkan layar pertama sebelum gerbang muncul. */
const whenReady = () =>
  Promise.all([
    document.fonts?.ready ?? Promise.resolve(),
    import('../../scenes/HeroScene').catch(() => null),
  ])

export default function Preloader({ onGate, onComplete }) {
  const { reduced } = useAppState()
  const { site, ui } = useContent()
  const { lang, setLang } = useLang()
  const t = ui.preloader
  const root = useRef(null)
  const enterBtn = useRef(null)
  const phaseRef = useRef('loading')
  const [phase, setPhase] = useState('loading') // loading → gate → leaving → done

  const go = (next) => {
    phaseRef.current = next
    setPhase(next)
  }

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const num = q('[data-num]')[0]
      const setBar = gsap.quickSetter(q('[data-bar]')[0], 'scaleX')
      const counter = { v: 0 }
      let last = -1
      let cancelled = false
      let assetsReady = false

      gsap.set(q('[data-rise]'), { yPercent: 115 })
      gsap.set(q('[data-gfade]'), { autoAlpha: 0, y: 12 })

      const render = () => {
        setBar(counter.v / 100)
        const v = Math.round(counter.v)
        if (v === last) return
        last = v
        num.textContent = String(v).padStart(3, '0')
      }

      const showGate = () => {
        if (cancelled) return
        go('gate')
        onGate?.()
        const d = reduced ? 0 : 1
        gsap
          .timeline()
          .to(q('[data-load]'), { yPercent: -110, autoAlpha: 0, duration: 0.7 * d, ease: 'expo.in', stagger: 0.05 * d })
          .to(q('[data-rise]'), { yPercent: 0, duration: 1.2 * d, ease: 'expo.out', stagger: 0.08 * d }, '-=0.15')
          .to(q('[data-gfade]'), { autoAlpha: 1, y: 0, duration: 0.8 * d, ease: 'power3.out', stagger: 0.06 * d }, '-=0.9')
      }

      const finish = () =>
        !cancelled &&
        gsap.to(counter, {
          v: 100,
          duration: reduced ? 0.1 : 0.45,
          ease: 'power2.out',
          onUpdate: render,
          onComplete: () => gsap.delayedCall(reduced ? 0 : 0.25, showGate),
        })

      render()
      gsap.from(q('[data-intro]'), { autoAlpha: 0, duration: reduced ? 0 : 0.6, ease: 'power2.out' })

      // Isi sampai 90 dengan timer, tunggu aset siap, lalu tuntaskan.
      const fill = gsap.to(counter, {
        v: 90,
        duration: reduced ? 0.2 : 1.4,
        ease: 'power1.inOut',
        onUpdate: render,
        onComplete: () => {
          if (assetsReady) finish()
        },
      })

      whenReady().then(() => {
        assetsReady = true
        if (!fill.isActive()) finish()
      })

      return () => {
        cancelled = true
      }
    },
    { scope: root },
  )

  const enter = contextSafe(() => {
    if (phaseRef.current !== 'gate') return
    go('leaving')
    const q = gsap.utils.selector(root)
    const tl = gsap.timeline({ onComplete: () => go('done') })
    if (reduced) {
      onComplete()
      tl.to(root.current, { autoAlpha: 0, duration: 0.35 })
      return
    }
    tl.to(q('[data-gfade]'), { autoAlpha: 0, duration: 0.35, ease: 'power2.in' })
      .to(q('[data-rise]'), { yPercent: -115, duration: 0.75, ease: 'expo.in', stagger: 0.05 }, 0)
      .to('[data-panel="ink"]', { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, '-=0.2')
      .to('[data-panel="cobalt"]', { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, '-=0.9')
      .add(() => onComplete(), '-=0.6')
  })

  // Fokus ke tombol Masuk begitu gerbang muncul, supaya Enter langsung bekerja.
  useEffect(() => {
    if (phase === 'gate') enterBtn.current?.focus({ preventScroll: true })
  }, [phase])

  if (phase === 'done') return null

  const gate = phase !== 'loading'
  const [first, ...rest] = site.name.split(' ')

  return (
    <div
      className={styles.root}
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={gate ? site.name : t.loading}
      aria-busy={!gate}
    >
      <div className={styles.panelCobalt} data-panel="cobalt" />
      <div className={styles.panel} data-panel="ink">
        <div className={styles.glow} aria-hidden="true" />

        <header className={styles.top} data-intro>
          <span className="mono">
            {site.name} — {t.portfolio} ’26
          </span>
          <span className="mono">
            <span className={`${styles.dot} ${gate ? styles.dotOn : ''}`} aria-hidden="true" />
            {gate ? t.ready : t.status}
          </span>
        </header>

        <div className={styles.stage}>
          {/* tahap 1: loading */}
          <div className={styles.load} aria-hidden={gate}>
            <div className={styles.mask}>
              <span className={styles.num} data-num data-load>
                000
              </span>
            </div>
            <div className={styles.mask}>
              <span className={`mono ${styles.loadLabel}`} data-load>
                {t.loading}
              </span>
            </div>
          </div>

          {/* tahap 2: gerbang */}
          <div className={styles.gate} inert={!gate ? true : undefined}>
            <div className={styles.mask}>
              <p className={`mono ${styles.hello}`} data-rise>
                {t.hello}
              </p>
            </div>
            <h1 className={styles.name}>
              <span className={styles.mask}>
                <span className={styles.nameLine} data-rise>
                  {first}
                </span>
              </span>
              <span className={styles.mask}>
                <span className={`${styles.nameLine} serif`} data-rise>
                  {rest.join(' ')}
                </span>
              </span>
            </h1>
            <p className={styles.role} data-gfade>
              {site.role}
            </p>

            <div className={styles.actions} data-gfade>
              <button ref={enterBtn} type="button" className={styles.enter} onClick={enter}>
                <span>{t.enter}</span>
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              </button>
              <span className={`mono ${styles.hint}`} aria-hidden="true">
                {t.hint} <kbd>Enter ↵</kbd>
              </span>
            </div>
          </div>
        </div>

        <footer className={styles.bottom}>
          <div className={styles.barTrack} data-intro>
            <div className={styles.bar} data-bar />
          </div>
          <div className={styles.langs} role="group" aria-label="Language" data-gfade>
            {LANGS.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`mono ${styles.lang} ${l.code === lang ? styles.langOn : ''}`}
                aria-pressed={l.code === lang}
                title={l.name}
                onClick={() => setLang(l.code)}
              >
                {l.short}
              </button>
            ))}
          </div>
        </footer>
      </div>
    </div>
  )
}
