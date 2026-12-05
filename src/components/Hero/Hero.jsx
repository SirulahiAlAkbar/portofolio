import { lazy, Suspense, useRef } from 'react'
import { useContent } from '../../i18n'
import { gsap, useGSAP, EASE } from '../../animations/gsapConfig'
import { useAppState } from '../../hooks/useAppState'
import { useInView } from '../../hooks/useInView'
import { useIsMobile } from '../../hooks/useMediaQuery'
import SplitText from '../SplitText/SplitText'
import ScrollIndicator from '../ScrollIndicator/ScrollIndicator'
import styles from './Hero.module.css'

const HeroScene = lazy(() => import('../../scenes/HeroScene'))

export default function Hero() {
  const { ready, warm, reduced, touch } = useAppState()
  const { hero, site } = useContent()
  const mobile = useIsMobile()
  const root = useRef(null)
  const scrollRef = useRef(0)
  const inView = useInView(root)

  // Entrance — plays once the preloader curtain lifts
  useGSAP(
    () => {
      if (!ready) return
      const tl = gsap.timeline({ defaults: { ease: EASE.out } })
      if (reduced) {
        tl.set(['.line-inner', '[data-fade]'], { yPercent: 0, y: 0, opacity: 1 })
        return
      }
      tl.fromTo('.line-inner', { yPercent: 115, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.5, stagger: 0.11 }, 0.1)
        .fromTo('[data-fade]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.55)
        .fromTo('[data-rule]', { scaleX: 0 }, { scaleX: 1, duration: 1.6, ease: EASE.inOut }, 0.2)
    },
    { scope: root, dependencies: [ready, reduced] },
  )

  // Scroll-out: lines slide apart, 3D scene drifts upward
  useGSAP(
    () => {
      const st = {
        trigger: root.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => (scrollRef.current = self.progress),
      }
      if (reduced) {
        gsap.timeline({ scrollTrigger: st })
        return
      }
      gsap
        .timeline({ scrollTrigger: st })
        .to('[data-line="0"]', { xPercent: -18, ease: 'none' }, 0)
        .to('[data-line="1"]', { xPercent: 22, ease: 'none' }, 0)
        .to('[data-line="2"]', { xPercent: -8, ease: 'none' }, 0)
        .to('[data-fade]', { opacity: 0, y: -40, ease: 'none' }, 0)
    },
    { scope: root, dependencies: [reduced] },
  )

  // Pointer parallax on the headline (desktop only)
  useGSAP(
    () => {
      if (touch || reduced) return
      const layers = gsap.utils.toArray('[data-depth]', root.current)
      const setters = layers.map((el) => ({
        depth: parseFloat(el.dataset.depth),
        x: gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }),
      }))
      const onMove = (e) => {
        const nx = e.clientX / window.innerWidth - 0.5
        const ny = e.clientY / window.innerHeight - 0.5
        setters.forEach((s) => {
          s.x(nx * s.depth * 60)
          s.y(ny * s.depth * 30)
        })
      }
      root.current.addEventListener('pointermove', onMove)
      return () => root.current?.removeEventListener('pointermove', onMove)
    },
    { scope: root, dependencies: [touch, reduced] },
  )

  const lines = [
    <span data-line="0" data-depth="0.4" className={styles.l0}>{hero.lines[0]}</span>,
    <span data-line="1" data-depth="0.9" className={`${styles.l1} serif accent`}>{hero.lines[1]}</span>,
    <span data-line="2" data-depth="0.6" className={styles.l2}>{hero.lines[2]}</span>,
  ]

  return (
    <section id="hero" ref={root} className={styles.hero} data-cursor={touch ? undefined : 'play'}>
      <div className={styles.canvas}>
        <Suspense fallback={null}>
          <HeroScene
            eventTarget={root}
            ready={ready}
            active={inView && warm}
            scrollRef={scrollRef}
            mobile={mobile}
            reduced={reduced}
          />
        </Suspense>
      </div>

      <div className={styles.top}>
        <span className="mono" data-fade>
          {site.name}
        </span>
        <span className={`mono ${styles.kicker}`} data-fade>
          {hero.kicker}
        </span>
        <span className="mono" data-fade>
          {site.role}
        </span>
      </div>

      <h1 className={styles.headline} aria-label={`${site.name} — ${hero.lines.join(' ')}`}>
        <SplitText as="span" lines={lines} aria-hidden="true" lineClassName={styles.lineMask} />
      </h1>

      <div className={styles.rule} data-rule />

      <div className={styles.bottom}>
        <div data-fade>
          <ScrollIndicator target="#playground" />
        </div>
        <p className={styles.hint} data-fade>
          <span className="mono">{touch ? hero.hintTouch : hero.hintPointer}</span>
        </p>
        <p className={styles.intro} data-fade>
          {hero.intro}
        </p>
      </div>
    </section>
  )
}
