'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Search, Download, Crown } from 'lucide-react';
import { PageHeader, Rise, Btn, Panel, Pill, Avatar, Loading, ease } from '@/components/dash/ui';

interface BarberLeaderboard {
  _id: string; name: string; joinDate: string; monthsWorked: number; totalVisits: number; uniqueClients: number;
  clientRetentionRate: number; averageVisitsPerDay: number; earnedRewards: number; redeemedRewards: number;
  leaderboardScore: number; rank: number; efficiency: number; badges: string[];
}
type Metric = 'overall' | 'visits' | 'clients' | 'retention' | 'rewards';
type Period = 'all-time' | 'this-month' | 'this-week';

const metrics: { key: Metric; label: string; get: (b: BarberLeaderboard) => number; fmt: (n: number) => string }[] = [
  { key: 'overall', label: 'Overall', get: (b) => b.leaderboardScore, fmt: (n) => `${n} pts` },
  { key: 'visits', label: 'Visits', get: (b) => b.totalVisits, fmt: (n) => `${n}` },
  { key: 'clients', label: 'Clients', get: (b) => b.uniqueClients, fmt: (n) => `${n}` },
  { key: 'retention', label: 'Return rate', get: (b) => b.clientRetentionRate, fmt: (n) => `${n}%` },
  { key: 'rewards', label: 'Rewards', get: (b) => b.earnedRewards, fmt: (n) => `${n}` },
];
const periods: { key: Period; label: string }[] = [
  { key: 'all-time', label: 'All time' }, { key: 'this-month', label: 'This month' }, { key: 'this-week', label: 'This week' },
];

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { key: T; label: string }[] }) {
  return (
    <div className="inline-flex rounded-full bg-[#EFE9DE] p-1">
      {options.map((o) => (
        <button key={o.key} onClick={() => onChange(o.key)} className="relative h-8 rounded-full px-3.5 text-[12.5px] font-medium">
          {value === o.key && <motion.span layoutId={`seg-${options[0].key}`} className="absolute inset-0 rounded-full bg-white shadow-[0_1px_2px_rgba(28,21,18,.08)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className={`relative ${value === o.key ? 'text-[var(--ink)]' : 'text-[#857B6E]'}`}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function AdminLeaderboardPage() {
  const [barbers, setBarbers] = useState<BarberLeaderboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [metric, setMetric] = useState<Metric>('overall');
  const [period, setPeriod] = useState<Period>('all-time');
  const [q, setQ] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/leaderboard?sortBy=${metric}&timePeriod=${period}`)
      .then((r) => r.json())
      .then((d) => (d.success ? setBarbers(d.leaderboard) : toast.error('Could not load the leaderboard')))
      .catch(() => toast.error('Could not load the leaderboard'))
      .finally(() => setLoading(false));
  }, [metric, period]);

  const m = metrics.find((x) => x.key === metric)!;
  const ranked = useMemo(
    () => [...barbers].filter((b) => b.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => m.get(b) - m.get(a)),
    [barbers, q, m]
  );
  const max = Math.max(1, ...ranked.map(m.get));
  const podium = [ranked[1], ranked[0], ranked[2]].filter(Boolean);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="People"
        title={<>The team, <em className="text-[var(--clay)]">ranked.</em></>}
        lede="Visits, loyal clients and return rate, scored together so steady work counts as much as busy weeks."
        actions={<Btn variant="light" icon={Download} onClick={() => toast.success('Export started')}>Export</Btn>}
      />

      <Rise i={1} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="overflow-x-auto"><Segmented value={metric} onChange={setMetric} options={metrics} /></div>
        <Segmented value={period} onChange={setPeriod} options={periods} />
      </Rise>

      {loading ? (
        <Loading label="Ranking the team" />
      ) : (
        <>
          <Rise i={2}>
            <div className="grid grid-cols-3 items-end gap-3 sm:gap-5">
              {podium.map((b) => {
                const place = ranked.indexOf(b) + 1;
                const first = place === 1;
                return (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease, delay: first ? 0.15 : 0.3 }}
                    className={`grain relative isolate flex flex-col items-center overflow-hidden rounded-[22px] px-3 text-center sm:px-6 ${
                      first ? 'g-forest pb-7 pt-8 text-[#F7F4EE] sm:pb-9 sm:pt-10' : 'panel pb-6 pt-7'
                    }`}
                  >
                    {first && <div className="pointer-events-none absolute -top-24 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(176,141,87,.35),transparent_65%)]" />}
                    <div className="relative">
                      {first && <Crown className="absolute -top-6 left-1/2 h-5 w-5 -translate-x-1/2 text-[var(--mute)]" strokeWidth={1.6} />}
                      <Avatar name={b.name} size={first ? 64 : 52} tone={first ? 'light' : 'dark'} />
                    </div>
                    <div className={`mt-4 font-semibold tracking-[-0.02em] leading-tight ${first ? 'text-[19px] sm:text-[24px]' : 'text-[16px] sm:text-[20px] text-[var(--ink)]'}`}>{b.name}</div>
                    <div className={`mt-1 hidden text-[12px] sm:block ${first ? 'text-[#F7F4EE]/55' : 'text-[#857B6E]'}`}>{b.badges?.[0] || 'Barber'}</div>
                    <div className={`num mt-4 font-semibold tracking-[-0.02em] ${first ? 'text-[34px] sm:text-[44px]' : 'text-[26px] sm:text-[32px] text-[var(--ink)]'} leading-none`}>{m.fmt(m.get(b))}</div>
                    <div className={`mt-4 text-[10px] uppercase tracking-[.26em] ${first ? 'text-[var(--mute)]' : 'text-[#ADA394]'}`}>
                      {place === 1 ? 'First' : place === 2 ? 'Second' : 'Third'}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </Rise>

          <Rise i={3}>
            <Panel
              kicker={`${ranked.length} barbers`}
              title="Full ranking"
              pad={false}
            >
              <div className="px-6 pb-4">
                <label className="flex h-10 max-w-xs items-center gap-2 rounded-full bg-[#F7F4EE] px-4 ring-1 ring-[rgba(60,60,67,.14)]">
                  <Search className="h-4 w-4 text-[#ADA394]" strokeWidth={1.7} />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a barber" className="w-full bg-transparent text-[13.5px] outline-none placeholder:text-[#ADA394]" />
                </label>
              </div>
              <div className="hidden grid-cols-[48px_1.6fr_2fr_repeat(3,90px)] gap-4 border-y border-[#EFE9DE] px-6 py-3 text-[11px] uppercase tracking-[.16em] text-[#857B6E] md:grid">
                <span>#</span><span>Barber</span><span>{m.label}</span><span className="text-right">Visits</span><span className="text-right">Clients</span><span className="text-right">Return</span>
              </div>
              <ul>
                {ranked.map((b, i) => (
                  <li key={b._id} className="grid grid-cols-[32px_1fr_auto] items-center gap-4 border-b border-[#EFE9DE] px-6 py-4 last:border-0 md:grid-cols-[48px_1.6fr_2fr_repeat(3,90px)]">
                    <span className={`num font-semibold tracking-[-0.02em] text-[20px] ${i < 3 ? 'text-[var(--mute)]' : 'text-[#ADA394]'}`}>{i + 1}</span>
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={b.name} size={36} tone={i === 0 ? 'dark' : 'light'} />
                      <div className="min-w-0">
                        <div className="truncate text-[14.5px] font-medium text-[var(--ink)]">{b.name}</div>
                        <div className="text-[12px] text-[#857B6E]">{b.monthsWorked} months · {b.badges?.slice(0, 2).join(', ')}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 md:col-auto">
                      <div className="hidden h-[5px] flex-1 overflow-hidden rounded-full bg-[#EFE9DE] md:block">
                        <motion.div className={`h-full rounded-full ${i === 0 ? 'bg-[var(--forest)]' : 'bg-[#B08D57]'}`} initial={{ width: 0 }} animate={{ width: `${(m.get(b) / max) * 100}%` }} transition={{ duration: 1.1, ease, delay: 0.4 + i * 0.07 }} />
                      </div>
                      <span className="num w-16 text-right font-semibold tracking-[-0.02em] text-[16px] text-[var(--ink)]">{m.fmt(m.get(b))}</span>
                    </div>
                    <span className="num hidden text-right text-[13.5px] text-[var(--ink-2)] md:block">{b.totalVisits}</span>
                    <span className="num hidden text-right text-[13.5px] text-[var(--ink-2)] md:block">{b.uniqueClients}</span>
                    <span className="hidden text-right md:block"><Pill tone={b.clientRetentionRate >= 85 ? 'green' : 'neutral'}>{b.clientRetentionRate}%</Pill></span>
                  </li>
                ))}
              </ul>
            </Panel>
          </Rise>
        </>
      )}
    </div>
  );
}
