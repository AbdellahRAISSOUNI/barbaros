'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { CalendarPlus, Clock, QrCode, ArrowRight, Check, Lock, Repeat, User2, Ticket, CalendarDays, Gift } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, Pill, Avatar, mad, ease } from '@/components/dash/ui';
import { Seal, Stamp, Pole, Medal, Flourish } from '@/components/dash/brand';
import { GiftArt, BadgeArt, Storefront, ServiceGlyph, glyphFor, ScissorsArt, RazorArt, TowelArt, CouponArt } from '@/components/dash/art';

interface LoyaltyStatus {
  client: any;
  selectedReward?: any;
  eligibleRewards: any[];
  visitsToNextReward: number;
  progressPercentage: number;
  canRedeem: boolean;
  totalVisits: number;
  currentProgressVisits: number;
  rewardsRedeemed: number;
  milestoneReached: boolean;
}

const DAY = 864e5;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const short = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const dayFmt = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

const BADGES: { n: number; name: string; tone: 'leaf' | 'sun' | 'clay' | 'forest' }[] = [
  { n: 1, name: 'First chair', tone: 'leaf' },
  { n: 10, name: 'Regular', tone: 'sun' },
  { n: 25, name: 'Loyal', tone: 'clay' },
  { n: 50, name: 'Fixture', tone: 'forest' },
  { n: 100, name: 'Legend', tone: 'sun' },
];

const svcNames = (v: any) => (v.services || []).map((s: any) => s.name).join(' + ') || 'Visit';
const svcMinutes = (v: any) => (v.services || []).reduce((a: number, s: any) => a + (s.durationMinutes || 0), 0);

/* ---------- the path ---------- */

