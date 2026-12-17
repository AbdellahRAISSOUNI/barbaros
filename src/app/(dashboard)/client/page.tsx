'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { CalendarDays, Clock, Scissors, Gift, Sparkles, Award, QrCode, ArrowRight, Check } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, StatStrip, Stamps, Loading, Pill, Avatar, mad } from '@/components/dash/ui';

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

/** Fine zellige-like star lattice, drawn at low opacity on the member card. */
function Lattice() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <pattern id="zl" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M22 2l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="none" stroke="#F3EADB" strokeOpacity=".09" strokeWidth="1" />
          <circle cx="22" cy="22" r="2.2" fill="#F3EADB" fillOpacity=".07" />
        </pattern>
        <linearGradient id="fade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".55" stopColor="#fff" stopOpacity=".6" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="m"><rect width="100%" height="100%" fill="url(#fade)" /></mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#zl)" mask="url(#m)" />
    </svg>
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
  const done = loyalty?.currentProgressVisits ?? 0;
  const left = loyalty?.visitsToNextReward ?? Math.max(goal - done, 0);
  const reward = loyalty?.selectedReward?.name || 'Your first reward';
  const cardNo = String(1040 + total).padStart(5, '0');
  const eligible = loyalty?.eligibleRewards || [];
  const rewardIcons = [Scissors, Sparkles, Gift];

  return (
    <div>
      <PageHeader
        eyebrow="Your membership"
        title={<>Welcome back, {first}</>}
        lede={left > 0 ? <>{left} more {left === 1 ? 'visit' : 'visits'} and your {reward.toLowerCase()} is on the house.</> : <>Your {reward.toLowerCase()} is ready. Ask for it at the chair.</>}
        actions={
          <>
            <Btn href="/client/reservations/new" className="lg:hidden">Book a visit</Btn>
            <Btn href="/client/qrcode" variant="light"><QrCode className="h-4 w-4" strokeWidth={1.8} /> Member card</Btn>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Member card: the one object in the app that is meant to feel like a real card */}
        <Rise i={1} className="lg:col-span-8">
          <div className="relative overflow-hidden rounded-[22px] bg-[var(--forest)] p-6 text-[#F3EADB] shadow-[0_1px_0_rgba(255,255,255,.06)_inset,0_24px_48px_-28px_rgba(31,74,62,.65)] sm:p-8">
            <Lattice />
            <div className="pointer-events-none absolute -right-24 -top-32 h-[420px] w-[420px] rounded-full" style={{ background: 'radial-gradient(closest-side, rgba(194,100,63,.28), rgba(194,100,63,0))' }} />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <div className="text-[12.5px] text-[#F3EADB]/60">Barbaros Club · No. {cardNo}</div>
                <div className="cond mt-1.5 text-[26px] font-[600] leading-tight sm:text-[30px]">{name}</div>
              </div>
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#E9D49A] px-3 text-[12px] font-semibold text-[#1F4A3E]">
                <Award className="h-3.5 w-3.5" strokeWidth={2} /> {total >= 20 ? 'Regular' : 'Member'}
              </span>
            </div>

            <div className="relative mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
              <div>
                <div className="text-[13px] text-[#F3EADB]/60">Working towards</div>
                <div className="cond mt-1 text-[22px] font-[600] leading-tight sm:text-[24px]">{reward}</div>
              </div>
              <div className="num cond text-[56px] font-[650] leading-[0.85] tracking-[-0.03em] sm:text-[64px]">
                {done}<span className="text-[#F3EADB]/35">/{goal}</span>
              </div>
            </div>

            <div className="relative mt-6">
              <Stamps done={done} total={goal} dark />
            </div>

            <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-[13px] text-[#F3EADB]/65">
              <span>Your barber punches the card each time they scan it.</span>
              <Link href="/client/rewards" className="inline-flex items-center gap-1 font-medium text-[#E9D49A] hover:text-[#F3EADB]">
                Change reward <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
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
                  <div className="flex h-[68px] w-[60px] shrink-0 flex-col items-center justify-center rounded-[14px] bg-[var(--clay-tint)] text-[#8A402B]">
                    <span className="text-[11.5px] font-semibold">{new Date(next.preferredDate).toLocaleDateString('en-GB', { month: 'short' })}</span>
                    <span className="num cond text-[28px] font-[650] leading-none">{new Date(next.preferredDate).getDate()}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[16px] font-[600] text-[var(--ink)]">{new Date(next.preferredDate).toLocaleDateString('en-GB', { weekday: 'long' })}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-[14px] text-[var(--ink-2)]">
                      <Clock className="h-4 w-4 text-[var(--mute)]" strokeWidth={1.8} /> {next.preferredTime}
                    </div>
                  </div>
                </div>
                <div className="mt-5">
                  {next.status === 'confirmed' ? <Pill tone="green"><Check className="mr-1 h-3.5 w-3.5" strokeWidth={2.2} /> Confirmed</Pill> : <Pill tone="brass">Waiting for the shop to confirm</Pill>}
                </div>
                <p className="mt-4 text-[13.5px] leading-relaxed text-[var(--mute)]">Show your member card at the chair so the visit counts towards your reward.</p>
                <div className="mt-auto flex gap-2 pt-5">
                  <Btn href="/client/reservations" variant="light" className="flex-1 justify-center">Reschedule</Btn>
                  <Btn href="/client/qrcode" className="flex-1 justify-center"><QrCode className="h-4 w-4" strokeWidth={1.8} /> Card</Btn>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-[14.5px] text-[var(--ink-2)]">Nothing booked yet.</p>
                <Btn href="/client/reservations/new" variant="light" className="mt-4"><CalendarDays className="h-4 w-4" strokeWidth={1.8} /> Book a visit</Btn>
              </div>
            )}
          </Panel>
        </Rise>

        <Rise i={3} className="lg:col-span-12">
          <StatStrip
            items={[
              { label: 'Total visits', value: total, note: 'Since you joined', icon: Scissors },
              { label: 'On this card', value: `${done}/${goal}`, note: `${left} to go`, icon: Award },
              { label: 'Rewards used', value: loyalty?.rewardsRedeemed ?? 0, icon: Gift },
              { label: 'Ready to use', value: eligible.length, note: eligible.length ? 'Ask at the chair' : undefined, tone: 'up', icon: Sparkles },
            ]}
          />
        </Rise>

        {/* Rewards ready */}
        <Rise i={4} className="lg:col-span-5">
          <Panel title="Ready to use" action={{ label: 'All rewards', href: '/client/rewards' }} className="h-full">
            <ul className="space-y-2.5">
              {eligible.map((r: any, i: number) => {
                const I = rewardIcons[i % rewardIcons.length];
                return (
                  <li key={r._id} className="flex items-center gap-3.5 rounded-[14px] border border-[var(--rule)] bg-[var(--paper)] p-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-[var(--butter-tint)] text-[#765B21]">
                      <I className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14.5px] font-[600] text-[var(--ink)]">{r.name}</div>
                      <div className="truncate text-[13px] text-[var(--mute)]">{r.description}</div>
                    </div>
                    <Pill tone="green">Ready</Pill>
                  </li>
                );
              })}
              {!eligible.length && <li className="text-[14px] text-[var(--mute)]">Nothing unlocked yet.</li>}
            </ul>
          </Panel>
        </Rise>

        {/* Visits */}
        <Rise i={5} className="lg:col-span-7">
          <Panel title="Recent visits" action={{ label: 'Full history', href: '/client/history' }} className="h-full">
            <ul className="divide-y divide-[var(--rule-2)]">
              {visits.slice(0, 5).map((v) => (
                <li key={v._id} className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0">
                  <Avatar name={v.barber || 'B'} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-[550] text-[var(--ink)]">{v.services?.map((s: any) => s.name).join(' + ')}</div>
                    <div className="truncate text-[13px] text-[var(--mute)]">{dayFmt(v.visitDate)} · with {v.barber}</div>
                  </div>
                  {v.rewardRedeemed ? <Pill tone="blood">Reward</Pill> : <span className="num shrink-0 text-[14.5px] font-[550] text-[var(--ink)]">{mad(v.totalPrice)}</span>}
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
