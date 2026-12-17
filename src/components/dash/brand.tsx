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
        <defs><filter id={f}><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed={Math.abs(turn)} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.25" /><feComposite in="SourceGraphic" operator="in" /></filter></defs>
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
