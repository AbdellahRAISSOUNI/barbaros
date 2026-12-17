'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { CalendarPlus, QrCode, ArrowUpRight, Scissors, Gift, History, Sparkles } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, StatStrip, Stamps, Pill, Loading, mad, shortDate } from '@/components/dash/ui';
import { BrandMark } from '@/components/shared/CollapsibleSidebar';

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

const tierFor = (v: number) => (v >= 50 ? 'Noir' : v >= 25 ? 'Gold' : v >= 10 ? 'Silver' : 'Member');

export default function ClientDashboardPage() {
  const { data: session, status } = useSession();
  const [loyalty, setLoyalty] = useState<LoyaltyStatus | null>(null);
  const [visits, setVisits] = useState<any[]>([]);
  const [greeting, setGreeting] = useState('Welcome back');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
    if (!session?.user?.id) return;
    (async () => {
      try {
        const [l, v] = await Promise.all([
          fetch(`/api/loyalty/${session.user.id}`).then((r) => r.json()),
          fetch(`/api/clients/${session.user.id}/visits?limit=5`).then((r) => r.json()),
        ]);
        if (l.success) setLoyalty(l.loyaltyStatus);
        if (v.success) setVisits(v.visits || []);
      } catch (e) {
        console.error('Error fetching data:', e);
      }
    })();
  }, [session]);

  if (status === 'loading') return <Loading label="Opening your account" />;
  if (!session) {
    return (
      <div className="panel mx-auto mt-20 max-w-md p-10 text-center">
        <h1 className="text-[30px]">Members only</h1>
        <p className="mt-2 text-[#685F54]">Sign in to see your visits and rewards.</p>
        <Btn href="/login" className="mt-6">Sign in</Btn>
      </div>
    );
  }

  const first = session.user?.name?.split(' ')[0] || 'there';
  const total = loyalty?.totalVisits ?? 0;
  const goal = loyalty?.selectedReward?.visitsRequired ?? 10;
  const done = loyalty?.currentProgressVisits ?? 0;
  const left = loyalty?.visitsToNextReward ?? Math.max(goal - done, 0);
  const tier = tierFor(total);

  return (
    <div>
      <PageHeader
        eyebrow={`${tier} member · ${total} visits`}
        title={<>{greeting},<br className="sm:hidden" /> <em className="not-italic text-[#957446]">{first}.</em></>}
        lede={left > 0 ? <>You are {left} {left === 1 ? 'visit' : 'visits'} away from a {loyalty?.selectedReward?.name?.toLowerCase() || 'reward'}.</> : 'Your next reward is ready at the chair.'}
        actions={
          <>
            <Btn href="/client/reservations/new" icon={CalendarPlus}>Book a visit</Btn>
            <Btn href="/client/qrcode" variant="light" icon={QrCode}>Member card</Btn>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Member card */}
        <Rise i={1} className="lg:col-span-7">
          <div className="grain relative overflow-hidden rounded-[22px] bg-[#17110E] p-6 text-[#F7F4EE] sm:p-8">
            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(176,141,87,.35),transparent)]" />
            <div className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/[0.06]" />
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <BrandMark size={38} />
                <div className="leading-none">
                  <div className="font-display text-[20px]">Barbaros</div>
                  <div className="mt-1.5 text-[9.5px] uppercase tracking-[0.24em] text-[#B08D57]">House of grooming</div>
                </div>
              </div>
              <span className="rounded-full border border-[#B08D57]/40 px-3 py-1 text-[10.5px] uppercase tracking-[0.2em] text-[#D6BC8A]">{tier}</span>
            </div>

            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#F7F4EE]/40">Working towards</div>
                <div className="mt-2 font-display text-[30px] leading-tight sm:text-[34px]">{loyalty?.selectedReward?.name || 'Your first reward'}</div>
              </div>
              <div className="text-right">
                <div className="num font-display text-[44px] leading-none">
                  {done}<span className="text-[#F7F4EE]/30">/{goal}</span>
                </div>
                <div className="mt-1 text-[12px] text-[#F7F4EE]/45">visits on this card</div>
              </div>
            </div>

            <div className="mt-7">
              <Stamps done={done} total={goal} dark />
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5 text-[12px] text-[#F7F4EE]/45">
              <span className="tracking-[0.18em]">{session.user?.name?.toUpperCase()}</span>
              <span className="num tracking-[0.18em]">N° {String(1040 + total).padStart(5, '0')}</span>
            </div>
          </div>
        </Rise>

        {/* Ready to claim */}
        <Rise i={2} className="lg:col-span-5">
          <Panel kicker="Ready for you" title="Rewards you can claim" action={{ label: 'All rewards', href: '/client/rewards' }} className="h-full">
            <ul className="space-y-2.5">
              {(loyalty?.eligibleRewards?.length ? loyalty.eligibleRewards : []).map((r: any) => (
                <li key={r._id} className="flex items-center gap-4 rounded-2xl bg-[#FAF8F4] p-4 ring-1 ring-[#F3EFE8]">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F3EAD8] text-[#775C39]">
                    <Gift className="h-5 w-5" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-medium text-[#1C1512]">{r.name}</div>
                    <div className="truncate text-[12.5px] text-[#857B6E]">{r.description}</div>
                  </div>
                  <Pill tone="green">Unlocked</Pill>
                </li>
              ))}
              {!loyalty?.eligibleRewards?.length && (
                <li className="rounded-2xl border border-dashed border-[#D8CEBF] p-6 text-center text-[13px] text-[#857B6E]">
                  Nothing to claim yet. Your next reward unlocks in {left} visits.
                </li>
              )}
            </ul>
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#1B3B36] p-4 text-[#F1F5F3]">
              <Sparkles className="h-5 w-5 shrink-0 text-[#8FB2A6]" strokeWidth={1.5} />
              <p className="text-[13px] leading-snug">Show your member card at the chair and your barber applies the reward.</p>
            </div>
          </Panel>
        </Rise>

        <Rise i={3} className="lg:col-span-12">
          <StatStrip
            items={[
              { label: 'Visits', value: total, note: 'since you joined' },
              { label: 'On this card', value: `${done}/${goal}`, note: `${left} to go` },
              { label: 'Rewards enjoyed', value: loyalty?.rewardsRedeemed ?? 0, note: 'lifetime' },
              { label: 'Ready to claim', value: loyalty?.eligibleRewards?.length ?? 0, note: 'at your next visit', tone: 'up' },
            ]}
          />
        </Rise>

        {/* Recent visits */}
        <Rise i={4} className="lg:col-span-8">
          <Panel kicker="Your chair" title="Recent visits" action={{ label: 'Full history', href: '/client/history' }} pad={false}>
            <div className="divide-y divide-[#F3EFE8] border-t border-[#F3EFE8]">
              {visits.map((v) => (
                <div key={v._id} className="grid grid-cols-[56px_1fr_auto] items-center gap-4 px-6 py-4 transition hover:bg-[#FAF8F4]">
                  <div className="text-center leading-none">
                    <div className="num font-display text-[22px] text-[#1C1512]">{new Date(v.visitDate).getDate()}</div>
                    <div className="mt-1 text-[10.5px] uppercase tracking-[0.16em] text-[#857B6E]">
                      {new Date(v.visitDate).toLocaleDateString('en-GB', { month: 'short' })}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[14.5px] text-[#1C1512]">{v.services?.map((s: any) => s.name).join(' + ')}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[12.5px] text-[#857B6E]">
                      <Scissors className="h-3.5 w-3.5" strokeWidth={1.6} /> with {v.barber}
                      {v.rewardRedeemed && <Pill tone="brass">Reward used</Pill>}
                    </div>
                  </div>
                  <div className="num text-right text-[14px] text-[#1C1512]">{mad(v.totalPrice)}</div>
                </div>
              ))}
              {!visits.length && <div className="px-6 py-10 text-center text-[13px] text-[#857B6E]">Your visits will appear here.</div>}
            </div>
          </Panel>
        </Rise>

        {/* Shortcuts */}
        <Rise i={5} className="grid gap-3 lg:col-span-4">
          {[
            { href: '/client/reservations/new', icon: CalendarPlus, t: 'Book your next cut', d: 'Pick a barber and a time' },
            { href: '/client/qrcode', icon: QrCode, t: 'Member card', d: 'Show it at check-in' },
            { href: '/client/history', icon: History, t: 'Visit history', d: `${total} visits since ${shortDate(visits[visits.length - 1]?.visitDate || Date.now())}` },
          ].map(({ href, icon: I, t, d }) => (
            <Link key={href} href={href} className="panel group flex items-center gap-4 p-5 transition hover:border-[#D8CEBF]">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3EFE8] text-[#4E4740] transition group-hover:bg-[#1C1512] group-hover:text-[#E6D5B3]">
                <I className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <div className="flex-1">
                <div className="text-[14.5px] font-medium text-[#1C1512]">{t}</div>
                <div className="text-[12.5px] text-[#857B6E]">{d}</div>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#ADA394] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1C1512]" strokeWidth={1.7} />
            </Link>
          ))}
        </Rise>
      </div>
    </div>
  );
}
