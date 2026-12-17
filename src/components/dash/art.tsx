/**
 * Barbaros spot illustrations. Flat shapes, two tones per surface (a light face
 * and a darker underside) so they sit with the tactile buttons. Drawn for this
 * app; no stock icon sets.
 */
type P = { size?: number; className?: string };

export function GiftArt({ size = 64, className = '' }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="58" rx="20" ry="3.5" fill="#000" opacity=".12" />
      <rect x="11" y="28" width="42" height="27" rx="5" fill="#C0582F" />
      <rect x="11" y="28" width="42" height="22" rx="5" fill="#D46A3F" />
      <rect x="8" y="20" width="48" height="12" rx="4" fill="#E07B4F" />
      <rect x="8" y="27" width="48" height="5" rx="2.5" fill="#C0582F" opacity=".5" />
      <rect x="28" y="20" width="8" height="35" fill="#F2B33D" />
      <rect x="28" y="48" width="8" height="7" fill="#C98C1F" />
      <path d="M32 20c-6-9-15-10-16-5s8 6 16 5z" fill="#F2B33D" />
      <path d="M32 20c6-9 15-10 16-5s-8 6-16 5z" fill="#F2B33D" />
      <path d="M32 20c-4-5-9-6-10-4" stroke="#C98C1F" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="20" r="3.5" fill="#C98C1F" />
      <rect x="14" y="31" width="10" height="3" rx="1.5" fill="#fff" opacity=".35" />
    </svg>
  );
}

export function ScissorsArt({ size = 64, className = '' }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="58" rx="18" ry="3" fill="#000" opacity=".1" />
      <path d="M24 36L46 8" stroke="#9FB3AC" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 36L18 8" stroke="#C9D6D1" strokeWidth="6" strokeLinecap="round" />
      <circle cx="32" cy="26" r="3" fill="#1F4A3E" />
      <circle cx="21" cy="45" r="9" fill="#2A6B4E" />
      <circle cx="21" cy="44" r="9" fill="#3C8C68" />
      <circle cx="21" cy="44" r="4" fill="#F6F2EA" />
      <circle cx="43" cy="45" r="9" fill="#2A6B4E" />
      <circle cx="43" cy="44" r="9" fill="#3C8C68" />
      <circle cx="43" cy="44" r="4" fill="#F6F2EA" />
    </svg>
  );
}

export function RazorArt({ size = 64, className = '' }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="58" rx="18" ry="3" fill="#000" opacity=".1" />
      <rect x="27" y="24" width="10" height="31" rx="5" fill="#A94F2C" />
      <rect x="27" y="24" width="10" height="28" rx="5" fill="#D46A3F" />
      <rect x="29.5" y="30" width="5" height="3" rx="1.5" fill="#fff" opacity=".35" />
      <rect x="29" y="18" width="6" height="8" rx="2" fill="#7A8C86" />
      <rect x="14" y="8" width="36" height="13" rx="4" fill="#9FB3AC" />
      <rect x="14" y="8" width="36" height="10" rx="4" fill="#C9D6D1" />
      <rect x="18" y="11" width="28" height="2.5" rx="1.25" fill="#fff" opacity=".7" />
    </svg>
  );
}

