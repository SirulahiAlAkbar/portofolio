import { gsap, ScrollTrigger, EASE } from './gsapConfig'

/**
 * Reveal every `.line-inner` inside `scope` when it scrolls into view.
 * Elements are produced by <SplitText />.
 */
export function revealLines(scope, { start = 'top 85%', stagger = 0.08, delay = 0, reduced = false } = {}) {
  const lines = scope.querySelectorAll('.line-inner')
  if (!lines.length) return
  if (reduced) return gsap.set(lines, { yPercent: 0 })
  gsap.fromTo(
    lines,
    { yPercent: 110, rotate: 2 },
    {
      yPercent: 0,
      rotate: 0,
      duration: 1.2,
      ease: EASE.out,
      stagger,
      delay,
      scrollTrigger: { trigger: scope, start, once: true },
    },
  )
}

/** Fade + lift a list of elements in sequence as they enter. */
export function staggerIn(targets, trigger, { reduced = false, y = 40, start = 'top 85%' } = {}) {
  if (reduced) return gsap.set(targets, { opacity: 1, y: 0 })
  gsap.fromTo(
    targets,
    { opacity: 0, y },
    {
      opacity: 1, y: 0, duration: 1, ease: EASE.soft, stagger: 0.09,
      scrollTrigger: { trigger, start, once: true },
    },
  )
}

/** Clip-path mask reveal for imagery; `from` is the inset direction. */
export function maskReveal(el, { from = 'bottom', reduced = false, scale = 1.25 } = {}) {
  const insets = {
    bottom: 'inset(100% 0% 0% 0%)',
    top: 'inset(0% 0% 100% 0%)',
    left: 'inset(0% 100% 0% 0%)',
    right: 'inset(0% 0% 0% 100%)',
  }
  const img = el.querySelector('img')
  if (reduced) return gsap.set(el, { clipPath: 'inset(0% 0% 0% 0%)' })
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 80%', once: true } })
  tl.fromTo(el, { clipPath: insets[from] }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: EASE.inOut })
  if (img) tl.fromTo(img, { scale }, { scale: 1, duration: 1.8, ease: EASE.out }, 0)
  return tl
}

/** Scrubbed vertical parallax — speed is a fraction of viewport height. */
export function parallax(el, { speed = 0.15, trigger, reduced = false } = {}) {
  if (reduced) return
  gsap.fromTo(
    el,
    { yPercent: speed * -100 },
    {
      yPercent: speed * 100,
      ease: 'none',
      scrollTrigger: { trigger: trigger || el, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  )
}

export const refreshScroll = () => ScrollTrigger.refresh()
