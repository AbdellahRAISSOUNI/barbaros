'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, Scissors, Gift, QrCode, ArrowRight, Check, Lock, Flame } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, Loading, Pill, Avatar, mad } from '@/components/dash/ui';
import { GiftArt, BadgeArt, rewardArt } from '@/components/dash/art';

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

const dayFmt = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

const BADGES: { n: number; name: string; tone: 'leaf' | 'sun' | 'clay' | 'forest' }[] = [
  { n: 1, name: 'First chair', tone: 'leaf' },
  { n: 10, name: 'Regular', tone: 'sun' },
  { n: 25, name: 'Loyal', tone: 'clay' },
  { n: 50, name: 'Fixture', tone: 'forest' },
  { n: 100, name: 'Legend', tone: 'sun' },
];

/** One stop on the visit path. */
function Node({ i, done, current, last, goal }: { i: number; done: boolean; current: boolean; last: boolean; goal: number }) {
  if (last) {
    return (
      <div className="relative flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[var(--sun)] shadow-[0_4px_0_var(--sun-dark)] sm:h-[60px] sm:w-[60px]">
        <GiftArt size={34} className="sm:hidden" />
        <GiftArt size={44} className="hidden sm:block" />
      </div>
    );
  }
  if (done) {
    return (
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.25 + i * 0.05, type: 'spring', stiffness: 420, damping: 18 }}
        className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-[var(--leaf)] shadow-[0_3px_0_var(--leaf-dark)] sm:h-[44px] sm:w-[44px] sm:shadow-[0_4px_0_var(--leaf-dark)]">
        <Check className="h-4 w-4 text-white sm:h-5 sm:w-5" strokeWidth={3.4} />
      </motion.div>
    );
  }
  if (current) {
    return (
      <div className="relative">
        <motion.span className="absolute inset-0 rounded-full bg-[var(--sun)]" animate={{ scale: [1, 1.55], opacity: [0.55, 0] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }} />
        <div className="relative flex h-[34px] w-[34px] items-center justify-center rounded-full border-[3px] border-[var(--sun)] bg-white text-[13px] font-black text-[var(--forest)] shadow-[0_3px_0_var(--sun-dark)] sm:h-[50px] sm:w-[50px] sm:text-[17px] sm:shadow-[0_4px_0_var(--sun-dark)]">
          {i + 1}
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white/10 text-[12px] font-black text-white/45 shadow-[0_3px_0_rgba(0,0,0,.18)] sm:h-[44px] sm:w-[44px] sm:text-[15px]">
      {i + 1}
    </div>
  );
}

