import { useEffect, useMemo, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { AppContext } from './hooks/useAppState'
import { LangContext, LOCALES, detectLang, saveLang } from './i18n'
import { useIsTouch, useReducedMotion } from './hooks/useMediaQuery'
import { initSmoothScroll, destroySmoothScroll, ScrollTrigger } from './animations/gsapConfig'

import Navigation from './components/Navigation/Navigation'
import Hero from './components/Hero/Hero'
import About from './components/About/About'
import Projects from './components/Projects/Projects'
import Skills from './components/Skills/Skills'
import Contact from './components/Contact/Contact'
import Footer from './components/Footer/Footer'

export default function App() {
  const reduced = useReducedMotion()
  const touch = useIsTouch()
  const ready = true
  const [lang, setLangState] = useState(detectLang)

  // Bahasa: atribut <html lang>, judul tab, dan meta description ikut berganti
  useEffect(() => {
    const L = LOCALES[lang]
    document.documentElement.lang = lang
    document.title = L.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', L.meta.description)
    // panjang teks berubah → hitung ulang posisi ScrollTrigger (pin Keahlian, dll.)
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [lang])

  const langCtx = useMemo(
    () => ({
      lang,
      setLang: (code) => {
        if (!LOCALES[code]) return
        saveLang(code)
        setLangState(code)
      },
    }),
    [lang],
  )

  // Smooth scrolling (skipped entirely for reduced motion)
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    initSmoothScroll({ reduced })
    return () => destroySmoothScroll()
  }, [reduced])

  const ctx = useMemo(() => ({ ready, warm: ready, reduced, touch }), [ready, reduced, touch])

  return (
    <LangContext.Provider value={langCtx}>
    <AppContext.Provider value={ctx}>
      <MotionConfig reducedMotion="user">
        <a className="skip-link" href="#main">{LOCALES[lang].ui.skipLink}</a>
        <Navigation />
        <main id="main">
          <Hero />
          <About />
          <Projects />
          <Skills />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </AppContext.Provider>
    </LangContext.Provider>
  )
}
