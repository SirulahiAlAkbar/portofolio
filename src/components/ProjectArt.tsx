import type { Project } from '../content';

/* Ilustrasi animasi untuk tiap proyek. Warna mengikuti currentColor dan --acc. */
export default function ProjectArt({ kind }: { kind: Project['art'] }) {
  switch (kind) {
    case 'radar':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <path className="s" d="M20 200A140 140 0 0 1 300 200ZM70 200A90 90 0 0 1 250 200M120 200A40 40 0 0 1 200 200" strokeWidth={3} opacity={0.5} />
          <circle className="fa blip" cx="96" cy="120" r="8" />
          <circle className="fa blip" cx="236" cy="96" r="8" style={{ animationDelay: '-1.3s' }} />
          <line className="s sweep" x1="160" y1="200" x2="160" y2="66" strokeWidth={5} />
          <circle className="f" cx="160" cy="200" r="9" />
        </svg>
      );
    case 'rfid':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <rect className="s" x="40" y="60" width="70" height="110" rx="12" />
          <circle className="fa led" cx="75" cy="88" r="9" />
          <g className="card">
            <rect className="fa" x="45" y="100" width="62" height="42" rx="7" />
            <rect className="f2" x="54" y="110" width="16" height="12" rx="2" />
          </g>
          <rect className="f" x="206" y="120" width="14" height="72" rx="4" />
          <g className="arm">
            <rect className="fa" x="214" y="122" width="94" height="11" rx="5.5" />
          </g>
          <path className="s" d="M10 196H310" strokeWidth={4} />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <g className="car">
            <path className="fa" d="M60 160V132L94 104H186L226 132H262V160Z" />
            <path className="f2" d="M102 112H140V132H86Z M150 112H182L206 132H150Z" />
          </g>
          <g className="whl">
            <circle className="f" cx="100" cy="164" r="18" />
            <path className="s" d="M100 150V178M86 164H114" stroke="var(--acc,#ff4f00)" strokeWidth={4} />
          </g>
          <g className="whl">
            <circle className="f" cx="222" cy="164" r="18" />
            <path className="s" d="M222 150V178M208 164H236" stroke="var(--acc,#ff4f00)" strokeWidth={4} />
          </g>
          <path className="s road" d="M0 198H320" />
        </svg>
      );
    case 'api':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <path className="fa flame" d="M110 194C66 194 60 144 90 112C86 134 100 140 104 132C98 98 120 64 138 50C134 86 170 100 168 144C166 176 148 194 110 194Z" />
          <path className="s" d="M50 198H190" strokeWidth={4} />
          <rect className="s" x="230" y="70" width="58" height="94" rx="10" strokeWidth={4} />
          <circle className="f" cx="259" cy="96" r="11" />
          <circle className="fa blink" cx="259" cy="140" r="8" />
        </svg>
      );
    case 'hujan':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <path className="s" d="M80 70A34 34 0 0 1 140 44A44 44 0 0 1 222 58A30 30 0 0 1 240 112H84A22 22 0 0 1 80 70Z" strokeWidth={4} />
          <g className="s" stroke="var(--acc,#ff4f00)" strokeWidth={5}>
            <line className="drop" x1="112" y1="124" x2="106" y2="138" />
            <line className="drop" x1="144" y1="124" x2="138" y2="138" style={{ animationDelay: '.35s' }} />
            <line className="drop" x1="176" y1="124" x2="170" y2="138" style={{ animationDelay: '.7s' }} />
            <line className="drop" x1="208" y1="124" x2="202" y2="138" style={{ animationDelay: '.2s' }} />
          </g>
          <rect className="f" x="70" y="188" width="180" height="20" rx="3" />
        </svg>
      );
    case 'jarak':
      return (
        <svg viewBox="0 0 320 220" aria-hidden="true">
          <rect className="s" x="20" y="76" width="80" height="54" rx="8" strokeWidth={4} />
          <circle className="f" cx="42" cy="103" r="13" />
          <circle className="f" cx="78" cy="103" r="13" />
          <g transform="translate(106 103)">
            <path className="s us" d="M0 -22A26 26 0 0 1 0 22" stroke="var(--acc,#ff4f00)" strokeWidth={4} />
            <path className="s us" d="M0 -22A26 26 0 0 1 0 22" stroke="var(--acc,#ff4f00)" strokeWidth={4} />
            <path className="s us" d="M0 -22A26 26 0 0 1 0 22" stroke="var(--acc,#ff4f00)" strokeWidth={4} />
          </g>
          <rect className="fa obj" x="252" y="60" width="48" height="88" rx="6" />
          <path className="s" d="M20 184H300" strokeWidth={3} />
        </svg>
      );
  }
}
