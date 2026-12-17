'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Scissors, Repeat, Receipt, ScanLine, MessageCircle, Target } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, StatStrip, Pill, Avatar, mad, ease } from '@/components/dash/ui';
import { MedalArt } from '@/components/dash/art';

type Point = { date: string; revenue: number; visits: number };

const statusTone: Record<string, 'brass' | 'green' | 'neutral' | 'blood' | 'dark'> = {
  pending: 'brass', contacted: 'neutral', confirmed: 'green', completed: 'dark', cancelled: 'neutral',
};
const statusWord: Record<string, string> = {
  pending: 'Needs a reply', contacted: 'Contacted', confirmed: 'Confirmed', completed: 'Done', cancelled: 'Cancelled',
};

/** Daily revenue: rounded forest bars on a soft grid, today in terracotta. */
function RevenueBars({ data }: { data: Point[] }) {
  if (!data.length) return <div className="h-[220px]" />;
  const max = Math.max(...data.map((d) => d.revenue));
  const top = Math.ceil(max / 1000) * 1000;
  const fmt = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return (
    <div>
      <div className="relative h-[220px]">
        {[1, 0.75, 0.5, 0.25, 0].map((g) => (
          <div key={g} className="absolute inset-x-0 border-t border-[var(--rule-2)]" style={{ bottom: `${g * 100}%` }}>
            <span className="num absolute -top-[8px] left-0 bg-white pr-2 text-[11px] text-[var(--faint)]">{g ? `${((top * g) / 1000).toFixed(1).replace('.0', '')}k` : '0'}</span>
          </div>
        ))}
        <div className="absolute inset-y-0 left-9 right-0 flex items-end gap-[4px]">
          {data.map((d, i) => {
            const today = i === data.length - 1;
            return (
              <motion.div
                key={d.date}
                className={`rounded-[5px] ${today ? 'bg-[var(--clay)]' : i >= data.length - 7 ? 'bg-[var(--leaf)]' : 'bg-[#CFE3D8]'}`}
                style={{ flex: 1, transformOrigin: 'bottom' }}
                initial={{ height: 0 }}
                animate={{ height: `${(d.revenue / top) * 100}%` }}
                transition={{ duration: 0.7, ease, delay: 0.15 + i * 0.012 }}
                title={`${fmt(d.date)}: ${mad(d.revenue)}`}
              />
            );
          })}
        </div>
      </div>
      <div className="num ml-9 mt-2.5 flex justify-between text-[12px] font-bold text-[var(--mute)]">
        <span>{fmt(data[0].date)}</span>
        <span>{fmt(data[Math.floor(data.length / 2)].date)}</span>
        <span className="font-extrabold text-[var(--clay-dark)]">Today</span>
      </div>
    </div>
  );
}

