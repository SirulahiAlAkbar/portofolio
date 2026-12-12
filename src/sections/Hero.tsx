import { motion } from 'framer-motion';
import { site } from '../content';
import { scrollToId } from '../lib/smooth';
import { Magnetic, useReady } from '../components/ui';
import ProximityText from '../components/ProximityText';
import Deck from '../components/Deck';
import { Glow } from '../components/Shapes';

export default function Hero() {
  const ready = useReady();
  const ease = [0.22, 1, 0.36, 1] as const;
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="wrap grid min-h-[100svh] items-center gap-12 pb-16 pt-24 md:grid-cols-12 md:gap-10 md:pt-28">
        <div className="order-2 md:order-none md:col-span-7">
          <h1 className="max-w-[20ch] text-[clamp(30px,3.7vw,54px)] leading-[1.08] tracking-[-.035em]">
            <ProximityText text={site.headlineLead} play={ready} delay={0.1} />
            <span className="text-stone">
              <ProximityText text={site.headlineRest} play={ready} delay={0.35} min={450} max={760} />
            </span>
          </h1>

          <motion.div
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
            initial={{ opacity: 0, y: 12 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.8, ease, delay: 0.8 }}
          >
            <Magnetic>
              <button
                onClick={() => scrollToId('karya')}
                className="group relative h-12 overflow-hidden rounded-full bg-ink px-6 text-[15px] font-medium text-paper"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-orange transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
                <span className="relative">Lihat karya</span>
              </button>
            </Magnetic>
            <a href={`mailto:${site.email}`} className="link-wipe text-[15px] font-medium">
              Kirim email
            </a>
          </motion.div>

          <motion.dl
            className="mt-16 grid max-w-[520px] grid-cols-2 gap-6 border-t border-line pt-5 text-[14px]"
            initial={{ opacity: 0 }}
            animate={ready ? { opacity: 1 } : undefined}
            transition={{ duration: 0.8, delay: 1 }}
          >
            <div>
              <dt className="text-stone">Status</dt>
              <dd className="mt-1 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-orange" />
                </span>
                {site.status}
              </dd>
            </div>
            <div>
              <dt className="text-stone">Lokasi</dt>
              <dd className="mt-1">{site.location}</dd>
            </div>
          </motion.dl>
        </div>

        <motion.div
          className="order-1 md:order-none md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9"
          initial={{ opacity: 0, y: 60, rotate: 4 }}
          animate={ready ? { opacity: 1, y: 0, rotate: 0 } : undefined}
          transition={{ duration: 1.2, ease, delay: 0.25 }}
        >
          <div className="relative mx-auto max-w-[300px] pt-6 md:max-w-none">
            <Glow play={ready} className="-inset-[28%]" strength={70} />
            <div className="relative z-10">
              <Deck />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
