'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Clock, ScanLine, Sparkles, CalendarCheck } from 'lucide-react';
import { SiteNav, SiteFooter, In, Glass, C } from '@/components/site/chrome';
import { Seal, Stamp, Medal } from '@/components/dash/brand';
import { ServiceGlyph, glyphFor } from '@/components/dash/art';

const MENU = [
  { group: 'Hair', items: [
    { name: 'Signature Cut', note: 'Consultation, precision cut and styling', min: 45, price: 120 },
    { name: 'Kids Cut', note: 'For under 12s, with the same care', min: 30, price: 70 },
  ] },
  { group: 'Shave and beard', items: [
    { name: 'Hot Towel Shave', note: 'Straight razor, hot towels and balm', min: 30, price: 90 },
    { name: 'Beard Sculpt', note: 'Shape, line-up and beard oil', min: 25, price: 70 },
  ] },
  { group: 'Care and together', items: [
    { name: 'Black Mask & Facial', note: 'A deep clean after the cut', min: 35, price: 110 },
    { name: 'Cut & Beard', note: 'The signature cut with a full beard sculpt', min: 60, price: 170 },
  ] },
];

const TILE: Record<string, string> = {
  cut: 'linear-gradient(160deg,#2E5A4D,#1B3B36)',
  shave: 'linear-gradient(160deg,#A3384A,#7A1F2D)',
  beard: 'linear-gradient(160deg,#5A4030,#2D1B14)',
  care: 'linear-gradient(160deg,#E2CC9C,#B8955A)',
};

const LADDER = [
  { at: 5, name: '50% off any cut', tone: 'champagne' as const },
  { at: 8, name: 'A free Beard Sculpt', tone: 'walnut' as const },
  { at: 10, name: 'A free Signature Cut', tone: 'oxblood' as const },
  { at: 20, name: 'The full ritual', tone: 'green' as const },
];

const TEAM = [
  { name: 'Karim Benali', since: 2024, does: 'Skin fades and textured crops', i: 'KB', g: 'linear-gradient(150deg,#2E5A4D,#1B3B36)' },
  { name: 'Omar Tazi', since: 2025, does: 'Hot towel shaves', i: 'OT', g: 'linear-gradient(150deg,#A3384A,#7A1F2D)' },
  { name: 'Hamza Idrissi', since: 2025, does: 'Beard shaping and line-ups', i: 'HI', g: 'linear-gradient(150deg,#E2CC9C,#B8955A)' },
  { name: 'Youssef Alaoui', since: 2025, does: 'Classic cuts and kids', i: 'YA', g: 'linear-gradient(150deg,#5A4030,#2D1B14)' },
  { name: 'Mehdi Chraibi', since: 2026, does: 'Modern crops and colour', i: 'MC', g: 'linear-gradient(150deg,#3F6F62,#244A40)' },
];

const HOURS = [
  ['Monday to Friday', '09:00 – 20:00'],
  ['Saturday', '09:00 – 20:00'],
  ['Sunday', '09:00 – 14:00'],
];

const SURFACE = { boxShadow: '0 0 0 .5px rgba(0,0,0,.06), 0 1px 3px rgba(0,0,0,.04), 0 18px 40px -28px rgba(0,0,0,.22)' };

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className="text-[13px] font-semibold tracking-[-0.005em]" style={{ color: light ? C.champagne : C.oxblood }}>{children}</p>;
}

