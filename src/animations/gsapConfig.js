/**
 * Motion responsibilities
 * ─────────────────────────────────────────────
 *  GSAP + ScrollTrigger → timelines: preloader, entrance, scroll-driven
 *                         storytelling, text/image reveals, parallax,
 *                         pointer-follow (cursor, previews).
 *  Framer Motion        → React state transitions: menu overlay, project
 *                         detail view, section indicator, toasts, magnetic
 *                         springs on buttons.
 *  Three.js / R3F       → everything inside <Canvas>, driven by useFrame.
 *  Lenis                → smooth scroll, ticked by GSAP's ticker so that
 *                         ScrollTrigger and Lenis never disagree.
 */
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, useGSAP)

gsap.defaults({ ease: 'expo.out', duration: 1.1 })
ScrollTrigger.config({ ignoreMobileResize: true })

export const EASE = {
  out: 'expo.out',
  inOut: 'expo.inOut',
  soft: 'power3.out',
}

let lenis = null
let tickerFn = null

export function initSmoothScroll({ reduced }) {
  if (lenis || reduced) return lenis
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    // native touch scrolling feels better on phones/tablets
    syncTouch: false,
  })
  lenis.on('scroll', ScrollTrigger.update)
  tickerFn = (time) => lenis?.raf(time * 1000)
  gsap.ticker.add(tickerFn)
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export function destroySmoothScroll() {
  if (tickerFn) gsap.ticker.remove(tickerFn)
  lenis?.destroy()
  lenis = null
  tickerFn = null
}

export const getLenis = () => lenis

/** Smoothly scroll to a selector / element / number, falling back to native. */
export function scrollToTarget(target, opts = {}) {
  const l = getLenis()
  if (l) {
    l.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts })
    return
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (typeof el === 'number') window.scrollTo({ top: el, behavior: 'smooth' })
  else el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function lockScroll(locked) {
  const l = getLenis()
  if (l) locked ? l.stop() : l.start()
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export { gsap, ScrollTrigger, useGSAP }
