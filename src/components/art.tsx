import type { ReactNode } from 'react';

const PAL = {
  indigo: { b: '#8cb2d0', d: '#557e9e', n: '#304a68', l: '#c4e2f4', s: '#e4f1fa' },
  sky: { b: '#86c4db', d: '#50889e', n: '#315968', l: '#c8edf8', s: '#def4fe' },
  violet: { b: '#99b7d9', d: '#6388b5', n: '#364f78', l: '#c3ddf5', s: '#e9f3ff' },
};

const W = '#FFFFFF';
const G1 = '#E7E7EA';
const G2 = '#CFCFD4';
const S = '#55555E';

function Art({ children, className, viewBox = '0 0 120 96' }: { children: ReactNode; className?: string; viewBox?: string }) {
  return (
    <svg viewBox={viewBox} className={className} aria-hidden focusable="false">
      {children}
    </svg>
  );
}

const categoryIllustrations: Record<string, string> = {
  sparkles: 'salon', scissors: 'barber', 'spray-can': 'cleaning', 'air-vent': 'aircon',
  'washing-machine': 'laundry', zap: 'electrical', droplets: 'plumbing',
  hammer: 'carpentry', 'paint-roller': 'painting', bug: 'pest-control',
};

export function CategoryArt({ icon, className }: { icon?: string | null; className?: string }) {
  const illustration = icon && categoryIllustrations[icon];
  return <img src={illustration ? `/services/${illustration}.webp` : '/genieone-logo.svg'} alt="" className={className} />;
}

/* ---------------- Banner illustrations (viewBox 0 0 240 180) ----------------
 * They sit on the banner's own background colour, chosen by the team in the admin panel.
 * Note: an element with a CSS animation must not also carry an SVG `transform` attribute
 * (the animation's transform replaces it), so moving pieces are wrapped in a positioned <g>.
 */

export function BathroomBanner({ className }: { className?: string }) {
  const p = PAL.indigo;
  return (
    <Art className={className} viewBox="0 0 240 180">
      <g className="float-slow">
        <ellipse cx="128" cy="168" rx="58" ry="7" fill="#000" opacity={0.1} />
        <rect x="92" y="70" width="70" height="96" rx="18" fill={p.b} />
        <rect x="138" y="74" width="24" height="88" rx="12" fill={p.d} />
        <rect x="102" y="102" width="36" height="38" rx="7" fill={W} />
        <rect x="108" y="112" width="24" height="4" rx="2" fill={p.l} />
        <rect x="108" y="121" width="16" height="4" rx="2" fill={p.l} />
        <rect x="110" y="52" width="32" height="20" rx="4" fill={p.d} />
        <rect x="96" y="28" width="66" height="26" rx="10" fill={p.n} />
        <rect x="160" y="32" width="18" height="13" rx="3" fill={S} />
        <path d="M120 54c-2 12-8 18-14 22" stroke={p.n} strokeWidth="9" strokeLinecap="round" fill="none" />
      </g>
      <g fill={W} stroke="#000" strokeOpacity={0.08} strokeWidth="1.5">
        <circle className="bubble" cx="70" cy="146" r="14" />
        <circle className="bubble" style={{ animationDelay: '-1.6s' }} cx="66" cy="112" r="9" />
        <circle className="bubble" style={{ animationDelay: '-3.1s' }} cx="80" cy="92" r="6" />
        <circle className="bubble" style={{ animationDelay: '-2.2s' }} cx="204" cy="120" r="10" />
      </g>
      <circle cx="196" cy="36" r="3.5" fill={W} />
      <circle cx="210" cy="28" r="2.5" fill={W} />
      <circle cx="212" cy="44" r="3" fill={W} />
      <path d="M214 66l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill={PAL.sky.l} />
    </Art>
  );
}