export function TowelArt({ size = 64, className = '' }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <ellipse cx="32" cy="58" rx="20" ry="3" fill="#000" opacity=".1" />
      <path d="M12 38c0-4 3-7 7-7h26c4 0 7 3 7 7v10c0 4-3 7-7 7H19c-4 0-7-3-7-7z" fill="#D9CBB2" />
      <path d="M12 38c0-4 3-7 7-7h26c4 0 7 3 7 7v6c0 4-3 7-7 7H19c-4 0-7-3-7-7z" fill="#F3EADB" />
      <rect x="12" y="40" width="40" height="4" fill="#3C8C68" />
      <path d="M22 30c0-6 3-12 6-12M32 30c0-7 2-15 5-16M42 30c0-6-1-11-3-13" stroke="#C9D6D1" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export const rewardArt = [ScissorsArt, RazorArt, TowelArt];

/** Earned badge: a rounded shield with the threshold on it. Locked ones are flat grey. */
export function BadgeArt({ n, tone = 'leaf', locked = false, size = 56 }: { n: number | string; tone?: 'leaf' | 'sun' | 'clay' | 'forest'; locked?: boolean; size?: number }) {
  const c = locked
    ? ['#E4DDD0', '#D3CABA', '#A79E8E']
    : { leaf: ['#3C8C68', '#2A6B4E', '#fff'], sun: ['#F2B33D', '#C98C1F', '#4A3307'], clay: ['#D46A3F', '#A94F2C', '#fff'], forest: ['#1F4A3E', '#143229', '#F2B33D'] }[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
      <path d="M28 6l18 7v14c0 12-8 20-18 24C18 47 10 39 10 27V13z" fill={c[1]} transform="translate(0 3)" />
      <path d="M28 6l18 7v14c0 12-8 20-18 24C18 47 10 39 10 27V13z" fill={c[0]} />
      {!locked && <path d="M28 10l14 5.5V27c0 9-6 15.5-14 19" fill="#fff" opacity=".12" />}
      <text x="28" y="34" textAnchor="middle" fontFamily="var(--font-dash), Nunito, sans-serif" fontWeight="900" fontSize={String(n).length > 2 ? 13 : 16} fill={c[2]}>{n}</text>
    </svg>
  );
}

/** Podium medal for the team ranking. */
export function MedalArt({ place, size = 34 }: { place: 1 | 2 | 3; size?: number }) {
  const c = { 1: ['#F2B33D', '#C98C1F'], 2: ['#C9D6D1', '#9FB3AC'], 3: ['#E59A6E', '#C0582F'] }[place];
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" aria-hidden>
      <path d="M10 2h5l3 9h-5zM24 2h-5l-3 9h5z" fill="#D46A3F" />
      <circle cx="17" cy="21" r="11" fill={c[1]} />
      <circle cx="17" cy="20" r="11" fill={c[0]} />
      <circle cx="17" cy="20" r="7.5" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
      <text x="17" y="24.5" textAnchor="middle" fontFamily="var(--font-dash), Nunito, sans-serif" fontWeight="900" fontSize="12" fill="#fff">{place}</text>
    </svg>
  );
}

/**
 * The shop front: the brand's arch doorway, a striped awning, the sign, a pole
 * and plants. The one big drawing in the app, used where the member's card lives.
 */
