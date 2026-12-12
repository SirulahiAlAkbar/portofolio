import { useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useSpring, useTransform, useVelocity, type PanInfo } from 'framer-motion';
import { projects, site } from '../content';
import PhotoSurface, { type PhotoHandle } from './PhotoCard';
import ProjectArt from './ProjectArt';

/* Tumpukan kartu di hero. Kartu teratas bisa ditarik; lempar cukup jauh
   dan kartu pindah ke belakang tumpukan. Foto ada di kartu pertama. */

type CardDef = { key: string; label: string; render: (active: boolean, photo: React.RefObject<PhotoHandle>) => ReactNode };

const radar = projects.find((p) => p.art === 'radar');
const rfid = projects.find((p) => p.art === 'rfid');

const CARDS: CardDef[] = [
  {
    key: 'foto',
    label: site.photo ? 'Foto' : 'Kartu nama',
    render: (active, photo) => <PhotoSurface ref={photo} active={active} />
  },
  {
    key: 'radar',
    label: radar?.title ?? 'Radar',
    render: () => (
      <div className="g-ember-tile absolute inset-0 grid place-items-center text-paper" style={{ ['--acc' as string]: '#ffb35c', ['--acc2' as string]: '#2a1410' }}>
        <div className="w-[80%] [&_svg]:h-auto [&_svg]:w-full">
          <ProjectArt kind="radar" />
        </div>
      </div>
    )
  },
  {
    key: 'rfid',
    label: rfid?.title ?? 'RFID',
    render: () => (
      <div className="g-amber-tile absolute inset-0 grid place-items-center text-ink" style={{ ['--acc' as string]: '#a8300e', ['--acc2' as string]: '#ffe6c7' }}>
        <div className="w-[80%] [&_svg]:h-auto [&_svg]:w-full">
          <ProjectArt kind="rfid" />
        </div>
      </div>
    )
  }
];

function DeckCard({ pos, fanned, onFling, children, label }: { pos: number; fanned: boolean; onFling: (dir: number) => void; children: ReactNode; label: string }) {
  const top = pos === 0;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const vx = useVelocity(x);
  const rot = useSpring(useTransform(vx, [-2000, 0, 2000], [-16, 0, 16]), { stiffness: 300, damping: 30 });
  const rx = useSpring(0, { stiffness: 200, damping: 20 });
  const ry = useSpring(0, { stiffness: 200, damping: 20 });
  const [drag, setDrag] = useState(false);

  const base = [
    { x: 0, y: 0, rotate: 0, scale: 1 },
    fanned ? { x: -38, y: -6, rotate: -8, scale: 0.95 } : { x: 0, y: -14, rotate: -3, scale: 0.95 },
    fanned ? { x: 38, y: -12, rotate: 8, scale: 0.9 } : { x: 0, y: -28, rotate: 3, scale: 0.9 }
  ][Math.min(pos, 2)];

  const end = (_: unknown, info: PanInfo) => {
    setDrag(false);
    const far = Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 650;
    if (far) {
      const dir = Math.sign(info.offset.x || info.velocity.x) || 1;
      animate(x, dir * 520, { duration: 0.28, ease: [0.4, 0, 1, 1] }).then(() => {
        onFling(dir);
        x.set(0);
        y.set(0);
      });
    } else {
      animate(x, 0, { type: 'spring', stiffness: 320, damping: 22 });
      animate(y, 0, { type: 'spring', stiffness: 320, damping: 22 });
    }
  };

  return (
    <motion.div className="absolute inset-0" style={{ zIndex: 10 - pos }} animate={base} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
      <motion.div
        drag={top}
        dragElastic={0.6}
        dragMomentum={false}
        onDragStart={() => setDrag(true)}
        onDragEnd={end}
        style={{ x, y, rotate: rot, rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
        whileTap={top ? { scale: 0.985 } : undefined}
        onPointerMove={(e) => {
          if (!top || drag || e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          ry.set(((e.clientX - r.left) / r.width - 0.5) * 12);
          rx.set(-((e.clientY - r.top) / r.height - 0.5) * 10);
        }}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
        animate={{ boxShadow: drag ? '0 40px 80px -24px rgba(28,27,25,.45)' : top ? '0 22px 44px -28px rgba(28,27,25,.4)' : '0 10px 24px -20px rgba(28,27,25,.3)' }}
        className={`relative h-full w-full overflow-hidden rounded-[10px] bg-paper2 ${top ? 'cursor-grab touch-none active:cursor-grabbing' : 'pointer-events-none'}`}
        data-cursor={top ? 'Tarik atau lempar' : undefined}
        aria-hidden={!top}
        aria-label={label}
        role="img"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function Deck() {
  const [order, setOrder] = useState([0, 1, 2]);
  const [fanned, setFanned] = useState(false);
  const photo = useRef<PhotoHandle>(null);
  const next = () => setOrder((o) => [...o.slice(1), o[0]]);
  const topCard = CARDS[order[0]];

  return (
    <div>
      <div className="relative aspect-[4/5] w-full" onPointerEnter={(e) => e.pointerType === 'mouse' && setFanned(true)} onPointerLeave={() => setFanned(false)}>
        {CARDS.map((c, i) => {
          const pos = order.indexOf(i);
          return (
            <DeckCard key={c.key} pos={pos} fanned={fanned} label={c.label} onFling={next}>
              {c.render(pos === 0, photo)}
            </DeckCard>
          );
        })}
      </div>
      <div className="mt-5 flex items-center justify-between gap-4 text-[13px] text-stone">
        <span className="tabular-nums">
          {order[0] + 1}/{CARDS.length} <span className="text-ink">{topCard.label}</span>
        </span>
        <button onClick={next} className="link-wipe h-10 text-ink">
          Kartu berikutnya
        </button>
      </div>
    </div>
  );
}
