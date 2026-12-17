'use client';

import { useId } from 'react';

/* Barbaros brand kit: the seal, the wordmark, the pole band and the rubber stamp.
   Rooted in the shop's own sign: deep door green, oxblood, champagne, est. 1995. */

export const BRAND = {
  green: '#1B3B36', oxblood: '#8B2635', champagne: '#D9C39A', cream: '#F8F3EA', walnut: '#2D1B14',
};

let sealN = 0;
/** Round seal like a shop stamp: ring text, crossed razor and comb, an italic B. */
export function Seal({ size = 96, color = BRAND.oxblood, fill = 'none', ink, className = '', spin = false }: { size?: number; color?: string; fill?: string; ink?: string; className?: string; spin?: boolean }) {
  const id = `seal-${++sealN}`;
  const c = ink || color;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className={className} aria-label="Barbaros seal">
      <defs><path id={id} d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" /></defs>
      <circle cx="60" cy="60" r="57" fill={fill} stroke={c} strokeWidth="2" />
      <circle cx="60" cy="60" r="52" fill="none" stroke={c} strokeWidth=".8" />
      <circle cx="60" cy="60" r="34" fill="none" stroke={c} strokeWidth=".8" />
      <g className={spin ? 'origin-center animate-[spin_40s_linear_infinite]' : ''} style={{ transformOrigin: '60px 60px' }}>
        <text fill={c} fontSize="8.4" letterSpacing="0" fontFamily="var(--font-dash), sans-serif" fontWeight="600">
          <textPath href={`#${id}`} startOffset="0" textLength="266" lengthAdjust="spacing">BARBAROS · MAISON DE BARBIER · EST. 1995 ·</textPath>
        </text>
      </g>
      <text x="60" y="73" textAnchor="middle" fill={c} fontSize="40" fontStyle="italic" fontFamily="var(--font-brand), serif" fontWeight="500">B</text>
      <path d="M44 86 l32 -8" stroke={c} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M47 41 h26" stroke={c} strokeWidth="1" />
      <circle cx="60" cy="41" r="2" fill={c} />
    </svg>
  );
}

/** Wordmark: italic Fraunces with its date, the way the sign over the door reads. */
export function Wordmark({ light = false, size = 22, date = true }: { light?: boolean; size?: number; date?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-2" style={{ color: light ? BRAND.cream : BRAND.walnut }}>
      <span className="brand-serif italic leading-none" style={{ fontSize: size, fontWeight: 500, letterSpacing: '-0.01em' }}>Barbaros</span>
      {date && <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] opacity-60">Est. 1995</span>}
    </span>
  );
}

/** The barber-pole band: oxblood, cream and door green on the diagonal. */
export function Pole({ className = '', h = 6, moving = false }: { className?: string; h?: number; moving?: boolean }) {
  return <div aria-hidden className={`pole ${moving ? 'pole-move' : ''} ${className}`} style={{ height: h }} />;
}

/** A rubber stamp pressed into the carnet: small seal, slightly turned, ink a little uneven. */
export function Stamp({ size = 54, turn = -8, color = BRAND.oxblood, label }: { size?: number; turn?: number; color?: string; label?: string }) {
  const f = useId().replace(/:/g, '');
  return (
    <span className="stamp relative inline-flex items-center justify-center" style={{ width: size, height: size, transform: `rotate(${turn}deg)`, color }}>
      <svg viewBox="0 0 60 60" width={size} height={size} aria-hidden>
        <defs><filter id={f}><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed={Math.abs(turn)} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.85 1.32" /><feComposite in="SourceGraphic" operator="in" /></filter></defs>
        <g filter={`url(#${f})`}>
        <circle cx="30" cy="30" r="27" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="30" cy="30" r="22.5" fill="none" stroke="currentColor" strokeWidth=".9" />
        <text x="30" y="36.5" textAnchor="middle" fill="currentColor" fontSize="20" fontStyle="italic" fontFamily="var(--font-brand), serif" fontWeight="600">B</text>
        {label && <text x="30" y="48" textAnchor="middle" fill="currentColor" fontSize="6" letterSpacing="1" fontFamily="var(--font-dash), sans-serif" fontWeight="700">{label}</text>}
        </g>
      </svg>
    </span>
  );
}

/* A struck medallion in the house style: scalloped rim, fine rings, Fraunces numeral. */
export function Medal({ n, tone = 'green', locked = false, size = 56, label }: { n: number | string; tone?: 'green' | 'oxblood' | 'champagne' | 'walnut'; locked?: boolean; size?: number; label?: string }) {
  const id = useId().replace(/:/g, '');
  const pal = {
    green: ['#2E5A4D', '#1B3B36', '#F3E7CF'],
    oxblood: ['#A3384A', '#7A1F2D', '#F8EAD8'],
    champagne: ['#E2CC9C', '#B8955A', '#3A2614'],
    walnut: ['#5A4030', '#2D1B14', '#EBD9B8'],
  }[tone];
  const [hi, lo, ink] = locked ? ['#ECE3D5', '#D6C8B4', '#6E5E52'] : pal;
  const pts = Array.from({ length: 48 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2, r = i % 2 ? 46 : 49;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label={label} className="drop-shadow-[0_6px_10px_rgba(45,27,20,.18)]">
      <defs>
        <radialGradient id={`m${id}`} cx="35%" cy="28%" r="80%"><stop offset="0" stopColor={hi} /><stop offset="1" stopColor={lo} /></radialGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".45" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <polygon points={pts} fill={`url(#m${id})`} />
      <circle cx="50" cy="50" r="38" fill="none" stroke={ink} strokeOpacity=".55" strokeWidth="1.2" />
      <circle cx="50" cy="50" r="34" fill="none" stroke={ink} strokeOpacity=".3" strokeWidth=".8" strokeDasharray="1.6 2.4" />
      <text x="50" y="61" textAnchor="middle" fill={ink} fontSize={String(n).length > 2 ? 26 : 32} fontStyle="italic" fontFamily="var(--font-brand), serif" fontWeight="500">{n}</text>
      <ellipse cx="50" cy="30" rx="34" ry="20" fill={`url(#s${id})`} />
    </svg>
  );
}

/* A short section rule with the seal dot, used under eyebrows. */
export function Flourish({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 8" className={`h-2 w-[84px] ${className}`} aria-hidden>
      <path d="M0 4h50M70 4h50" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="4" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="60" cy="4" r="1" fill="currentColor" />
    </svg>
  );
}