export function Storefront({ className = '', open = true }: { className?: string; open?: boolean }) {
  const stripes = Array.from({ length: 9 });
  return (
    <svg viewBox="0 0 340 236" className={className} aria-hidden>
      <defs>
        <clipPath id="sf-door"><path d="M146 228V130a24 24 0 0 1 48 0v98z" /></clipPath>
        <clipPath id="sf-pole"><rect x="226" y="132" width="14" height="58" rx="7" /></clipPath>
      </defs>
      <ellipse cx="170" cy="229" rx="150" ry="7" fill="#000" opacity=".18" />
      {/* building */}
      <rect x="34" y="52" width="272" height="176" rx="6" fill="#E8DCC6" />
      <path d="M34 210h272v12a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6z" fill="#D9CBB2" />
      {[70, 96, 122].map((y) => <rect key={y} x="46" y={y + 88} width="20" height="5" rx="2.5" fill="#D9CBB2" />)}
      {[70, 96].map((y) => <rect key={y} x="282" y={y + 50} width="14" height="5" rx="2.5" fill="#D9CBB2" />)}
      {/* cornice and sign */}
      <rect x="26" y="40" width="288" height="26" rx="6" fill="#143229" />
      <rect x="26" y="40" width="288" height="22" rx="6" fill="#1F4A3E" />
      <rect x="118" y="20" width="104" height="30" rx="8" fill="#A94F2C" />
      <rect x="118" y="20" width="104" height="27" rx="8" fill="#D46A3F" />
      <text x="170" y="39.5" textAnchor="middle" fontFamily="var(--font-dash), Nunito, sans-serif" fontWeight="900" fontSize="13" letterSpacing="2.4" fill="#FFF6E8">BARBAROS</text>
      <circle cx="132" cy="33.5" r="2.2" fill="#F2B33D" /><circle cx="208" cy="33.5" r="2.2" fill="#F2B33D" />
      {/* awning */}
      <g>
        <rect x="44" y="70" width="252" height="18" fill="#F6F2EA" />
        {stripes.map((_, i) => i % 2 === 0 && <rect key={i} x={44 + i * 28} y="70" width="28" height="18" fill="#3C8C68" />)}
        <path d={'M44 88' + stripes.map((_, i) => ` q14 12 28 0`).join('')} fill="#F6F2EA" />
        {stripes.map((_, i) => i % 2 === 0 && <path key={i} d={`M${44 + i * 28} 88q14 12 28 0z`} fill="#3C8C68" />)}
        <rect x="44" y="70" width="252" height="3" fill="#000" opacity=".08" />
      </g>
      {/* left window: a chair and a mirror */}
      <rect x="52" y="112" width="80" height="70" rx="8" fill="#143229" />
      <rect x="56" y="116" width="72" height="62" rx="6" fill="#24584A" />
      <rect x="64" y="122" width="26" height="30" rx="13" fill="#3C8C68" opacity=".55" />
      <path d="M96 150h18v8h-18z" fill="#D46A3F" /><path d="M98 138a7 7 0 0 1 14 0v12H98z" fill="#C0582F" />
      <rect x="103" y="158" width="4" height="12" fill="#9FB3AC" /><rect x="96" y="169" width="18" height="3" rx="1.5" fill="#9FB3AC" />
      <path d="M56 116l30 0-46 62h-0z" fill="#fff" opacity=".07" />
      <rect x="50" y="180" width="84" height="6" rx="3" fill="#D9CBB2" />
      {/* door */}
      <path d="M140 228V128a30 30 0 0 1 60 0v100z" fill="#A94F2C" />
      <path d="M146 228V130a24 24 0 0 1 48 0v98z" fill={open ? '#2A1A12' : '#5A3423'} />
      <g clipPath="url(#sf-door)">
        {open && <rect x="146" y="150" width="48" height="80" fill="#F2B33D" opacity=".16" />}
        <rect x="168" y="106" width="4" height="122" fill="#000" opacity=".25" />
      </g>
      <circle cx="162" cy="182" r="2.6" fill="#F2B33D" /><circle cx="178" cy="182" r="2.6" fill="#F2B33D" />
      <rect x="136" y="222" width="68" height="6" rx="2" fill="#C9BBA0" />
      {/* open sign */}
      <g transform="translate(152 136)">
        <path d="M18 -8l-8 8M18 -8l8 8" stroke="#C9BBA0" strokeWidth="1.2" />
        <rect x="2" y="0" width="32" height="14" rx="3" fill={open ? '#F2B33D' : '#9FB3AC'} />
        <text x="18" y="10.2" textAnchor="middle" fontFamily="var(--font-dash), Nunito, sans-serif" fontWeight="900" fontSize="7.5" letterSpacing=".6" fill="#4A3307">{open ? 'OPEN' : 'CLOSED'}</text>
      </g>
      {/* right window: plant and price board */}
      <rect x="216" y="112" width="74" height="12" rx="4" fill="#E8DCC6" />
      <rect x="250" y="112" width="40" height="70" rx="8" fill="#143229" />
      <rect x="254" y="116" width="32" height="62" rx="6" fill="#24584A" />
      <rect x="259" y="124" width="22" height="26" rx="3" fill="#F6F2EA" />
      {[130, 136, 142].map((y) => <rect key={y} x="262" y={y} width={y === 136 ? 12 : 16} height="2.4" rx="1.2" fill="#9FB3AC" />)}
      <rect x="248" y="180" width="44" height="6" rx="3" fill="#D9CBB2" />
      {/* pole */}
      <rect x="229" y="124" width="8" height="10" rx="3" fill="#F2B33D" />
      <rect x="226" y="132" width="14" height="58" rx="7" fill="#F6F2EA" />
      <g clipPath="url(#sf-pole)">
        {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M220 ${124 + i * 12}l26 -14v6l-26 14z`} fill={i % 2 ? '#3C8C68' : '#D46A3F'} />)}
        <rect x="235" y="132" width="5" height="58" fill="#000" opacity=".1" />
      </g>
      <rect x="229" y="188" width="8" height="8" rx="3" fill="#F2B33D" />
      <rect x="231" y="196" width="4" height="32" fill="#9FB3AC" />
      {/* lamp */}
      <rect x="111" y="100" width="3" height="10" fill="#143229" />
      <path d="M104 110h17l-3 8h-11z" fill="#143229" /><ellipse cx="112.5" cy="119" rx="5" ry="2" fill="#F2B33D" />
      {/* plants */}
      {[[118, 228], [214, 228]].map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y})`}>
          <path d="M-12 -40c-6-10 2-22 8-24 2 10 0 18-8 24z" fill="#3C8C68" />
          <path d="M2 -42c0-12 10-20 16-20-1 12-6 18-16 20z" fill="#2A6B4E" />
          <path d="M-4 -46c-2-12 4-22 8-24 4 10 2 18-8 24z" fill="#4FA47C" />
          <path d="M-12 -20h24l-3 20h-18z" fill="#A94F2C" /><path d="M-13 -24h26v5h-26z" fill="#D46A3F" />
        </g>
      ))}
    </svg>
  );
}