export default function Home() {
  const hero = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <main className="overflow-x-clip">
      <SiteNav />

      {/* Hero */}
      <section ref={hero} className="relative pt-[92px] md:pt-[120px]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[620px]" style={{ background: 'radial-gradient(60% 55% at 20% 0%, rgba(201,166,106,.22), transparent 70%), radial-gradient(50% 50% at 85% 10%, rgba(27,59,54,.12), transparent 70%)' }} />
        <div className="relative mx-auto max-w-[1120px] px-5 md:px-8">
          <In><Eyebrow>Maison de barbier · Est. 1995</Eyebrow></In>
          <In d={0.06}>
            <h1 className="mt-3 max-w-[820px] text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[64px] md:text-[84px]">
              A proper cut, <em className="brand-serif font-medium tracking-[-0.01em]" style={{ color: C.oxblood }}>unhurried.</em>
            </h1>
          </In>
          <In d={0.12}>
            <div className="mt-5 flex flex-col gap-6 md:mt-6 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[520px] text-[17px] leading-[1.5] text-[#6E6E73] md:text-[19px]">
                Straight razors, hot towels and barbers who learn how you like it. Book a sitting in a minute, and every tenth one is on the house.
              </p>
              <div className="flex items-center gap-3">
                <Link href="/reservations/new" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-medium text-white shadow-[0_10px_24px_-12px_rgba(27,59,54,.8)] transition-transform active:scale-[.97]" style={{ background: 'linear-gradient(180deg,#275247,#1B3B36)' }}>
                  Book a sitting <ArrowRight size={16} strokeWidth={2} />
                </Link>
                <a href="#menu" className="rounded-full px-4 py-3 text-[15px] font-medium transition-opacity hover:opacity-70" style={{ color: C.green }}>
                  See the menu
                </a>
              </div>
            </div>
          </In>

          <In d={0.2} y={30}>
            <div className="relative mt-9 overflow-hidden rounded-[24px] md:mt-14 md:rounded-[32px]" style={{ boxShadow: '0 40px 80px -40px rgba(16,36,31,.55)' }}>
              <motion.div style={{ scale, y: lift }} className="aspect-[4/5] sm:aspect-[16/10] md:aspect-[16/8.4]">
                <img src="/images/shop/chairs.jpg" alt="Three leather chairs under copper lamps at Barbaros" className="h-full w-full object-cover object-[50%_60%]" />
              </motion.div>
              <div aria-hidden className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(16,36,31,0) 45%, rgba(16,36,31,.55) 100%)' }} />
              <Glass className="absolute bottom-4 left-4 right-4 flex items-center gap-3 p-3 sm:right-auto sm:w-[340px] md:bottom-7 md:left-7 md:p-3.5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: TILE.cut }}>
                  <CalendarCheck size={20} strokeWidth={1.8} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] text-[#6E6E73]">Next free chair</p>
                  <p className="text-[15px] font-semibold tracking-[-0.01em]">Today, 16:30 · Karim</p>
                </div>
                <Link href="/reservations/new" className="rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-white" style={{ background: C.green }}>Book</Link>
              </Glass>
              <Glass className="absolute right-7 top-7 hidden items-center gap-2 px-3 py-2 md:flex">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34C759] opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#34C759]" /></span>
                <span className="text-[13px] font-medium">Open now · until 20:00</span>
              </Glass>
            </div>
          </In>

          <div className="mt-10 grid grid-cols-2 gap-y-7 border-b border-black/[.08] pb-10 sm:grid-cols-4 md:mt-14 md:pb-14">
            {[
              ['1995', 'the year the first chair went in'],
              ['5', 'barbers on the bench'],
              ['25 min', 'the shortest sitting'],
              ['10th', 'sitting is on the house'],
            ].map(([n, l], i) => (
              <In key={n} d={0.05 * i}>
                <div className={`${i % 2 ? 'border-l border-black/[.08] pl-5' : ''} ${i ? 'sm:border-l sm:border-black/[.08] sm:pl-6' : ''}`}>
                  <p className="text-[28px] font-semibold tracking-[-0.03em] md:text-[34px]">{n}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-[#6E6E73]">{l}</p>
                </div>
              </In>
            ))}
          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="scroll-mt-16 py-16 md:py-28">
        <div className="mx-auto grid max-w-[1120px] gap-10 px-5 md:grid-cols-[1fr_1.25fr] md:gap-16 md:px-8">
          <div className="md:sticky md:top-28 md:self-start">
            <In><Eyebrow>The menu</Eyebrow></In>
            <In d={0.05}>
              <h2 className="mt-2 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[52px]">
                Six things, <em className="brand-serif font-medium" style={{ color: C.oxblood }}>done properly.</em>
              </h2>
            </In>
            <In d={0.1}>
              <p className="mt-4 max-w-[400px] text-[17px] leading-[1.5] text-[#6E6E73]">Prices are in dirhams and include the wash, the hot towel and the finish. Nothing is added at the till.</p>
            </In>
            <In d={0.15}>
              <div className="relative mt-8 hidden overflow-hidden rounded-[22px] md:block" style={{ boxShadow: '0 30px 60px -36px rgba(0,0,0,.5)' }}>
                <img src="/images/shop/shave.jpg" alt="A barber trimming a client's beard with scissors" className="aspect-[4/3] w-full object-cover" />
              </div>
            </In>
          </div>
          <div className="space-y-7">
            {MENU.map((g, gi) => (
              <In key={g.group} d={0.05 * gi}>
                <p className="mb-2 px-1 text-[13px] font-medium text-[#6E6E73]">{g.group}</p>
                <div className="overflow-hidden rounded-[20px] bg-white" style={SURFACE}>
                  {g.items.map((s, i) => (
                    <div key={s.name} className="relative flex items-center gap-4 px-4 py-4 md:px-5 md:py-[18px]">
                      {i > 0 && <span aria-hidden className="absolute right-0 top-0 h-px bg-black/[.07]" style={{ left: 80 }} />}
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[14px]" style={{ background: TILE[glyphFor(s.name)] }}>
                        <ServiceGlyph kind={glyphFor(s.name)} size={22} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[17px] font-semibold tracking-[-0.015em]">{s.name}</p>
                        <p className="mt-0.5 text-[14px] leading-snug text-[#6E6E73]">{s.note}</p>
                        <p className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-[#6E6E73]"><Clock size={12} /> {s.min} min</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[22px] font-semibold leading-none tracking-[-0.03em]">{s.price}</p>
                        <p className="mt-1 text-[11px] font-medium text-[#6E6E73]">MAD</p>
                      </div>
                    </div>
                  ))}
                </div>
              </In>
            ))}
            <In>
              <Link href="/reservations/new" className="group flex items-center justify-between rounded-[20px] px-5 py-4 text-white" style={{ background: 'linear-gradient(120deg,#275247,#1B3B36 60%,#10241F)' }}>
                <span>
                  <span className="block text-[17px] font-semibold tracking-[-0.015em]">Pick a time that suits you</span>
                  <span className="text-[14px] text-white/70">Most requests are confirmed within the hour</span>
                </span>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5"><ArrowRight size={18} /></span>
              </Link>
            </In>
          </div>
        </div>
      </section>

      {/* Carnet */}
      <section id="carnet" className="scroll-mt-16 px-3 md:px-6">
        <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[28px] md:rounded-[40px]" style={{ background: 'radial-gradient(80% 70% at 85% 10%, rgba(201,166,106,.22), transparent 60%), radial-gradient(60% 60% at 0% 100%, rgba(139,38,53,.3), transparent 60%), linear-gradient(160deg,#21473F,#1B3B36 45%,#0E201B)' }}>
          <div aria-hidden className="absolute -right-24 -top-24 opacity-[.07]"><Seal size={420} color={C.cream} /></div>
          <div className="relative grid gap-12 px-5 py-14 md:grid-cols-2 md:gap-16 md:px-16 md:py-24">
            <div>
              <In><Eyebrow light>The carnet</Eyebrow></In>
              <In d={0.05}>
                <h2 className="mt-2 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] text-[#F7F1E6] md:text-[52px]">
                  Ten stamps. <em className="brand-serif font-medium" style={{ color: C.champagne }}>The tenth is on us.</em>
                </h2>
              </In>
              <In d={0.1}>
                <p className="mt-4 max-w-[440px] text-[17px] leading-[1.5] text-[#F3E7CF]/75">Every member gets a carnet on their phone. Your barber scans it at the chair, the stamp lands straight away, and rewards unlock as you go.</p>
              </In>
              <div className="mt-8 overflow-hidden rounded-[18px] bg-white/[.06] ring-1 ring-white/10">
                {([
                  [ScanLine, 'Scanned at the chair', 'No paper card to lose and nothing to install.'],
                  [Sparkles, 'Rewards along the way', 'Not only the tenth: there is something at 5, 8 and 20 too.'],
                  [CalendarCheck, 'Your sittings in one place', 'Book, move a time and see what you had last time.'],
                ] as const).map(([I, t, d], i) => (
                  <div key={t} className={`flex gap-3.5 px-4 py-3.5 ${i ? 'border-t border-white/[.08]' : ''}`}>
                    <I size={20} strokeWidth={1.7} className="mt-0.5 shrink-0" style={{ color: C.champagne }} />
                    <div>
                      <p className="text-[15px] font-semibold text-[#F7F1E6]">{t}</p>
                      <p className="text-[14px] leading-snug text-[#F3E7CF]/65">{d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <In d={0.1}>
                <Link href="/register" className="mt-8 inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold" style={{ background: 'linear-gradient(180deg,#F6E8C9,#DCC08A)', color: '#2D1B14' }}>
                  Get your carnet <ArrowRight size={16} />
                </Link>
              </In>
            </div>

            <div className="flex flex-col justify-center gap-5">
              <In y={30}>
                <div className="relative mx-auto w-full max-w-[440px] rounded-[22px] p-5 md:p-6" style={{ background: 'linear-gradient(180deg,#FBF6EC,#F1E6D1)', boxShadow: '0 40px 70px -30px rgba(0,0,0,.6), inset 0 0 0 1px rgba(255,255,255,.6)' }}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="brand-serif text-[22px] italic" style={{ color: '#2D1B14', fontWeight: 500 }}>Barbaros</p>
                      <p className="text-[11px] font-semibold uppercase tracking-[.16em] text-[#8A7660]">Carnet N° 1001</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] text-[#8A7660]">Yassine A.</p>
                      <p className="text-[15px] font-semibold" style={{ color: C.green }}>7 of 10</p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-5 gap-2.5">
                    {Array.from({ length: 10 }, (_, i) => (
                      <div key={i} className="relative grid aspect-square place-items-center rounded-full" style={{ border: i < 7 ? 'none' : '1.5px dashed rgba(45,27,20,.22)', background: i === 9 ? 'rgba(139,38,53,.07)' : 'transparent' }}>
                        {i < 7 ? (
                          <motion.span initial={{ scale: 1.6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.25 + i * 0.09, type: 'spring', stiffness: 380, damping: 18 }}>
                            <Stamp size={46} turn={[-8, 6, -3, 9, -11, 4, -6][i]} color={i % 3 === 1 ? C.green : C.oxblood} />
                          </motion.span>
                        ) : i === 9 ? (
                          <span className="text-center text-[9px] font-semibold uppercase leading-tight tracking-[.08em]" style={{ color: C.oxblood }}>On the<br />house</span>
                        ) : (
                          <span className="text-[13px] font-medium text-[#A8977E]">{i + 1}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#2D1B14]/10">
                    <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${C.green}, #3F7A68)` }} initial={{ width: 0 }} whileInView={{ width: '70%' }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} />
                  </div>
                  <p className="mt-2 text-[13px] text-[#6B5B48]">Three more sittings to a free Signature Cut</p>
                </div>
              </In>
              <In d={0.1}>
                <div className="mx-auto grid w-full max-w-[440px] grid-cols-4 gap-2">
                  {LADDER.map((r) => (
                    <div key={r.at} className="flex flex-col items-center rounded-2xl bg-white/[.06] px-1.5 py-3 text-center ring-1 ring-white/10">
                      <Medal n={r.at} tone={r.tone} size={40} />
                      <p className="mt-2 text-[12px] leading-tight text-[#F3E7CF]/85">{r.name}</p>
                    </div>
                  ))}
                </div>
              </In>
            </div>
          </div>
        </div>
      </section>

      {/* The chair */}
      <section id="chair" className="scroll-mt-16 py-16 md:py-28">
        <div className="mx-auto max-w-[1120px] px-5 md:px-8">
          <In><Eyebrow>The chair</Eyebrow></In>
          <In d={0.05}>
            <h2 className="mt-2 max-w-[760px] text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[52px]">
              Barbers who remember <em className="brand-serif font-medium" style={{ color: C.oxblood }}>how you like it.</em>
            </h2>
          </In>
          <div className="mt-10 grid gap-4 md:grid-cols-12 md:gap-5">
            <In className="md:col-span-5" y={24}>
              <div className="relative h-full overflow-hidden rounded-[24px]" style={{ boxShadow: '0 30px 60px -36px rgba(0,0,0,.55)' }}>
                <img src="/images/shop/fade.jpg" alt="A barber finishing a skin fade with a straight razor" className="aspect-[4/5] h-full w-full object-cover object-top" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,transparent 55%,rgba(0,0,0,.62))' }} />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-[13px] text-white/75">Asked for most this month</p>
                  <p className="text-[20px] font-semibold tracking-[-0.02em]">The Signature Cut, 168 times</p>
                </div>
              </div>
            </In>
            <div className="grid gap-4 md:col-span-7 md:gap-5">
              <In y={24}>
                <div className="overflow-hidden rounded-[24px] bg-white" style={SURFACE}>
                  {TEAM.map((t, i) => (
                    <div key={t.name} className="relative flex items-center gap-3.5 px-4 py-3 md:px-5">
                      {i > 0 && <span aria-hidden className="absolute right-0 top-0 h-px bg-black/[.07]" style={{ left: 74 }} />}
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[14px] font-semibold text-white" style={{ background: t.g }}>{t.i}</div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-semibold tracking-[-0.01em]">{t.name}</p>
                        <p className="text-[14px] leading-snug text-[#6E6E73]">{t.does}</p>
                      </div>
                      <p className="shrink-0 self-start pt-0.5 text-[13px] text-[#6E6E73]">Since {t.since}</p>
                    </div>
                  ))}
                </div>
              </In>
              <div className="grid grid-cols-2 gap-4 md:gap-5">
                <In y={24}>
                  <div className="overflow-hidden rounded-[24px]" style={{ boxShadow: '0 30px 60px -36px rgba(0,0,0,.5)' }}>
                    <img src="/images/shop/lamps.jpg" alt="Copper lamps over the mirrors" className="aspect-square w-full object-cover" />
                  </div>
                </In>
                <In y={24} d={0.06}>
                  <div className="flex aspect-square flex-col justify-between rounded-[24px] p-4 text-white md:p-5" style={{ background: 'linear-gradient(160deg,#A3384A,#7A1F2D 60%,#5A1420)' }}>
                    <Seal size={40} color={C.cream} />
                    <div>
                      <p className="text-[34px] font-semibold leading-none tracking-[-0.03em] md:text-[44px]">92%</p>
                      <p className="mt-1.5 text-[13px] leading-snug text-white/80 md:text-[14px]">of members come back to the same barber</p>
                    </div>
                  </div>
                </In>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visit */}
      <section id="visit" className="scroll-mt-16 pb-20 md:pb-28">
        <div className="mx-auto grid max-w-[1120px] gap-4 px-5 md:grid-cols-2 md:gap-5 md:px-8">
          <In>
            <div className="h-full rounded-[24px] bg-white p-6 md:p-8" style={SURFACE}>
              <Eyebrow>Hours</Eyebrow>
              <h3 className="mt-2 text-[28px] font-semibold tracking-[-0.03em]">Come in any day.</h3>
              <div className="mt-5">
                {HOURS.map(([d, h], i) => (
                  <div key={d} className={`flex items-center justify-between py-3 text-[15px] ${i ? 'border-t border-black/[.07]' : ''}`}>
                    <span>{d}</span>
                    <span className="font-medium tabular-nums">{h}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[13px] text-[#6E6E73]">Walk-ins are welcome when a chair is free. Bookings are seen first.</p>
            </div>
          </In>
          <In d={0.06}>
            <div className="relative flex h-full min-h-[320px] flex-col justify-between overflow-hidden rounded-[24px] p-6 text-white md:p-8">
              <img src="/images/shop/chair-detail.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg,rgba(16,36,31,.55),rgba(16,36,31,.92))' }} />
              <div className="relative">
                <Eyebrow light>Book</Eyebrow>
                <h3 className="mt-2 max-w-[340px] text-[28px] font-semibold leading-tight tracking-[-0.03em]">Your chair is a minute away.</h3>
              </div>
              <div className="relative mt-8 flex flex-wrap gap-3">
                <Link href="/reservations/new" className="rounded-full bg-white px-5 py-3 text-[15px] font-semibold" style={{ color: C.green }}>Book a sitting</Link>
                <Link href="/login" className="rounded-full px-5 py-3 text-[15px] font-medium text-white ring-1 ring-white/30">Sign in</Link>
              </div>
            </div>
          </In>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
