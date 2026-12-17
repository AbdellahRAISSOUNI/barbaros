'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ScanLine, History, ArrowUpRight, Award, Scissors } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, StatStrip, Loading, ease } from '@/components/dash/ui';

interface BarberStats {
  totalVisits: number;
  uniqueClientsServed: string[];
  workDaysSinceJoining: number;
  averageVisitsPerDay: number;
  monthlyStats: Array<{
    month: string;
    visitsCount: number;
    uniqueClients: number;
  }>;
  serviceStats: Array<{
    serviceName: string;
    count: number;
  }>;
  clientRetentionRate: number;
  averageServiceTime: number;
  topServices: string[];
  earnedRewards?: number;
  redeemedRewards?: number;
  currentStreak?: number;
  serviceVariety?: number;
}

interface BarberRewardProgress {
  rewardId: string;
  name: string;
  description: string;
  rewardType: 'monetary' | 'gift' | 'time_off' | 'recognition';
  rewardValue: string;
  requirementType: 'visits' | 'clients' | 'months_worked' | 'client_retention' | 'custom';
  requirementValue: number;
  requirementDescription: string;
  category: string;
  icon: string;
  color: string;
  priority: number;
  currentValue: number;
  isEligible: boolean;
  isEarned: boolean;
  isRedeemed: boolean;
  earnedAt?: Date;
  redeemedAt?: Date;
  progressPercentage: number;
  redemptionId?: string;
  durationProgress?: {
    totalDays: number;
    months: number;
    remainingDays: number;
    displayText: string;
  };
}

