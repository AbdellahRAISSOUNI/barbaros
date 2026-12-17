'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Wallet, Scissors, Repeat, Receipt, ScanLine, CalendarDays, ChevronRight, Crown } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, StatStrip, Pill, Avatar, mad, ease } from '@/components/dash/ui';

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
                className={`rounded-t-[4px] ${today ? 'bg-[var(--clay)]' : i >= data.length - 7 ? 'bg-[var(--forest)]' : 'bg-[#BFD3C9]'}`}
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
      <div className="num ml-9 mt-2.5 flex justify-between text-[11.5px] text-[var(--mute)]">
        <span>{fmt(data[0].date)}</span>
        <span>{fmt(data[Math.floor(data.length / 2)].date)}</span>
        <span className="font-medium text-[#A85033]">Today</span>
      </div>
    </div>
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

  return (
    <div>
      <PageHeader
        eyebrow="Good morning"
        title="Here's the shop today"
        lede={<>{ov.today ?? 0} bookings on the books today, and {ov.pending ?? waiting} {(ov.pending ?? waiting) === 1 ? 'request is' : 'requests are'} waiting for a reply.</>}
        actions={
          <>
            <Btn href="/admin/scanner" variant="light"><ScanLine className="h-4 w-4" strokeWidth={1.8} /> Check in</Btn>
            <Btn href="/admin/reservations" className="lg:hidden">All bookings</Btn>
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
        {/* Revenue */}
        <Rise i={2} className="lg:col-span-8">
          <Panel title="Revenue" kicker="Per day over the last 30 days" className="h-full">
            <div className="mb-6 flex flex-wrap items-end gap-x-8 gap-y-3">
              <div>
                <div className="text-[12.5px] text-[var(--mute)]">This month</div>
                <div className="num cond mt-1 text-[38px] font-[600] leading-none tracking-[-0.02em] text-[var(--ink)]">{mad(metrics?.totalRevenue || monthRevenue)}</div>
              </div>
              <div>
                <div className="text-[12.5px] text-[var(--mute)]">Last 7 days</div>
                <div className="num cond mt-1 text-[24px] font-[600] leading-none text-[var(--forest-2)]">{mad(week)}</div>
              </div>
            </div>
            <RevenueBars data={series} />
          </Panel>
        </Rise>

        {/* Team */}
        <Rise i={3} className="lg:col-span-4">
          <Panel title="Team" kicker="Visits this month" action={{ label: 'Ranking', href: '/admin/leaderboard' }} className="h-full">
            <ol className="space-y-4">
              {board.slice(0, 5).map((b, i) => (
                <li key={b._id} className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar name={b.name} size={38} />
                    {i === 0 && (
                      <span className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#E9D49A] ring-2 ring-white">
                        <Crown className="h-2.5 w-2.5 text-[#765B21]" strokeWidth={2.4} />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[14.5px] font-[550] text-[var(--ink)]">{b.name}</span>
                      <span className="num text-[14px] font-[600] text-[var(--ink)]">{b.totalVisits}</span>
                    </div>
                    <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-[var(--rule-2)]">
                      <motion.div className={`h-full rounded-full ${i === 0 ? 'bg-[var(--clay)]' : 'bg-[var(--forest-2)]'}`} initial={{ width: 0 }} animate={{ width: `${(b.totalVisits / maxBarber) * 100}%` }} transition={{ duration: 0.8, ease, delay: 0.3 + i * 0.06 }} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </Rise>

        {/* Schedule */}
        <Rise i={4} className="lg:col-span-8">
          <Panel title="Coming up" kicker={`${schedule.length} upcoming bookings`} action={{ label: 'All bookings', href: '/admin/reservations' }} pad={false}>
            <ul className="divide-y divide-[var(--rule-2)] border-t border-[var(--rule-2)]">
              {schedule.map((b) => {
                const d = new Date(b.preferredDate);
                const isToday = b.preferredDate === todayIso;
                return (
                  <li key={b._id}>
                    <Link href="/admin/reservations" className="group flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-[var(--paper)] sm:px-6">
                      <div className={`flex w-[62px] shrink-0 flex-col items-center rounded-[11px] py-1.5 ${isToday ? 'bg-[var(--forest)] text-white' : 'bg-[var(--paper)] text-[var(--ink)]'}`}>
                        <span className="num text-[15px] font-[650] leading-tight">{b.preferredTime}</span>
                        <span className={`text-[11px] ${isToday ? 'text-white/70' : 'text-[var(--mute)]'}`}>{isToday ? 'Today' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</span>
                      </div>
                      <Avatar name={b.displayName} size={36} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14.5px] font-[600] text-[var(--ink)]">{b.displayName}</div>
                        <div className="truncate text-[13px] text-[var(--mute)]">{b.notes || (b.source === 'guest' ? 'Booked as a guest' : 'Club member')}</div>
                      </div>
                      <Pill tone={statusTone[b.status]}>{statusWord[b.status]}</Pill>
                      <ChevronRight className="hidden h-4 w-4 shrink-0 text-[var(--faint)] transition-transform group-hover:translate-x-0.5 sm:block" strokeWidth={1.8} />
                    </Link>
                  </li>
                );
              })}
              {!schedule.length && <li className="px-6 py-6 text-[14px] text-[var(--mute)]">Nothing booked.</li>}
            </ul>
          </Panel>
        </Rise>

        {/* Services */}
        <Rise i={5} className="lg:col-span-4">
          <Panel title="Services" kicker="By bookings this month" className="h-full">
            <ul className="space-y-3.5">
              {services.slice(0, 6).map((s, i) => (
                <li key={s.name}>
                  <div className="flex items-baseline justify-between gap-3 text-[14px]">
                    <span className="min-w-0 truncate text-[var(--ink)]">{s.name}</span>
                    <span className="num shrink-0 text-[var(--mute)]">{s.bookings}</span>
                  </div>
                  <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-[var(--rule-2)]">
                    <motion.div className="h-full rounded-full" style={{ background: ['#1F4A3E', '#2B5A4A', '#4F7A69', '#7FA394', '#AFC6BB', '#CFDDD6'][i] }} initial={{ width: 0 }} animate={{ width: `${(s.bookings / maxService) * 100}%` }} transition={{ duration: 0.8, ease, delay: 0.35 + i * 0.05 }} />
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/admin/services" className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-[var(--forest-2)]">
              <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.8} /> Edit services and prices
            </Link>
          </Panel>
        </Rise>
      </div>
    </div>
  );
}