export default function ClientDashboardPage() {
  const { data: session, status } = useSession();
  const [loyalty, setLoyalty] = useState<LoyaltyStatus | null>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [next, setNext] = useState<any | null>(null);

  useEffect(() => {
    if (!session?.user?.id) return;
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => null);
    Promise.all([
      get(`/api/loyalty/${session.user.id}`),
      get(`/api/clients/${session.user.id}/visits?limit=6`),
      get('/api/reservations?limit=10'),
    ]).then(([l, v, r]) => {
      if (l?.success) setLoyalty(l.loyaltyStatus);
      if (v?.success) setVisits(v.visits || []);
      const today = new Date().toISOString().slice(0, 10);
      const upcoming = (r?.reservations || [])
        .filter((x: any) => x.preferredDate >= today && ['pending', 'confirmed', 'contacted'].includes(x.status))
        .sort((a: any, b: any) => (a.preferredDate + a.preferredTime).localeCompare(b.preferredDate + b.preferredTime));
      setNext(upcoming[0] || null);
    });
  }, [session]);

  if (status === 'loading') return <Loading label="Opening your account" />;
  if (!session) {
    return (
      <div className="card mx-auto mt-20 max-w-md p-8">
        <h1 className="text-[32px] leading-none">Members only</h1>
        <p className="mt-3 text-[var(--ink-2)]">Sign in to see your visits and rewards.</p>
        <Btn href="/login" className="mt-6">Sign in</Btn>
      </div>
    );
  }

  const name = session.user?.name || 'Member';
  const first = name.split(' ')[0];
  const total = loyalty?.totalVisits ?? 0;
  const goal = loyalty?.selectedReward?.visitsRequired ?? 10;
  const done = Math.min(loyalty?.currentProgressVisits ?? 0, goal);
  const left = loyalty?.visitsToNextReward ?? Math.max(goal - done, 0);
  const reward = loyalty?.selectedReward?.name || 'Your first reward';
  const eligible = loyalty?.eligibleRewards || [];
  const pct = Math.round((done / goal) * 100);
  const earned = BADGES.filter((b) => total >= b.n);
  const nextBadge = BADGES.find((b) => total < b.n);

  return (
    <div>
      <PageHeader
        eyebrow="Your membership"
        title={<>Welcome back, {first}</>}
        lede={left > 0 ? <>{left} more {left === 1 ? 'visit' : 'visits'} and your {reward.toLowerCase()} is on the house.</> : <>Your {reward.toLowerCase()} is ready. Ask for it at the chair.</>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <span className="tile inline-flex h-11 items-center gap-2 px-3.5 text-[15px] font-black text-[var(--clay-dark)]"><Flame className="h-[18px] w-[18px] fill-[var(--clay)] text-[var(--clay)]" strokeWidth={2} />{total} <span className="font-bold text-[var(--mute)]">visits</span></span>
            <span className="tile inline-flex h-11 items-center gap-2 px-3.5 text-[15px] font-black text-[var(--sun-dark)]"><Gift className="h-[18px] w-[18px] text-[var(--sun-dark)]" strokeWidth={2.4} />{eligible.length} <span className="font-bold text-[var(--mute)]">ready</span></span>
            <Btn href="/client/qrcode" variant="dark" icon={QrCode}>Member card</Btn>
          </div>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Punch card as a path: every visit is a stop, the reward is the last one */}
        <Rise i={1} className="lg:col-span-8">
          <div className="relative overflow-hidden rounded-[24px] bg-[var(--forest)] p-5 text-white shadow-[0_6px_0_var(--forest-dark)] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[var(--sun)]">Your card</div>
                <div className="mt-1.5 text-[24px] font-black leading-tight sm:text-[30px]">{left > 0 ? <>{left} to go for a free {reward.replace(/^free /i, '')}</> : <>{reward} unlocked</>}</div>
              </div>
              <div className="hidden shrink-0 sm:block"><GiftArt size={76} /></div>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-white/12">
                <motion.div className="absolute inset-y-0 left-0 rounded-full bg-[var(--sun)]" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}>
                  <span className="absolute inset-x-2 top-[3px] h-[4px] rounded-full bg-white/45" />
                </motion.div>
              </div>
              <span className="num shrink-0 text-[17px] font-black">{done}<span className="text-white/45">/{goal}</span></span>
            </div>

            <div className="relative mt-7 sm:mt-8">
              <svg className="absolute inset-x-0 top-1/2 h-10 w-full -translate-y-1/2" preserveAspectRatio="none" viewBox="0 0 100 10" aria-hidden>
                <path d="M2 5 Q 7 0 12 5 T 22 5 T 32 5 T 42 5 T 52 5 T 62 5 T 72 5 T 82 5 T 92 5 T 98 5" fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="1.2" strokeDasharray="1.5 2" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="relative grid items-center" style={{ gridTemplateColumns: `repeat(${goal}, minmax(0, 1fr))` }}>
                {Array.from({ length: goal }).map((_, i) => (
                  <div key={i} className={`flex justify-center ${i % 2 ? 'translate-y-3 sm:translate-y-4' : '-translate-y-3 sm:-translate-y-4'}`}>
                    <Node i={i} goal={goal} done={i < done} current={i === done} last={i === goal - 1 && done < goal} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-[13.5px] font-semibold text-white/70">
              <span>Your barber stamps a stop each time they scan your card.</span>
              <Link href="/client/rewards" className="inline-flex items-center gap-1 font-extrabold text-[var(--sun)] hover:text-white">
                Change reward <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
              </Link>
            </div>
          </div>
        </Rise>

        {/* Next visit */}
        <Rise i={2} className="lg:col-span-4">
          <Panel title="Next visit" className="flex h-full flex-col">
            {next ? (
              <div className="flex flex-1 flex-col">
                <div className="flex items-center gap-4">
                  <div className="flex h-[72px] w-[64px] shrink-0 flex-col items-center justify-center rounded-[16px] bg-[var(--clay)] text-white shadow-[0_4px_0_var(--clay-dark)]">
                    <span className="text-[12px] font-extrabold uppercase tracking-wide opacity-85">{new Date(next.preferredDate).toLocaleDateString('en-GB', { month: 'short' })}</span>
                    <span className="num text-[30px] font-black leading-none">{new Date(next.preferredDate).getDate()}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[18px] font-black text-[var(--ink)]">{new Date(next.preferredDate).toLocaleDateString('en-GB', { weekday: 'long' })}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[15px] font-bold text-[var(--ink-2)]">
                      <Clock className="h-4 w-4 text-[var(--leaf)]" strokeWidth={2.6} /> {next.preferredTime}
                    </div>
                  </div>
                </div>
                <div className="mt-5">
                  {next.status === 'confirmed' ? <Pill tone="green"><Check className="mr-1 h-3.5 w-3.5" strokeWidth={3} /> Confirmed</Pill> : <Pill tone="brass">Waiting for the shop to confirm</Pill>}
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-[14px] bg-[var(--leaf-tint)] p-3 text-[13.5px] font-bold leading-snug text-[var(--leaf-dark)]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white"><Scissors className="h-4 w-4" strokeWidth={2.4} /></span>
                  This visit is stop {Math.min(done + 1, goal)} on your card.
                </div>
                <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                  <Btn href="/client/reservations" variant="light">Reschedule</Btn>
                  <Btn href="/client/qrcode" variant="leaf" icon={QrCode}>Check in</Btn>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-[15px] font-semibold text-[var(--ink-2)]">Nothing booked yet.</p>
                <Btn href="/client/reservations/new" variant="leaf" icon={CalendarDays} className="mt-4">Book a visit</Btn>
              </div>
            )}
          </Panel>
        </Rise>

        {/* Rewards ready, each with its own drawing */}
        <Rise i={3} className="lg:col-span-7">
          <Panel title="Ready to use" kicker={eligible.length ? 'Show your card at the chair to use one.' : undefined} action={{ label: 'All rewards', href: '/client/rewards' }} className="h-full">
            <div className="grid grid-cols-2 gap-3 sm:[grid-template-columns:var(--cols)]" style={{ ['--cols' as any]: `repeat(${Math.max(Math.min(eligible.length, 3), 1)}, minmax(0, 1fr))` } as React.CSSProperties}>
              {eligible.slice(0, 3).map((r: any, i: number) => {
                const Art = rewardArt[i % rewardArt.length];
                return (
                  <div key={r._id} className={`tile flex flex-col p-3.5 ${i === 2 ? 'hidden sm:flex' : ''}`}>
                    <div className="flex h-[104px] items-center justify-center rounded-[12px] bg-[var(--sun-tint)]"><Art size={72} /></div>
                    <div className="mt-3 text-[15px] font-black leading-tight text-[var(--ink)]">{r.name}</div>
                    <div className="mt-0.5 line-clamp-2 text-[12.5px] font-semibold leading-snug text-[var(--mute)]">{r.description}</div>
                    <Btn href="/client/qrcode" variant="sun" size="sm" className="mt-3 w-full">Use it</Btn>
                  </div>
                );
              })}
              {!eligible.length && <p className="col-span-full text-[14.5px] font-semibold text-[var(--mute)]">Nothing unlocked yet. Your first reward comes with stop {goal}.</p>}
            </div>
          </Panel>
        </Rise>

        {/* Badges */}
        <Rise i={4} className="lg:col-span-5">
          <Panel title="Badges" kicker={`${earned.length} of ${BADGES.length} earned`} className="h-full">
            <div className="grid grid-cols-5 gap-1.5">
              {BADGES.map((b) => {
                const got = total >= b.n;
                return (
                  <div key={b.n} className="flex flex-col items-center text-center">
                    <div className="relative">
                      <BadgeArt n={b.n} tone={b.tone} locked={!got} size={52} />
                      {!got && <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[var(--rule)]"><Lock className="h-2.5 w-2.5 text-[var(--mute)]" strokeWidth={3} /></span>}
                    </div>
                    <div className={`mt-1.5 text-[12px] font-extrabold leading-tight ${got ? 'text-[var(--ink)]' : 'text-[var(--mute)]'}`}>{b.name}</div>
                  </div>
                );
              })}
            </div>
            {nextBadge && (
              <div className="mt-5 rounded-[14px] border-2 border-[var(--rule)] p-3.5">
                <div className="flex items-center justify-between text-[13.5px] font-extrabold">
                  <span className="text-[var(--ink)]">Next: {nextBadge.name}</span>
                  <span className="num text-[var(--mute)]">{total}/{nextBadge.n}</span>
                </div>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-[var(--rule-2)]">
                  <div className="h-full rounded-full bg-[var(--leaf)]" style={{ width: `${Math.round((total / nextBadge.n) * 100)}%` }} />
                </div>
              </div>
            )}
          </Panel>
        </Rise>

        {/* Visits */}
        <Rise i={5} className="lg:col-span-12">
          <Panel title="Recent visits" action={{ label: 'Full history', href: '/client/history' }}>
            <ul className="grid gap-2.5 md:grid-cols-2">
              {visits.slice(0, 4).map((v) => (
                <li key={v._id} className="flex items-center gap-3.5 rounded-[14px] bg-[var(--paper)] p-3">
                  <Avatar name={v.barber || 'B'} size={42} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-extrabold text-[var(--ink)]">{v.services?.map((s: any) => s.name).join(' + ')}</div>
                    <div className="truncate text-[13px] font-semibold text-[var(--mute)]">{dayFmt(v.visitDate)} · with {v.barber}</div>
                  </div>
                  {v.rewardRedeemed ? <Pill tone="blood">Reward</Pill> : <span className="num shrink-0 text-[15px] font-black text-[var(--ink)]">{mad(v.totalPrice)}</span>}
                </li>
              ))}
              {!visits.length && <li className="py-4 text-[14px] text-[var(--mute)]">Your visits will show here.</li>}
            </ul>
          </Panel>
        </Rise>
      </div>
    </div>
  );
}
