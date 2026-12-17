'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Rise, PageHeader, Btn, Panel, StatStrip, Stamps, Loading, mad } from '@/components/dash/ui';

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
      <div className="mx-auto mt-20 max-w-md border-t border-[var(--ink)] pt-6">
        <h1 className="text-[40px] leading-none">Members only</h1>
        <p className="mt-3 text-[var(--ink-2)]">Sign in to see your visits and rewards.</p>
        <Btn href="/login" className="mt-6">Sign in</Btn>
      </div>
    );
  }

  const name = session.user?.name || 'Member';
  const total = loyalty?.totalVisits ?? 0;
  const goal = loyalty?.selectedReward?.visitsRequired ?? 10;
  const done = loyalty?.currentProgressVisits ?? 0;
  const left = loyalty?.visitsToNextReward ?? Math.max(goal - done, 0);
  const reward = loyalty?.selectedReward?.name || 'your next reward';
  const cardNo = String(1040 + total).padStart(5, '0');

  return (
    <div>
      <PageHeader
        eyebrow={`Member ${cardNo} · ${total} visits`}
        title={name}
        lede={left > 0 ? <>{left} more {left === 1 ? 'visit' : 'visits'} to a {reward.toLowerCase()}.</> : <>Your {reward.toLowerCase()} is ready. Ask for it at the chair.</>}
        actions={
          <>
            <Btn href="/client/reservations/new" className="lg:hidden">Book a visit</Btn>
            <Btn href="/client/qrcode" variant="light">Show member card</Btn>
          </>
        }
      />

      <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
        {/* Punch card */}
        <Rise i={1} className="lg:col-span-7">
          <Panel title="Loyalty card" kicker={`${done} of ${goal} punched`}>
            <div className="flex items-end justify-between gap-6 pb-6">
              <div className="min-w-0">
                <div className="text-[13px] text-[var(--mute)]">Working towards</div>
                <div className="cond mt-1 text-[30px] font-[650] leading-[1.05] text-[var(--ink)] sm:text-[36px]">{loyalty?.selectedReward?.name || 'Your first reward'}</div>
              </div>
              <div className="num xcond shrink-0 text-[64px] font-[700] leading-[0.8] tracking-[-0.03em] text-[var(--ink)] sm:text-[88px]">
                {String(done).padStart(2, '0')}<span className="text-[var(--faint)]">/{goal}</span>
              </div>
            </div>
            <Stamps done={done} total={goal} />
            <div className="mt-4 flex flex-wrap justify-between gap-2 text-[13px] text-[var(--mute)]">
              <span>Every visit is punched when your barber scans your card.</span>
              <Link href="/client/rewards" className="text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ink)]">Change reward</Link>
            </div>
          </Panel>
        </Rise>

        <div className="grid content-start gap-12 lg:col-span-5">
          {/* Next appointment */}
          <Rise i={2}>
            <Panel title="Next visit">
              {next ? (
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="cond text-[40px] font-[650] leading-none text-[var(--ink)]">{dayFmt(next.preferredDate)}</div>
                    <div className="mt-2 text-[15px] text-[var(--ink-2)]">
                      {next.preferredTime} · {next.status === 'confirmed' ? 'Confirmed' : 'Waiting for the shop to confirm'}
                    </div>
                  </div>
                  <Link href="/client/reservations" className="shrink-0 text-[13px] text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4">Manage</Link>
                </div>
              ) : (
                <div className="flex items-end justify-between gap-4">
                  <div className="text-[15px] text-[var(--ink-2)]">Nothing booked.</div>
                  <Link href="/client/reservations/new" className="text-[13px] text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4">Book a visit</Link>
                </div>
              )}
            </Panel>
          </Rise>

          {/* Rewards ready */}
          <Rise i={3}>
            <Panel title="Ready to use" kicker={`${loyalty?.eligibleRewards?.length ?? 0}`} action={{ label: 'All rewards', href: '/client/rewards' }}>
              <ul className="border-t border-[var(--rule)]">
                {(loyalty?.eligibleRewards || []).map((r: any) => (
                  <li key={r._id} className="flex items-baseline justify-between gap-4 border-b border-[var(--rule)] py-3">
                    <div className="min-w-0">
                      <div className="text-[15px] font-[600] text-[var(--ink)]">{r.name}</div>
                      <div className="truncate text-[13px] text-[var(--mute)]">{r.description}</div>
                    </div>
                    <span className="shrink-0 text-[13px] text-[var(--ok)]">Unlocked</span>
                  </li>
                ))}
                {!loyalty?.eligibleRewards?.length && <li className="py-3 text-[14px] text-[var(--mute)]">Nothing unlocked yet.</li>}
              </ul>
            </Panel>
          </Rise>
        </div>

        <Rise i={4} className="lg:col-span-12">
          <StatStrip
            items={[
              { label: 'Visits', value: total },
              { label: 'On this card', value: `${done}/${goal}` },
              { label: 'Rewards used', value: loyalty?.rewardsRedeemed ?? 0 },
              { label: 'Unlocked', value: loyalty?.eligibleRewards?.length ?? 0 },
            ]}
          />
        </Rise>

        {/* Visits ledger */}
        <Rise i={5} className="lg:col-span-12">
          <Panel title="Recent visits" action={{ label: 'Full history', href: '/client/history' }}>
            <div className="hidden grid-cols-[120px_1fr_200px_120px] border-b border-[var(--rule)] pb-2 text-[12px] text-[var(--mute)] sm:grid">
              <span>Date</span><span>Service</span><span>Barber</span><span className="text-right">Paid</span>
            </div>
            {visits.map((v) => (
              <div key={v._id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-b border-[var(--rule)] py-3 text-[15px] sm:grid-cols-[120px_1fr_200px_120px] sm:items-baseline">
                <span className="num order-3 text-[13px] text-[var(--mute)] sm:order-none sm:text-[15px] sm:text-[var(--ink-2)]">{dayFmt(v.visitDate)}</span>
                <span className="order-1 min-w-0 truncate text-[var(--ink)] sm:order-none">
                  {v.services?.map((s: any) => s.name).join(' + ')}
                  {v.rewardRedeemed && <span className="ml-2 text-[13px] text-[var(--red)]">Reward used</span>}
                </span>
                <span className="order-4 text-[13px] text-[var(--mute)] sm:order-none sm:text-[15px] sm:text-[var(--ink-2)]">{v.barber}</span>
                <span className="num order-2 text-right text-[var(--ink)] sm:order-none">{v.rewardRedeemed ? '—' : mad(v.totalPrice)}</span>
              </div>
            ))}
            {!visits.length && <div className="py-6 text-[14px] text-[var(--mute)]">Your visits will show here.</div>}
          </Panel>
        </Rise>
      </div>
    </div>
  );
}