/** Today against an average day, as a ring that fills. */
function GoalRing({ value, goal }: { value: number; goal: number }) {
  const r = 46, c = 2 * Math.PI * r, p = Math.min(value / Math.max(goal, 1), 1);
  return (
    <svg width="148" height="148" viewBox="0 0 120 120" className="shrink-0 -rotate-90">
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="12" />
      <motion.circle cx="60" cy="60" r={r} fill="none" stroke="var(--sun)" strokeWidth="12" strokeLinecap="round" strokeDasharray={c}
        initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - p) }} transition={{ duration: 1.1, ease, delay: 0.25 }} />
    </svg>
  );
}

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [trend, setTrend] = useState<any>(null);
  const [res, setRes] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [board, setBoard] = useState<any[]>([]);

  useEffect(() => {
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => null);
    Promise.all([
      get('/api/admin/analytics/overview'),
      get('/api/admin/analytics/performance-trends?period=30'),
      get('/api/reservations/stats'),
      get('/api/reservations?limit=10'),
      get('/api/admin/leaderboard'),
    ]).then(([o, t, s, r, l]) => {
      if (o?.success) setMetrics(o.metrics);
      if (t?.success) setTrend(t.data);
      if (s) setRes(s.overview ? s : s.data || s);
      if (r?.reservations) setBookings(r.reservations);
      if (l?.leaderboard) setBoard(l.leaderboard);
    });
  }, []);

  const series: Point[] = trend?.timeSeries || [];
  const monthRevenue = useMemo(() => series.reduce((a, d) => a + d.revenue, 0), [series]);
  const week = useMemo(() => series.slice(-7).reduce((a, d) => a + d.revenue, 0), [series]);
  const services: any[] = trend?.servicePerformance || [];
  const maxService = Math.max(1, ...services.map((s) => s.bookings));
  const maxBarber = Math.max(1, ...board.map((b) => b.totalVisits));
  const ov = res?.overview || {};
  const todayIso = new Date().toISOString().slice(0, 10);
  const schedule = bookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'completed' && b.preferredDate >= todayIso)
    .sort((a, b) => (a.preferredDate + a.preferredTime).localeCompare(b.preferredDate + b.preferredTime))
    .slice(0, 6);
  const waiting = bookings.filter((b) => b.status === 'pending').length;
  const growth = metrics?.revenueGrowthPercentage;
  const todayRev = series.length ? series[series.length - 1].revenue : 0;
  const avgDay = series.length ? Math.round(monthRevenue / series.length) : 0;
  const ringPct = Math.round((todayRev / Math.max(avgDay, 1)) * 100);
  const podium = [board[1], board[0], board[2]].filter(Boolean);

  return (
    <div>
      <PageHeader
        eyebrow="Good morning"
        title="Here's the shop today"
        lede={<>{ov.today ?? 0} bookings on the books today, and {ov.pending ?? waiting} {(ov.pending ?? waiting) === 1 ? 'request is' : 'requests are'} waiting for a reply.</>}
        actions={
          <>
            <Btn href="/admin/reservations" variant="light" icon={MessageCircle}>Reply to requests</Btn>
            <Btn href="/admin/scanner" variant="leaf" icon={ScanLine}>Check in</Btn>
          </>
        }
      />

      <Rise i={1}>
        <StatStrip
          items={[
            { label: 'Revenue', value: metrics ? `${(Math.round((metrics.totalRevenue || monthRevenue) / 100) / 10).toFixed(1)}k` : '—', note: growth != null ? `${growth > 0 ? '+' : ''}${growth}% on last month` : undefined, tone: growth > 0 ? 'up' : growth < 0 ? 'down' : undefined, icon: Wallet },
            { label: 'Visits', value: metrics?.totalVisits ?? '—', note: metrics?.visitGrowthPercentage != null ? `+${metrics.visitGrowthPercentage}% on last month` : undefined, tone: 'up', icon: Scissors },
            { label: 'Came back', value: metrics ? `${metrics.clientRetentionRate}%` : '—', note: 'Within 45 days', icon: Repeat },
            { label: 'Average ticket', value: metrics ? `${metrics.averageVisitValue}` : '—', note: 'MAD per visit', icon: Receipt },
          ]}
        />
      </Rise>

      <div className="mt-5 grid gap-5 lg:mt-6 lg:grid-cols-12 lg:gap-6">
        {/* Today */}
        <Rise i={2} className="lg:col-span-4">
          <div className="flex h-full flex-col rounded-[24px] bg-[var(--forest)] p-5 text-white shadow-[0_6px_0_var(--forest-dark)] sm:p-6">
            <div className="flex items-center gap-2 text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[var(--sun)]"><Target className="h-4 w-4" strokeWidth={2.6} /> Today so far</div>
            <div className="mt-5 flex flex-1 flex-col items-center justify-center text-center">
              <div className="relative">
                <GoalRing value={todayRev} goal={avgDay} />
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="num text-[30px] font-black leading-none">{ringPct}%</span>
                  <span className="mt-1 max-w-[84px] text-[11.5px] font-bold leading-tight text-white/60">of a usual day</span>
                </div>
              </div>
              <div className="num mt-4 text-[30px] font-black leading-none">{mad(todayRev)}</div>
              <div className="mt-1.5 text-[13.5px] font-semibold text-white/65">An average day is {mad(avgDay)}</div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-6">
              <div className="rounded-[14px] bg-white/10 p-3">
                <div className="num text-[22px] font-black leading-none">{ov.today ?? 0}</div>
                <div className="mt-1 text-[12.5px] font-bold text-white/65">booked today</div>
              </div>
              <div className="rounded-[14px] bg-[var(--sun)] p-3 text-[#4A3307] shadow-[0_4px_0_var(--sun-dark)]">
                <div className="num text-[22px] font-black leading-none">{ov.pending ?? waiting}</div>
                <div className="mt-1 text-[12.5px] font-extrabold">waiting on you</div>
              </div>
            </div>
          </div>
        </Rise>

        {/* Revenue */}
        <Rise i={3} className="lg:col-span-8">
          <Panel title="Revenue" kicker="Per day over the last 30 days" className="h-full">
            <div className="mb-6 flex flex-wrap items-end gap-x-8 gap-y-3">
              <div>
                <div className="text-[13px] font-bold text-[var(--mute)]">This month</div>
                <div className="num mt-1 text-[36px] font-black leading-none tracking-[-0.02em] text-[var(--ink)]">{mad(metrics?.totalRevenue || monthRevenue)}</div>
              </div>
              <div>
                <div className="text-[13px] font-bold text-[var(--mute)]">Last 7 days</div>
                <div className="num mt-1 text-[24px] font-black leading-none text-[var(--leaf)]">{mad(week)}</div>
              </div>
              {growth != null && <span className={`mb-1 inline-flex h-8 items-center rounded-full px-3 text-[13px] font-black ${growth >= 0 ? 'bg-[var(--leaf-tint)] text-[var(--leaf-dark)]' : 'bg-[var(--clay-tint)] text-[var(--clay-dark)]'}`}>{growth > 0 ? '+' : ''}{growth}% on last month</span>}
            </div>
            <RevenueBars data={series} />
          </Panel>
        </Rise>

        {/* Schedule */}
        <Rise i={4} className="lg:col-span-7">
          <Panel title="Coming up" kicker={`${schedule.length} upcoming bookings`} action={{ label: 'All bookings', href: '/admin/reservations' }} pad={false}>
            <ul className="divide-y-2 divide-[var(--rule-2)] border-t-2 border-[var(--rule-2)]">
              {schedule.map((b) => {
                const d = new Date(b.preferredDate);
                const isToday = b.preferredDate === todayIso;
                return (
                  <li key={b._id} className="flex items-center gap-3.5 px-5 py-3 sm:px-6">
                    <div className={`flex w-[62px] shrink-0 flex-col items-center rounded-[12px] py-1.5 ${isToday ? 'bg-[var(--leaf)] text-white shadow-[0_3px_0_var(--leaf-dark)]' : 'bg-[var(--paper)] text-[var(--ink)]'}`}>
                      <span className="num text-[15.5px] font-black leading-tight">{b.preferredTime}</span>
                      <span className={`text-[11px] font-bold ${isToday ? 'text-white/80' : 'text-[var(--mute)]'}`}>{isToday ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</span>
                    </div>
                    <Avatar name={b.displayName} size={38} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] font-extrabold text-[var(--ink)]">{b.displayName}</div>
                      <div className="truncate text-[13px] font-semibold text-[var(--mute)]">{b.notes || (b.source === 'guest' ? 'Booked as a guest' : 'Club member')}</div>
                    </div>
                    {b.status === 'pending'
                      ? <Btn href="/admin/reservations" variant="sun" size="sm">Reply</Btn>
                      : <Pill tone={statusTone[b.status]}>{statusWord[b.status]}</Pill>}
                  </li>
                );
              })}
              {!schedule.length && <li className="px-6 py-6 text-[14px] text-[var(--mute)]">Nothing booked.</li>}
            </ul>
          </Panel>
        </Rise>

        {/* Team */}
        <Rise i={5} className="lg:col-span-5">
          <Panel title="Team" kicker="Visits this month" action={{ label: 'Ranking', href: '/admin/leaderboard' }} className="h-full">
            <div className="flex items-end justify-center gap-2.5">
              {podium.map((b) => {
                const place = (board.indexOf(b) + 1) as 1 | 2 | 3;
                const h = { 1: 96, 2: 70, 3: 54 }[place];
                const bg = { 1: ['var(--sun)', 'var(--sun-dark)', '#4A3307'], 2: ['var(--leaf-tint)', '#BFD8CB', 'var(--leaf-dark)'], 3: ['var(--clay-tint)', '#EBC3AE', 'var(--clay-dark)'] }[place];
                return (
                  <div key={b._id} className="flex w-full max-w-[120px] flex-col items-center">
                    <div className="relative">
                      <Avatar name={b.name} size={place === 1 ? 56 : 46} />
                      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2"><MedalArt place={place} size={26} /></span>
                    </div>
                    <div className="mt-3.5 w-full truncate text-center text-[14px] font-extrabold text-[var(--ink)]">{b.name.split(' ')[0]}</div>
                    <motion.div className="mt-2 flex w-full flex-col items-center justify-start overflow-hidden rounded-t-[14px] pt-2.5" style={{ background: bg[0], boxShadow: `inset 0 -4px 0 ${bg[1]}`, color: bg[2] }}
                      initial={{ height: 0 }} animate={{ height: h }} transition={{ duration: 0.7, ease, delay: 0.3 + place * 0.08 }}>
                      <span className="num text-[22px] font-black leading-none">{b.totalVisits}</span>
                      <span className="text-[11px] font-extrabold">visits</span>
                    </motion.div>
                  </div>
                );
              })}
            </div>
            <ol className="mt-4 space-y-2">
              {board.slice(3, 6).map((b, i) => (
                <li key={b._id} className="flex items-center gap-3 rounded-[14px] bg-[var(--paper)] px-3 py-2.5">
                  <span className="num w-5 text-center text-[14px] font-black text-[var(--mute)]">{i + 4}</span>
                  <Avatar name={b.name} size={32} />
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-extrabold text-[var(--ink)]">{b.name}</span>
                  <span className="num text-[14.5px] font-black text-[var(--ink)]">{b.totalVisits}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </Rise>

        {/* Services */}
        <Rise i={6} className="lg:col-span-12">
          <Panel title="Services" kicker="By bookings this month" action={{ label: 'Edit services', href: '/admin/services' }}>
            <ul className="grid gap-x-8 gap-y-3.5 md:grid-cols-2">
              {services.slice(0, 6).map((s, i) => (
                <li key={s.name} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-[14px] font-black" style={{ background: i ? 'var(--leaf-tint)' : 'var(--leaf)', color: i ? 'var(--leaf-dark)' : '#fff' }}>{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3 text-[14.5px]">
                      <span className="min-w-0 truncate font-extrabold text-[var(--ink)]">{s.name}</span>
                      <span className="num shrink-0 font-black text-[var(--ink)]">{s.bookings}</span>
                    </div>
                    <div className="mt-1.5 h-[10px] overflow-hidden rounded-full bg-[var(--rule-2)]">
                      <motion.div className="h-full rounded-full bg-[var(--leaf)]" style={{ opacity: 1 - i * 0.11 }} initial={{ width: 0 }} animate={{ width: `${(s.bookings / maxService) * 100}%` }} transition={{ duration: 0.8, ease, delay: 0.35 + i * 0.05 }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>
      </div>
    </div>
  );
}
