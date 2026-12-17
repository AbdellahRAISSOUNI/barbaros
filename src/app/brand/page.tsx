'use client';

import { Seal, Wordmark, Pole, Stamp, BRAND } from '@/components/dash/brand';

const palette = [
  { n: 'Door green', h: BRAND.green, note: 'The shop door. Main colour, sidebar, carnet surround.', ink: '#F8F3EA' },
  { n: 'Oxblood', h: BRAND.oxblood, note: 'The leather chairs. Stamps, the word that matters.', ink: '#F8F3EA' },
  { n: 'Champagne', h: BRAND.champagne, note: 'Brass fittings. Rewards and anything on the house.', ink: BRAND.walnut },
  { n: 'Walnut', h: BRAND.walnut, note: 'The counter. All text.', ink: '#F8F3EA' },
  { n: 'Shaving cream', h: BRAND.cream, note: 'Paper of the carnet and every page.', ink: BRAND.walnut },
];

const voice = [
  { k: 'Greeting', v: 'Salam, Yassine. Your chair is kept for you this week.' },
  { k: 'Progress', v: 'Three more sittings, then the signature cut is on the house.' },
  { k: 'Empty state', v: 'The chair is free. Book your next sitting.' },
  { k: 'Owner', v: 'Salam. Nine chairs booked today.' },
];

export default function BrandBoard() {
  return (
    <div className="dash min-h-screen bg-[var(--paper)] p-10 text-[var(--ink)]">
      <div className="mx-auto grid max-w-[1360px] grid-cols-12 gap-5">
        {/* identity */}
        <div className="relative col-span-5 overflow-hidden rounded-[18px] bg-[var(--forest)] p-10 text-[#F8F3EA]">
          <Pole h={8} className="absolute inset-x-0 top-0" />
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9C39A]">Barbaros · brand board</div>
          <div className="mt-10 flex justify-center"><Seal size={250} ink="#D9C39A" /></div>
          <div className="mt-10 text-center"><Wordmark light size={58} /></div>
          <p className="brand-serif mx-auto mt-5 max-w-[360px] text-center text-[19px] italic leading-snug text-[#F8F3EA]/75">A neighbourhood maison de barbier, three generations at the chair since 1995.</p>
        </div>

        <div className="col-span-7 grid grid-cols-2 gap-5">
          {/* palette */}
          <div className="card col-span-2 p-7">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--mute)]">Palette, taken from the shop</div>
            <div className="mt-5 grid grid-cols-5 gap-3">
              {palette.map((p) => (
                <div key={p.n}>
                  <div className="flex h-[120px] items-end rounded-[12px] p-3 ring-1 ring-black/5" style={{ background: p.h, color: p.ink }}><span className="num text-[12px] opacity-80">{p.h}</span></div>
                  <div className="brand-serif mt-2.5 text-[17px]">{p.n}</div>
                  <div className="mt-0.5 text-[12px] leading-snug text-[var(--mute)]">{p.note}</div>
                </div>
              ))}
            </div>
          </div>
          {/* type */}
          <div className="card p-7">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--mute)]">Type</div>
            <div className="brand-serif mt-4 text-[54px] leading-none">Aa <em className="text-[var(--clay)]">Aa</em></div>
            <div className="mt-2 text-[14px]"><b className="font-semibold">Fraunces</b> for the shop's voice: names, headlines, numbers.</div>
            <div className="mt-5 text-[30px] font-semibold leading-none tracking-[-0.02em]">Aa 0123</div>
            <div className="mt-2 text-[14px]"><b className="font-semibold">Inter Tight</b> for everything you read and tap.</div>
          </div>
          {/* motif */}
          <div className="card p-7">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--mute)]">Signature marks</div>
            <Pole h={14} className="mt-5 rounded-full" />
            <div className="mt-2 text-[12.5px] text-[var(--mute)]">The pole band tops every hero card.</div>
            <div className="mt-5 flex items-center gap-4">
              <Stamp size={64} turn={-10} /><Stamp size={64} turn={6} /><Stamp size={64} turn={-3} color={BRAND.green} />
            </div>
            <div className="mt-2 text-[12.5px] text-[var(--mute)]">A rubber stamp for each sitting on the carnet.</div>
          </div>
        </div>

        {/* voice */}
        <div className="card col-span-12 grid grid-cols-4 gap-6 p-7">
          {voice.map((v) => (
            <div key={v.k}>
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--clay)]">{v.k}</div>
              <div className="brand-serif mt-2 text-[21px] leading-snug">&ldquo;{v.v}&rdquo;</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
