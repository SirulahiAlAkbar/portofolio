import { createContext, useContext } from 'react'

/** ready: preloader finished · warm: entry gate shown (3D may render) · reduced: prefers-reduced-motion · touch: coarse pointer */
export const AppContext = createContext({ ready: false, warm: false, reduced: false, touch: false })
export const useAppState = () => useContext(AppContext)