export function AcBanner({ className }: { className?: string }) {
  const p = PAL.sky;
  return (
    <Art className={className} viewBox="0 0 240 180">
      <g className="float-slow">
        <ellipse cx="124" cy="166" rx="86" ry="7" fill="#000" opacity={0.1} />
        <rect x="30" y="44" width="190" height="70" rx="18" fill={W} />
        <rect x="30" y="94" width="190" height="20" rx="10" fill={G1} />
        <rect x="46" y="101" width="158" height="5" rx="2.5" fill={G2} />
        <rect x="176" y="58" width="30" height="15" rx="4" fill={p.n} />
        <rect x="181" y="62" width="14" height="6" rx="2" fill={p.l} />
        <circle cx="48" cy="60" r="4" fill={PAL.sky.l} />
      </g>
      <path className="float-fast" d="M56 128c10 8 0 16 10 24M96 128c10 8 0 16 10 24M136 128c10 8 0 16 10 24M176 128c10 8 0 16 10 24" stroke={p.b} strokeWidth="5" strokeLinecap="round" fill="none" />
      <g stroke={p.d} strokeWidth="3.5" strokeLinecap="round" transform="translate(104 24)">
        <path d="M0-12v24M-10-6l20 12M-10 6l20-12" />
      </g>
      <g stroke={W} strokeWidth="2.5" strokeLinecap="round" transform="translate(212 24)">
        <path d="M0-8v16M-7-4l14 8M-7 4l14-8" />
      </g>
    </Art>
  );
}

/**
 * Gift box for offer banners. On dark backgrounds it is white with an ice-blue ribbon,
 * on light ones slate blue with a white ribbon. `hole` is the banner colour (the ticket's punched holes).
 */
export function GiftBanner({ className, onDark, hole }: { className?: string; onDark?: boolean; hole: string }) {
  const box = onDark
    ? { face: W, side: '#E6E1FF', lid: '#D8CFFF', lidEdge: '#C2B3FD', ribbon: '#A8DEF0', bowEdge: '#658899' }
    : { face: PAL.violet.b, side: PAL.violet.d, lid: PAL.violet.l, lidEdge: PAL.violet.d, ribbon: W, bowEdge: PAL.violet.n };
  return (
    <Art className={className} viewBox="0 0 240 180">
      <g className="float-slow">
        <ellipse cx="124" cy="166" rx="62" ry="7" fill="#000" opacity={0.18} />
        <path d="M70 80h108v76a8 8 0 0 1-8 8H78a8 8 0 0 1-8-8Z" fill={box.face} />
        <path d="M150 80h28v76a8 8 0 0 1-8 8h-20Z" fill={box.side} />
        <rect x="62" y="62" width="124" height="26" rx="6" fill={box.lid} />
        <rect x="62" y="82" width="124" height="6" rx="3" fill={box.lidEdge} />
        <rect x="114" y="62" width="20" height="102" fill={box.ribbon} />
        <path d="M124 62c-14-24-40-22-36-6 3 11 22 8 36 6Zm0 0c14-24 40-22 36-6-3 11-22 8-36 6Z" fill={box.ribbon} stroke={box.bowEdge} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="124" cy="61" r="6" fill={box.ribbon} stroke={box.bowEdge} strokeWidth="2.5" />
      </g>
      <g transform="translate(184 34) rotate(12)">
        <g className="float-fast">
          <rect x="-26" y="-14" width="52" height="28" rx="6" fill={W} />
          <circle cx="-26" cy="0" r="5" fill={hole} />
          <circle cx="26" cy="0" r="5" fill={hole} />
          <path d="M-14-8v16" stroke={G2} strokeWidth="1.5" strokeDasharray="2 2" />
          <text x="5" y="5" textAnchor="middle" fontSize="14" fontWeight="800" fill={PAL.violet.d}>%</text>
        </g>
      </g>
      <path d="M218 92l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill={onDark ? '#A8DEF0' : W} />
      <circle cx="66" cy="44" r="4" fill={onDark ? W : PAL.violet.l} opacity={0.8} />
      <circle cx="200" cy="150" r="3" fill={onDark ? W : PAL.violet.l} opacity={0.8} />
    </Art>
  );
}
