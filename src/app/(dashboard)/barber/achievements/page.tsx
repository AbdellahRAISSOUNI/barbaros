'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { CalendarDays, Check, Gift, HandCoins, Trophy } from 'lucide-react';
import { PageHeader, Rise, Panel, StatStrip, Loading, ease } from '@/components/dash/ui';
import { Medal } from '@/components/dash/brand';

interface BarberReward {
  rewardId: string; name: string; description: string; rewardType: 'monetary' | 'gift' | 'time_off' | 'recognition'; rewardValue: string;
  requirementType: string; requirementValue: number; category: string; currentValue: number; isEligible: boolean; isEarned: boolean; isRedeemed: boolean;
  earnedAt?: string; redeemedAt?: string; progressPercentage: number; durationProgress?: { displayText: string };
}

const kind = { monetary: [HandCoins, 'Bonus'], gift: [Gift, 'Gift'], time_off: [CalendarDays, 'Time off'], recognition: [Trophy, 'Recognition'] } as const;
const unit = (r: BarberReward) => ({ visits: 'sittings', clients: 'clients', client_retention: '% come back', months_worked: 'months' } as Record<string, string>)[r.requirementType] || '';
const tones = ['oxblood', 'green', 'champagne', 'walnut'] as const;
const when = (d?: string) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');

export default function BarberMilestonesPage() {
  const { data: session } = useSession();
  const [list, setList] = useState<BarberReward[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetch(`/api/barber/rewards?barberId=${session.user.id}`)
      .then((r) => r.json())
      .then((d) => (d.success ? setList(d.rewards || []) : toast.error('Could not load your milestones')))
      .catch(() => toast.error('Could not load your milestones'))
      .finally(() => setLoading(false));
  }, [session]);

  if (loading) return <Loading label="Counting your sittings" />;

  const ready = list.filter((r) => r.isEarned && !r.isRedeemed);
  const going = list.filter((r) => !r.isEarned).sort((a, b) => b.progressPercentage - a.progressPercentage);
  const kept = list.filter((r) => r.isRedeemed);

  return (
    <div>
      <PageHeader
        eyebrow="You"
        title={<>Your <em className="text-[var(--clay)]">milestones</em>.</>}
        lede="Every sitting moves you forward. When one is earned, the owner hands it over at the end of the month."
      />

      <Rise i={1}><StatStrip items={[
        { label: 'Earned', value: list.filter((r) => r.isEarned).length, note: `of ${list.length} milestones` },
        { label: 'Ready to collect', value: ready.length, note: 'ask the owner', tone: 'up' },
        { label: 'On the way', value: going.length, note: going[0] ? `${going[0].progressPercentage}% to the next` : '' },
        { label: 'Collected', value: kept.length, note: 'so far' },
      ]} /></Rise>

      <div className="mt-7 grid gap-6 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
          {ready.length > 0 && (
            <Rise i={2}>
              <Panel title="Ready to collect" kicker="Earned and waiting for you" pad={false}>
                <div className="grid sm:grid-cols-2">
                  {ready.map((r, i) => {
                    const [I, k] = kind[r.rewardType];
                    return (
                      <div key={r.rewardId} className={`flex flex-col p-5 sm:p-6 ${i ? 'border-t-[0.5px] border-[rgba(60,60,67,.16)] sm:border-l-[0.5px] sm:border-t-0' : ''}`}>
                        <div className="flex items-start justify-between gap-3">
                          <Medal n={r.requirementValue} tone={tones[i % 4]} size={64} />
                          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[rgba(27,59,54,.1)] px-2.5 text-[12px] font-semibold text-[var(--forest)]"><Check className="h-3 w-3" strokeWidth={2.6} />Earned {when(r.earnedAt)}</span>
                        </div>
                        <div className="mt-4 text-[19px] font-semibold tracking-[-0.02em] text-[var(--ink)]">{r.name}</div>
                        <div className="mt-0.5 text-[14px] text-[var(--mute)]">{r.description}</div>
                        <div className="g-forest mt-5 flex items-center gap-3 rounded-[14px] px-4 py-3 text-white">
                          <I className="h-[18px] w-[18px] text-[#E8D5AC]" strokeWidth={1.8} />
                          <div className="min-w-0">
                            <div className="text-[12px] font-medium text-white/65">{k}</div>
                            <div className="truncate text-[15px] font-semibold">{r.rewardValue}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            </Rise>
          )}

          <Rise i={3}>
            <Panel title="On the way" kicker="Closest first" pad={false}>
              <ul className="inset-rows" style={{ ['--inset' as any]: '84px' }}>
                {going.map((r, i) => {
                  const [I, k] = kind[r.rewardType];
                  return (
                    <li key={r.rewardId} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                      <Medal n={r.requirementValue} tone={tones[(i + 1) % 4]} size={52} locked />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <div className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{r.name}</div>
                          <div className="shrink-0 text-[14px] font-semibold tabular-nums text-[var(--ink)]">{r.progressPercentage}%</div>
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 truncate text-[13.5px] text-[var(--mute)]"><I className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />{k}: {r.rewardValue}</div>
                        <div className="mt-2.5 h-[6px] overflow-hidden rounded-full bg-[rgba(118,118,128,.14)]">
                          <motion.div className="h-full rounded-full bg-[linear-gradient(90deg,#3A6B5F,#1B3B36)]" initial={{ width: 0 }} animate={{ width: `${r.progressPercentage}%` }} transition={{ duration: 1, ease, delay: 0.3 + i * 0.08 }} />
                        </div>
                        <div className="mt-1.5 text-[12.5px] tabular-nums text-[var(--mute)]">{r.currentValue} of {r.requirementValue} {unit(r)}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </Rise>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <Rise i={3}>
            <Panel title="Collected" kicker="Already in your hands" pad={false}>
              {kept.length ? (
                <ul className="inset-rows" style={{ ['--inset' as any]: '72px' }}>
                  {kept.map((r) => (
                    <li key={r.rewardId} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                      <Medal n={r.requirementValue} tone="champagne" size={44} />
                      <div className="min-w-0">
                        <div className="truncate text-[15px] font-medium text-[var(--ink)]">{r.name}</div>
                        <div className="truncate text-[13.5px] text-[var(--mute)]">{r.rewardValue} · {when(r.redeemedAt)}</div>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="px-5 py-6 text-[14px] text-[var(--mute)]">Your first collected milestone will show here.</p>}
            </Panel>
          </Rise>
          <Rise i={4}>
            <section className="group-surface p-5 sm:p-6">
              <div className="text-[13px] font-semibold uppercase tracking-[.06em] text-[var(--mute)]">How it works</div>
              <ol className="mt-3 space-y-2.5 text-[14.5px] text-[var(--ink-2)]">
                <li>1. Every scanned sitting counts toward your milestones.</li>
                <li>2. When one is earned, it shows above as ready.</li>
                <li>3. The owner hands it over at the end of the month.</li>
              </ol>
            </section>
          </Rise>
        </aside>
      </div>
    </div>
  );
}
