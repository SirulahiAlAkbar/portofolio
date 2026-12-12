import { useEffect, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { ReadyContext } from './components/ui';
import Loader from './components/Loader';
import Cursor from './components/Cursor';
import Nav from './components/Nav';
import Hero from './sections/Hero';
import Marquee from './components/Marquee';
import About from './sections/About';
import Experience from './sections/Experience';
import Projects from './sections/Projects';
import Soundtrack from './sections/Soundtrack';
import Lab from './sections/Lab';
import Contact from './sections/Contact';
import Palette from './components/Palette';
import { ScrollTrigger, startSmooth } from './lib/smooth';

export default function App() {
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    startSmooth();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ReadyContext.Provider value={ready}>
        {loading && (
          <Loader
            onDone={() => {
              setReady(true);
              setLoading(false);
            }}
          />
        )}
        <motion.div className="g-filament fixed inset-x-0 top-0 z-[70] h-[3px] origin-left" style={{ scaleX: progress }} aria-hidden="true" />
        <Cursor />
        <Palette />
        <Nav />
        <main>
          <Hero />
          <Marquee />
          <Projects />
          <Experience />
          <About />
          <Soundtrack />
          <Lab />
          <Contact />
        </main>
      </ReadyContext.Provider>
    </MotionConfig>
  );
}