/** Small white marks that say what each stamped visit was. */
export function ServiceGlyph({ kind, size = 18 }: { kind: 'cut' | 'shave' | 'beard' | 'care'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {kind === 'cut' && (<><circle cx="5.5" cy="14.5" r="2.6" /><circle cx="14.5" cy="14.5" r="2.6" /><path d="M7.4 12.6L15 3M12.6 12.6L5 3" /></>)}
      {kind === 'shave' && (<><path d="M4 4h12v3H4z" /><path d="M10 7v10" /></>)}
      {kind === 'beard' && (<path d="M4 5c0 7 2.5 11 6 11s6-4 6-11M7 11c1.5 1 4.5 1 6 0" />)}
      {kind === 'care' && (<><path d="M3 10c0-3 3-6 7-6s7 3 7 6-3 6-7 6-7-3-7-6z" /><path d="M7 10h6" /></>)}
    </svg>
  );
}

export const glyphFor = (name = ''): 'cut' | 'shave' | 'beard' | 'care' =>
  /shave|towel/i.test(name) ? 'shave' : /beard/i.test(name) && !/cut/i.test(name) ? 'beard' : /facial|mask|care/i.test(name) ? 'care' : 'cut';

/** A torn coupon with a percent mark, for discount rewards. */
export function CouponArt({ size = 64, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <g transform="rotate(-10 32 32)">
        <path d="M8 20h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8z" fill="#A94F2C" transform="translate(0 3)" />
        <path d="M8 20h48v8a4 4 0 0 0 0 8v8H8v-8a4 4 0 0 0 0-8z" fill="#D46A3F" />
        <path d="M40 22v20" stroke="#F6F2EA" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx="20" cy="27" r="3.2" fill="none" stroke="#FFF6E8" strokeWidth="2.6" />
        <circle cx="30" cy="37" r="3.2" fill="none" stroke="#FFF6E8" strokeWidth="2.6" />
        <path d="M31 25L19 39" stroke="#FFF6E8" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="48" cy="32" r="3" fill="#F2B33D" />
      </g>
    </svg>
  );
}