function Stop({ i, state, visit }: { i: number; state: 'done' | 'next' | 'todo' | 'goal'; visit?: any }) {
  if (state === 'goal') {
    return (
      <div className="flex flex-col items-center">
        <div className="relative flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[var(--sun)] shadow-[0_4px_0_var(--sun-dark)] sm:h-[66px] sm:w-[66px]">
          <span className="absolute -inset-1.5 rounded-full border-2 border-dashed border-[var(--sun)]/50" />
          <GiftArt size={40} className="sm:hidden" /><GiftArt size={50} className="hidden sm:block" />
        </div>
        <span className="mt-2 text-[11px] font-black uppercase tracking-wide text-[var(--sun)] sm:text-[12px]">Free</span>
      </div>
    );
  }
  if (state === 'done') {
    return (
      <div className="flex flex-col items-center">
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.05, type: 'spring', stiffness: 460, damping: 20 }}
          className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[var(--leaf)] shadow-[0_3px_0_var(--leaf-dark)] ring-[3px] ring-[var(--forest)] sm:h-[46px] sm:w-[46px] sm:shadow-[0_4px_0_var(--leaf-dark)]">
          <span className="sm:hidden"><ServiceGlyph kind={glyphFor(svcNames(visit || {}))} size={15} /></span>
          <span className="hidden sm:block"><ServiceGlyph kind={glyphFor(svcNames(visit || {}))} size={20} /></span>
        </motion.div>
        <span className="mt-2 hidden text-[11.5px] font-bold text-white/55 sm:block">{visit ? short(visit.visitDate) : `#${i + 1}`}</span>
      </div>
    );
  }
  if (state === 'next') {
    return (
      <div className="flex flex-col items-center">
        <div className="relative">
          <motion.span className="absolute inset-0 rounded-full bg-[var(--sun)]" animate={{ scale: [1, 1.6], opacity: [0.5, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
          <div className="relative flex h-[36px] w-[36px] items-center justify-center rounded-full border-[3px] border-[var(--sun)] bg-white text-[14px] font-black text-[var(--forest)] shadow-[0_3px_0_var(--sun-dark)] sm:h-[52px] sm:w-[52px] sm:text-[18px] sm:shadow-[0_4px_0_var(--sun-dark)]">{i + 1}</div>
        </div>
        <span className="mt-2 hidden text-[11.5px] font-black text-[var(--sun)] sm:block">Next</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center">
      <div className="flex h-[32px] w-[32px] items-center justify-center rounded-full border-2 border-dashed border-white/20 text-[12px] font-black text-white/35 sm:h-[46px] sm:w-[46px] sm:text-[15px]">{i + 1}</div>
      <span className="mt-2 hidden text-[11.5px] font-bold text-transparent sm:block">·</span>
    </div>
  );
}

/* ---------- rhythm heatmap ---------- */

function Rhythm({ visits }: { visits: any[] }) {
  const weeks = 18;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const monday = new Date(today.getTime() - ((today.getDay() + 6) % 7) * DAY);
  const start = new Date(monday.getTime() - (weeks - 1) * 7 * DAY);
  const byDay = new Map<string, any>();
  visits.forEach((v) => byDay.set(iso(new Date(v.visitDate)), v));
  const cols = Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => new Date(start.getTime() + (w * 7 + d) * DAY)));
  return (
    <div className="overflow-hidden p-1">
      <div className="grid gap-[5px]" style={{ gridTemplateColumns: `22px repeat(${weeks}, minmax(0, 1fr))` }}>
        <span />
        {cols.map((c, w) => {
          const first = c.find((d) => d.getDate() <= 7 && d.getDay() === 1) || (w === 0 ? c[0] : null);
          return <span key={w} className="h-4 text-[10.5px] font-extrabold uppercase text-[var(--mute)]">{first ? first.toLocaleDateString('en-GB', { month: 'short' }) : ''}</span>;
        })}
        {Array.from({ length: 7 }).map((_, d) => (
          <div key={d} className="contents">
            <span className="flex items-center text-[10.5px] font-bold text-[var(--mute)]">{d % 2 === 0 ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'][d] : ''}</span>
            {cols.map((c, w) => {
              const day = c[d];
              const v = byDay.get(iso(day));
              const future = day > today;
              const isToday = iso(day) === iso(today);
              return (
                <motion.span key={w} title={v ? `${dayFmt(day)} · ${svcNames(v)}` : undefined}
                  initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + w * 0.012, duration: 0.3 }}
                  className={`aspect-square rounded-[3px] ${v ? (v.rewardRedeemed ? 'bg-[var(--sun)]' : 'bg-[var(--leaf)]') : future ? 'bg-transparent' : 'bg-[var(--rule-2)]'} ${isToday ? 'ring-2 ring-[var(--clay)] ring-offset-1' : ''}`} />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- reward row with state ---------- */

function RewardRow({ r, i, state, progress, selected }: { r: any; i: number; state: 'ready' | 'progress' | 'locked'; progress: number; selected: boolean }) {
  return (
    <motion.li initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.05, ease }} className="flex items-center gap-3.5 px-4 py-3.5 sm:px-5">
      <span className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-[14px] ${state === 'ready' ? 'g-wine' : state === 'progress' ? 'g-forest' : 'bg-[rgba(118,98,84,.10)] text-[var(--mute)]'}`}>
        <span className="serif-num text-[20px] leading-none">{r.visitsRequired}</span>
        <span className="mt-0.5 text-[9.5px] font-medium opacity-80">visits</span>
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <div className="flex items-center gap-2"><span className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{r.name}</span>{selected && <span className="shrink-0 text-[12px] font-semibold text-[var(--forest)]">Your goal</span>}</div>
        {state === 'progress' ? (
          <div className="mt-1.5 flex items-center gap-2.5">
            <div className="h-[5px] flex-1 rounded-full bg-[rgba(118,98,84,.12)]"><motion.div className="h-full rounded-full bg-[linear-gradient(90deg,#1B3B36,#3A6B5F)]" initial={{ width: 0 }} animate={{ width: `${(progress / r.visitsRequired) * 100}%` }} transition={{ duration: 0.8, ease, delay: 0.4 }} /></div>
            <span className="num shrink-0 text-[13px] text-[var(--mute)]">{r.visitsRequired - progress} to go</span>
          </div>
        ) : (
          <div className="mt-0.5 truncate text-[13.5px] text-[var(--mute)]">{state === 'locked' ? 'Opens after your current goal' : r.description}</div>
        )}
      </div>
      {state === 'ready' && <span className="g-champagne shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold">Ready</span>}
      {state === 'locked' && <Lock className="h-4 w-4 shrink-0 text-[var(--faint)]" strokeWidth={1.8} />}
    </motion.li>
  );
}
/* ---------- loading skeleton ---------- */

function Skeleton() {
  const b = 'animate-pulse rounded-[20px] bg-[var(--rule-2)]';
  return (
    <div aria-label="Loading your account">
      <div className={`${b} h-10 w-72`} />
      <div className={`${b} mt-3 h-5 w-96 max-w-full`} />
      <div className={`${b} mt-8 h-[300px]`} />
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className={`${b} h-[360px] lg:col-span-5`} />
        <div className={`${b} h-[360px] lg:col-span-7`} />
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function ClientDashboardPage() {
  const { data: session, status } = useSession();
  const [loyalty, setLoyalty] = useState<LoyaltyStatus | null>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [rewards, setRewards] = useState<any[]>([]);
  const [next, setNext] = useState<any | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => null);
    Promise.all([
      get(`/api/loyalty/${session.user.id}`),
      get(`/api/clients/${session.user.id}/visits?limit=40`),
      get('/api/reservations?limit=10'),
      get(`/api/loyalty/${session.user.id}/rewards`),
    ]).then(([l, v, r, rw]) => {
      if (l?.success) setLoyalty(l.loyaltyStatus);
      if (v?.success) setVisits(v.visits || []);
      if (rw?.success) setRewards(rw.rewards || []);
      const today = iso(new Date());
      const upcoming = (r?.reservations || [])
        .filter((x: any) => x.preferredDate >= today && ['pending', 'confirmed', 'contacted'].includes(x.status))
        .sort((a: any, b: any) => (a.preferredDate + a.preferredTime).localeCompare(b.preferredDate + b.preferredTime));
      setNext(upcoming[0] || null);
      setReady(true);
    });
  }, [session]);

  const insights = useMemo(() => {
    const sorted = [...visits].sort((a, b) => +new Date(b.visitDate) - +new Date(a.visitDate));
    const gaps = sorted.slice(0, -1).map((v, i) => (+new Date(v.visitDate) - +new Date(sorted[i + 1].visitDate)) / DAY);
    const gap = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null;
    const count = (key: (v: any) => string) => {
      const m = new Map<string, number>();
      sorted.forEach((v) => m.set(key(v), (m.get(key(v)) || 0) + 1));
      return [...m.entries()].sort((a, b) => b[1] - a[1])[0];
    };
    const fav = sorted.length ? count(svcNames) : null;
    const barber = sorted.length ? count((v) => v.barber || '') : null;
    const paid = sorted.filter((v) => !v.rewardRedeemed && v.totalPrice);
    const spend = paid.length ? paid.reduce((a, v) => a + v.totalPrice, 0) / paid.length : null;
    const due = gap && sorted[0] ? new Date(+new Date(sorted[0].visitDate) + gap * DAY) : null;
    return { sorted, gap, fav, barber, spend, due, last: sorted[0] };
  }, [visits]);

  if (status === 'loading' || (session && !ready)) return <Skeleton />;
  if (!session) {
    return (
      <div className="card mx-auto mt-20 max-w-md p-8 text-center">
        <Storefront className="mx-auto w-[220px]" open={false} />
        <h1 className="mt-6 text-[30px] leading-none">Members only</h1>
        <p className="mt-3 text-[var(--ink-2)]">Sign in to see your visits and rewards.</p>
        <Btn href="/login" className="mt-6">Sign in</Btn>
      </div>
    );
  }

  const first = (session.user?.name || 'Member').split(' ')[0];
  const total = loyalty?.totalVisits ?? 0;
  const goal = loyalty?.selectedReward?.visitsRequired ?? 10;
  const done = Math.min(loyalty?.currentProgressVisits ?? 0, goal);
  const left = Math.max(goal - done, 0);
  const reward = loyalty?.selectedReward?.name || 'first reward';
  const eligible = loyalty?.eligibleRewards || [];
  const pct = Math.round((done / goal) * 100);
  const tier = [...BADGES].reverse().find((b) => total >= b.n);
  const nextBadge = BADGES.find((b) => total < b.n);
  const since = loyalty?.client?.createdAt ? new Date(loyalty.client.createdAt).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : null;
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const pathVisits = insights.sorted.slice(0, done).reverse();
  const allRewards = (rewards.length ? rewards : [...eligible, loyalty?.selectedReward].filter(Boolean))
    .slice().sort((a: any, b: any) => a.visitsRequired - b.visitsRequired);

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={<>Salam, <em className="text-[var(--clay)]">{first}</em>.</>}
        lede={<>Good to have you back. Your chair is kept for you this week.</>}
      />

      <div className="mb-7 sm:mb-9">
        <Rise i={1} className="">
          <div className="g-forest relative overflow-hidden rounded-[22px] p-2 sm:p-4">
            <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.06]" aria-hidden><defs><pattern id="tiles" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M17 3a14 14 0 0 1 14 14v14H3V17A14 14 0 0 1 17 3z" fill="none" stroke="#fff" strokeWidth="1" /></pattern></defs><rect width="100%" height="100%" fill="url(#tiles)" /></svg>
            <div className="paper-scope relative overflow-hidden rounded-[14px] bg-[#FBF6EC] text-[var(--ink)] shadow-[0_1px_0_rgba(255,255,255,.6)_inset]">
              <div className="paper-grain absolute inset-0 opacity-70" />
              <Pole h={7} />
              <div className="relative grid lg:grid-cols-[232px_1fr]">
                {/* stub */}
                <div className="relative flex items-center gap-3.5 border-b border-dashed border-[var(--rule)] p-4 sm:p-5 lg:flex-col lg:items-start lg:justify-between lg:border-b-0 lg:border-r lg:p-7">
                  <span className="absolute -right-[11px] -top-[11px] hidden h-[22px] w-[22px] rounded-full bg-[var(--forest)] lg:block" />
                  <span className="absolute -bottom-[11px] -right-[11px] hidden h-[22px] w-[22px] rounded-full bg-[var(--forest)] lg:block" />
                  <Seal size={60} className="shrink-0 sm:hidden" /><Seal size={92} className="hidden shrink-0 sm:block lg:hidden" />
                  <Seal size={132} className="hidden shrink-0 lg:block" spin />
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[var(--clay)]">Carnet N°{String((loyalty?.rewardsRedeemed ?? 0) + 1).padStart(2, '0')}</div>
                    <div className="brand-serif mt-0.5 text-[19px] italic leading-tight sm:text-[22px]">{session.user?.name || 'Member'}</div>
                    <div className="mt-1 text-[12.5px] text-[var(--mute)]">In the chair since {since || 'this year'}</div>
                  </div>
                </div>
                {/* body */}
                <div className="relative p-4 sm:p-7 lg:pl-9">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--mute)]">Ten sittings, one on the house</div>
                    <div className="num text-[12.5px] text-[var(--mute)]"><span className="font-semibold text-[var(--ink)]">{done}</span> of {goal} stamped</div>
                  </div>
                  <h2 className="mt-2 max-w-[640px] text-[23px] leading-[1.1] sm:text-[40px] sm:leading-[1.05]">
                    {left > 0 ? <><em className="text-[var(--clay)]">{['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][left - 1] || left} more {left === 1 ? 'sitting' : 'sittings'}</em>, then the {reward.toLowerCase().replace(/^free /, '')} is on the house.</> : <>Your {reward.toLowerCase()} is waiting. <em className="text-[var(--clay)]">Ask at the chair.</em></>}
                  </h2>

                  <div className="mt-4 grid grid-cols-5 gap-x-2.5 gap-y-3 sm:mt-6 sm:gap-x-3 sm:gap-y-4 lg:grid-cols-10">
                    {Array.from({ length: goal }).map((_, i) => {
                      const v = pathVisits[i];
                      const isGoal = i === goal - 1;
                      const isNext = i === done && !isGoal;
                      return (
                        <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05, ease }} className="flex flex-col items-center">
                          <div className={`relative flex aspect-square w-full max-w-[66px] items-center justify-center rounded-full ${isGoal ? 'bg-[var(--sun-tint)] ring-1 ring-[var(--sun)]' : 'ring-1 ring-dashed ring-[var(--rule)]'} ${isNext ? '!ring-2 !ring-[var(--forest)] bg-white' : ''}`} style={isGoal || isNext ? {} : { background: 'radial-gradient(circle at 50% 45%, rgba(45,27,20,.035), transparent 70%)' }}>
                            {i < done ? (
                              <motion.span initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35 + i * 0.07, type: 'spring', stiffness: 420, damping: 22 }}>
                                <Stamp size={58} turn={[-12, 7, -4, 10, -9, 3, -6, 8, -2][i % 9]} />
                              </motion.span>
                            ) : isGoal ? (
                              <Gift className="h-6 w-6 text-[var(--sun-dark)]" />
                            ) : isNext ? (
                              <span className="serif-num text-[22px] text-[var(--forest)]">{i + 1}</span>
                            ) : (
                              <span className="serif-num text-[18px] text-[var(--mute)]">{i + 1}</span>
                            )}
                          </div>
                          <div className={`mt-1.5 text-[11px] ${isNext ? 'font-semibold text-[var(--forest)]' : isGoal ? 'font-semibold text-[var(--sun-dark)]' : 'text-[var(--mute)]'}`}>
                            {v ? new Date(v.visitDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : isNext ? 'Next' : isGoal ? 'On the house' : '\u00a0'}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--rule)] pt-4">
                    <div className="grid w-full grid-cols-3 gap-x-4 sm:flex sm:w-auto sm:gap-x-8">
                      {[
                        { k: 'Sittings', v: total },
                        { k: 'On the house', v: loyalty?.rewardsRedeemed ?? 0 },
                        { k: 'Chair rank', v: tier?.name || 'New' },
                      ].map((s) => (
                        <div key={s.k}>
                          <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--mute)]">{s.k}</div>
                          <div className="serif-num text-[20px] leading-tight sm:text-[24px]">{s.v}</div>
                        </div>
                      ))}
                    </div>
                    <div className="hidden text-[13px] italic text-[var(--mute)] brand-serif sm:block">Show this carnet at the chair. We stamp it for you.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Rise>
      </div>
      <div className="grid gap-7 xl:grid-cols-[minmax(0,1fr)_380px]">
        <aside className="min-w-0 space-y-7 xl:order-2">
        <Rise i={2} className="">
          <div className="card flex flex-col overflow-hidden p-0">
            {next ? (
              <>
                <div className="relative h-[150px] sm:h-[200px]">
                  <Image src="/images/barber-chair.jpg" alt="" fill sizes="(min-width:1024px) 480px, 100vw" className="object-cover" priority />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,28,24,0)_10%,rgba(11,28,24,.55)_55%,rgba(11,28,24,.92))]" />
                  <div className="absolute right-3.5 top-3.5">{next.status === 'confirmed' ? <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-[var(--forest)] backdrop-blur"><Check className="h-3.5 w-3.5" strokeWidth={2.6} />Confirmed</span> : <span className="g-champagne rounded-full px-2.5 py-1 text-[12px] font-semibold">Awaiting the shop</span>}</div>
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <div className="text-[13px] font-medium text-white/80">Your next sitting</div>
                    <div className="brand-serif mt-0.5 text-[24px] leading-tight sm:text-[28px]">{new Date(next.preferredDate).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}, {next.preferredTime}</div>
                  </div>
                </div>
                <dl className="inset-rows px-4 sm:px-5" style={{ ['--inset' as any]: '44px' }}>
                  {[
                    { icon: Repeat, k: 'Your usual', v: insights.fav ? insights.fav[0] : '—' },
                    { icon: User2, k: 'Last time with', v: insights.barber ? insights.barber[0] : '—' },
                    { icon: Ticket, k: 'On your card', v: <>Stamp {Math.min(done + 1, goal)} of {goal}</> },
                  ].map((r) => (
                    <div key={r.k} className="flex items-center gap-3 py-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[rgba(27,59,54,.08)] text-[var(--forest)]"><r.icon className="h-4 w-4" strokeWidth={1.8} /></span>
                      <dt className="flex-1 text-[14.5px] text-[var(--mute)]">{r.k}</dt>
                      <dd className="truncate text-right text-[14.5px] font-semibold text-[var(--ink)]">{r.v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="grid grid-cols-2 gap-2.5 p-4 pt-2 sm:p-5 sm:pt-2">
                  <Btn href="/client/reservations" variant="light">Reschedule</Btn>
                  <Btn href="/client/qrcode" variant="dark" icon={QrCode}>Check in</Btn>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                <Storefront className="w-[180px]" />
                <div className="mt-5 text-[19px] font-semibold text-[var(--ink)]">No visit booked</div>
                <p className="mt-1 max-w-[260px] text-[14px] text-[var(--mute)]">{insights.due ? <>You usually come back around {short(insights.due)}.</> : <>Pick a time and your barber will confirm it.</>}</p>
                <Btn href="/client/reservations/new" variant="dark" icon={CalendarPlus} className="mt-5">Book a sitting</Btn>
              </div>
            )}
          </div>
        </Rise>
        <Rise i={3} className="">
          <Panel title="Your rhythm" pad={false}>
            <dl className="inset-rows px-4 sm:px-5" style={{ ['--inset' as any]: '0px' }}>
              {[
                { k: 'You come in', v: insights.gap ? `Every ${insights.gap} days` : '—' },
                { k: 'Next cut due', v: insights.due ? short(insights.due) : '—', hot: true },
                { k: 'Usual chair', v: insights.barber ? insights.barber[0] : '—' },
                { k: 'Per visit', v: insights.spend ? mad(insights.spend) : '—' },
              ].map((r) => (
                <div key={r.k} className="flex items-center justify-between gap-3 py-3">
                  <dt className="text-[14.5px] text-[var(--mute)]">{r.k}</dt>
                  <dd className={`text-[14.5px] font-semibold ${r.hot ? 'text-[var(--clay)]' : 'text-[var(--ink)]'}`}>{r.v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </Rise>
        <Rise i={6} className="">
          <Panel title="Chair ranks" kicker={`${BADGES.filter((b) => total >= b.n).length} of ${BADGES.length} earned`}>
            <div className="grid grid-cols-5 gap-1">
              {BADGES.map((b) => {
                const got = total >= b.n;
                return (
                  <div key={b.n} className="flex flex-col items-center text-center">
                    <div><Medal n={b.n} tone={(['green', 'champagne', 'oxblood', 'walnut', 'champagne'] as const)[BADGES.indexOf(b)]} locked={!got} size={52} /></div>
                    <div className={`mt-1.5 text-[12.5px] font-medium leading-tight ${got ? 'text-[var(--ink)]' : 'text-[var(--mute)]'}`}>{b.name}</div>
                  </div>
                );
              })}
            </div>
            {nextBadge && (
              <div className="mt-5 border-t-[0.5px] border-[rgba(45,27,20,.12)] pt-4">
                <div className="flex items-baseline justify-between"><span className="text-[14.5px] font-semibold text-[var(--ink)]">Next: {nextBadge.name}</span><span className="num text-[13.5px] text-[var(--mute)]">{nextBadge.n - total} more visits</span></div>
                <div className="mt-2 h-[5px] rounded-full bg-[rgba(118,98,84,.12)]">
                  <motion.div className="h-full rounded-full bg-[linear-gradient(90deg,#7A1F2D,#B04557)]" initial={{ width: 0 }} animate={{ width: `${Math.round((total / nextBadge.n) * 100)}%` }} transition={{ duration: 1, ease, delay: 0.4 }} />
                </div>
              </div>
            )}
          </Panel>
        </Rise>
        </aside>

        <div className="min-w-0 space-y-7 xl:order-1">
        <Rise i={4} className="">
          <Panel title="On the house" kicker={eligible.length ? `${eligible.length} ready. Show your card at the chair.` : 'Collect stamps to unlock these'} action={{ label: 'Change goal', href: '/client/rewards' }} pad={false}>
            <ul className="inset-rows" style={{ ['--inset' as any]: '78px' }}>
              {allRewards.map((r: any, i: number) => {
                const isReady = eligible.some((e: any) => e._id === r._id);
                const isGoal = loyalty?.selectedReward?._id === r._id;
                return <RewardRow key={r._id} r={r} i={i} selected={isGoal} progress={done} state={isReady ? 'ready' : isGoal ? 'progress' : 'locked'} />;
              })}
            </ul>
          </Panel>
        </Rise>
        <Rise i={5} className="">
          <Panel title="The ledger" action={{ label: 'Full history', href: '/client/history' }} pad={false}>
            {insights.sorted.length ? (
              <ol className="inset-rows" style={{ ['--inset' as any]: '76px' }}>
                {insights.sorted.slice(0, 5).map((v, i) => (
                  <motion.li key={v._id} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05, ease }} className="flex items-center gap-3.5 px-4 py-3 sm:px-5">
                    <span className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-[12px] ${v.rewardRedeemed ? 'g-champagne' : 'bg-[rgba(118,98,84,.09)] text-[var(--ink)]'}`}>
                      <span className="serif-num text-[18px] leading-none">{new Date(v.visitDate).getDate()}</span>
                      <span className="text-[9.5px] font-semibold uppercase opacity-75">{new Date(v.visitDate).toLocaleDateString('en-GB', { month: 'short' })}</span>
                    </span>
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[15px] font-semibold text-[var(--ink)]">{svcNames(v)}</div>
                      <div className="mt-0.5 truncate text-[13.5px] text-[var(--mute)]">With {v.barber?.split(' ')[0]}{svcMinutes(v) ? ` · ${svcMinutes(v)} min` : ''}</div>
                    </div>
                    <div className="shrink-0 text-right">
                      {v.rewardRedeemed ? <span className="text-[13px] font-semibold text-[#8E6F38]">On the house</span> : <span className="num text-[15px] font-semibold text-[var(--ink)]">{mad(v.totalPrice)}</span>}
                    </div>
                  </motion.li>
                ))}
              </ol>
            ) : (
              <p className="px-5 py-6 text-[14.5px] text-[var(--mute)]">Your visits will show here after your first cut.</p>
            )}
          </Panel>
        </Rise>
        </div>
      </div>
    </div>
  );
}
