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