export default function BarberDashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<BarberStats | null>(null);
  const [topProgressReward, setTopProgressReward] = useState<BarberRewardProgress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.id) {
      fetchBarberStats();
    }
  }, [session]);

  const fetchBarberStats = async () => {
    if (!session?.user?.id) return;

    try {
      setLoading(true);
      setError(null);
      
      // Fetch barber stats and rewards data
      const [statsResponse, rewardsResponse] = await Promise.all([
        fetch(`/api/admin/barbers/${session.user.id}/stats`),
        fetch(`/api/barber/rewards?barberId=${session.user.id}`)
      ]);

      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        if (statsData.success) {
          let enhancedStats = statsData.stats;
          
          // Add rewards data if available
          if (rewardsResponse.ok) {
            const rewardsData = await rewardsResponse.json();
            if (rewardsData.success) {
              enhancedStats.earnedRewards = rewardsData.statistics.earnedRewards;
              enhancedStats.redeemedRewards = rewardsData.statistics.redeemedRewards;
              
              // Find the reward with highest progress that's not yet earned
              const inProgressRewards = rewardsData.rewards.filter(
                (r: BarberRewardProgress) => !r.isEarned && r.progressPercentage > 0
              );
              
              if (inProgressRewards.length > 0) {
                const highest = inProgressRewards.reduce((prev: BarberRewardProgress, current: BarberRewardProgress) => 
                  current.progressPercentage > prev.progressPercentage ? current : prev
                );
                setTopProgressReward(highest);
              }
            }
          }
          
          // Calculate service variety
          enhancedStats.serviceVariety = enhancedStats.serviceStats?.length || 0;
          
          setStats(enhancedStats);
        } else {
          setError(statsData.error || 'Failed to load statistics');
        }
      } else {
        setError('Failed to load statistics');
      }
    } catch (error) {
      console.error('Error fetching barber stats:', error);
      setError('Failed to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const tenure = (days: number) => (days < 30 ? `${days} days` : days < 365 ? `${Math.floor(days / 30)} months` : `${(days / 365).toFixed(1)} years`);

  if (loading) return <Loading label="Opening your studio" />;
  if (error || !stats) {
    return (
      <div className="panel mx-auto mt-16 max-w-md p-10 text-center">
        <h1 className="text-[28px]">Something went quiet</h1>
        <p className="mt-2 text-[var(--mute)]">{error || 'No statistics yet.'}</p>
        <Btn onClick={fetchBarberStats} className="mt-6">Try again</Btn>
      </div>
    );
  }

  const months = (stats as any).monthlyStats || [];
  const maxMonth = Math.max(1, ...months.map((m: any) => m.visitsCount));
  const svc = ((stats as any).serviceStats || []) as { serviceName: string; count: number }[];
  const svcTotal = Math.max(1, svc.reduce((a, b) => a + b.count, 0));
  const first = (session?.user?.name || '').split(' ')[0];
  const thisMonth = months[months.length - 1];
  const r = topProgressReward;
  const svcColors = ['#1C1512', '#957446', '#D6BC8A', '#8FB2A6', '#D8CEBF', '#ADA394'];

  return (
    <div>
      <PageHeader
        eyebrow="Your studio"
        title={<>Welcome back, <span className="text-[#957446]">{first}.</span></>}
        lede={<>{thisMonth ? `${thisMonth.visitsCount} clients in the chair this month.` : ''} {stats.clientRetentionRate ? `${Math.round(stats.clientRetentionRate)}% of them come back.` : ''}</>}
        actions={
          <>
            <Btn href="/barber/scanner" icon={ScanLine}>Check in a client</Btn>
            <Btn href="/barber/history" variant="light" icon={History}>My visits</Btn>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Rise i={1} className="lg:col-span-12">
          <StatStrip
            items={[
              { label: 'Clients served', value: stats.totalVisits, note: `${stats.averageVisitsPerDay?.toFixed(1) || 0} a day on average` },
              { label: 'Regulars', value: stats.uniqueClientsServed?.length || 0, note: `${Math.round(stats.clientRetentionRate || 0)}% come back`, tone: 'up' },
              { label: 'Milestones', value: stats.earnedRewards || 0, note: `${stats.redeemedRewards || 0} redeemed` },
              { label: 'At Barbaros', value: tenure(stats.workDaysSinceJoining), note: `${stats.workDaysSinceJoining} days` },
            ]}
          />
        </Rise>

        {/* Next milestone */}
        <Rise i={2} className="lg:col-span-5">
          <div className="grain relative h-full overflow-hidden rounded-[18px] g-forest p-7 text-[#F7F4EE]">
            <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgba(176,141,87,.3),transparent)]" />
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] uppercase tracking-[0.22em] text-[var(--mute)]">Next milestone</span>
              <Award className="h-5 w-5 text-[#D6BC8A]" strokeWidth={1.4} />
            </div>
            {r ? (
              <>
                <div className="mt-6 font-semibold tracking-[-0.02em] text-[34px] leading-tight">{r.name}</div>
                <p className="mt-2 text-[13.5px] text-[#F7F4EE]/55">{r.description}</p>
                <div className="relative mx-auto mt-8 h-40 w-40">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(247,244,238,.1)" strokeWidth="3" />
                    <motion.circle cx="50" cy="50" r="44" fill="none" stroke="#B08D57" strokeWidth="3" strokeLinecap="round"
                      initial={{ pathLength: 0 }} animate={{ pathLength: r.progressPercentage / 100 }} transition={{ duration: 1.6, ease, delay: 0.4 }} />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="num font-semibold tracking-[-0.02em] text-[38px] leading-none">{r.progressPercentage}%</span>
                    <span className="mt-1 text-[11px] text-[#F7F4EE]/45">{r.currentValue} of {r.requirementValue}</span>
                  </div>
                </div>
                <div className="mt-8 flex items-center justify-between border-t border-white/[0.08] pt-5 text-[13px]">
                  <span className="text-[#F7F4EE]/55">Reward</span>
                  <span className="text-[#E6D5B3]">{r.rewardValue}</span>
                </div>
              </>
            ) : (
              <p className="mt-6 text-[#F7F4EE]/60">Every milestone is complete. New ones are on the way.</p>
            )}
          </div>
        </Rise>

        {/* Monthly bars */}
        <Rise i={3} className="lg:col-span-7">
          <Panel kicker="Last six months" title="Clients in your chair" action={{ label: 'History', href: '/barber/history' }} className="h-full">
            <div className="flex h-[260px] items-end gap-3 pt-6 sm:gap-5">
              {months.map((m: any, i: number) => {
                const last = i === months.length - 1;
                return (
                  <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <span className={`num text-[12px] ${last ? 'text-[var(--ink)]' : 'text-[#857B6E]'}`}>{m.visitsCount}</span>
                    <motion.div
                      className={`w-full rounded-t-[10px] ${last ? 'bg-[#B08D57]' : 'bg-[#E9E2D6]'}`}
                      initial={{ height: 0 }} animate={{ height: `${(m.visitsCount / maxMonth) * 78}%` }}
                      transition={{ duration: 1, ease, delay: 0.3 + i * 0.07 }}
                    />
                    <span className="text-[11px] uppercase tracking-[0.14em] text-[#ADA394]">{m.month.split(' ')[0]}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </Rise>

        {/* Services mix */}
        <Rise i={4} className="lg:col-span-7">
          <Panel kicker="What clients ask you for" title="Your services">
            <div className="flex h-3 overflow-hidden rounded-full">
              {svc.map((s, i) => (
                <motion.span key={s.serviceName} style={{ background: svcColors[i % svcColors.length] }}
                  initial={{ width: 0 }} animate={{ width: `${(s.count / svcTotal) * 100}%` }} transition={{ duration: 1.1, ease, delay: 0.4 }} />
              ))}
            </div>
            <ul className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {svc.map((s, i) => (
                <li key={s.serviceName} className="flex items-center gap-3 text-[13.5px]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: svcColors[i % svcColors.length] }} />
                  <span className="flex-1 text-[var(--ink)]">{s.serviceName}</span>
                  <span className="num text-[#857B6E]">{Math.round((s.count / svcTotal) * 100)}%</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>

        <Rise i={5} className="grid gap-3 lg:col-span-5">
          {[
            { k: 'Average time in the chair', v: `${Math.round(stats.averageServiceTime || 0)} min`, I: Scissors },
            { k: 'Services you offer', v: `${(stats as any).serviceVariety || svc.length}`, I: Award },
          ].map(({ k, v, I }) => (
            <div key={k} className="panel flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(118,118,128,.1)] text-[var(--ink-2)]"><I className="h-5 w-5" strokeWidth={1.5} /></span>
              <span className="flex-1 text-[13.5px] text-[var(--mute)]">{k}</span>
              <span className="num font-semibold tracking-[-0.02em] text-[26px] text-[var(--ink)]">{v}</span>
            </div>
          ))}
          <Link href="/barber/achievements" className="group flex items-center justify-between rounded-[18px] bg-[#1B3B36] p-5 text-[#F1F5F3]">
            <span className="text-[14px]">See all your milestones</span>
            <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
          </Link>
        </Rise>
      </div>
    </div>
  );
}
