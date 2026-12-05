import { useCallback, useSyncExternalStore } from 'react'

export function useMediaQuery(query) {
  const subscribe = useCallback(
    (cb) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', cb)
      return () => mql.removeEventListener('change', cb)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false)
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
/** true on phones/tablets — no hover, imprecise pointer */
export const useIsTouch = () => useMediaQuery('(hover: none), (pointer: coarse)')
export const useIsMobile = () => useMediaQuery('(max-width: 767px)')
