'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Rise, PageHeader, Btn, Panel, StatStrip, Pill, mad, ease } from '@/components/dash/ui';

type Point = { date: string; revenue: number; visits: number };

const statusTone: Record<string, 'brass' | 'green' | 'neutral' | 'blood' | 'dark'> = {
  pending: 'blood', contacted: 'neutral', confirmed: 'green', completed: 'dark', cancelled: 'neutral',
};
const statusWord: Record<string, string> = {
  pending: 'Needs a reply', contacted: 'Contacted', confirmed: 'Confirmed', completed: 'Done', cancelled: 'Cancelled',
};
const nextStep: Record<string, string> = { pending: 'Confirm', contacted: 'Confirm', confirmed: 'Check in' };

/** Daily revenue as flat ink bars; today in red. Values sit in a ruled frame with three labels. */
function RevenueBars({ data }: { data: Point[] }) {
  if (!data.length) return <div className="h-[200px]" />;
  const max = Math.max(...data.map((d) => d.revenue));
  const top = Math.ceil(max / 1000) * 1000;
  return (
    <div>
      <div className="relative h-[200px] border-b border-[var(--ink)]">
        {[1, 0.5].map((g) => (
          <div key={g} className="absolute inset-x-0 border-t border-dashed border-[var(--rule)]" style={{ bottom: `${g * 100}%` }}>
            <span className="num absolute -top-[9px] right-0 bg-[var(--paper)] pl-2 text-[11px] text-[var(--mute)]">{(top * g / 1000).toFixed(g === 1 ? 0 : 1)}k</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end gap-[3px] pr-8">
          {data.map((d, i) => (
            <motion.div
              key={d.date}
              className={i === data.length - 1 ? 'bg-[var(--red)]' : 'bg-[var(--ink)]'}
              style={{ flex: 1, transformOrigin: 'bottom' }}
              initial={{ height: 0 }}
              animate={{ height: `${(d.revenue / top) * 100}%` }}
              transition={{ duration: 0.6, ease, delay: 0.15 + i * 0.012 }}
              title={`${d.date}: ${mad(d.revenue)}`}
            />
          ))}
        </div>
      </div>
      <div className="num mt-2 flex justify-between pr-8 text-[11px] text-[var(--mute)]">
        <span>{new Date(data[0].date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
        <span>{new Date(data[Math.floor(data.length / 2)].date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
        <span className="text-[var(--red)]">Today</span>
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
  const [title, setTitle] = useState('');

  useEffect(() => {
    setTitle(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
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
  const services: any[] = trend?.servicePerformance || [];
  const maxBarber = Math.max(1, ...board.map((b) => b.totalVisits));
  const ov = res?.overview || {};
  const schedule = bookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'completed' && b.preferredDate >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => (a.preferredDate + a.preferredTime).localeCompare(b.preferredDate + b.preferredTime))
    .slice(0, 7);
  const waiting = bookings.filter((b) => b.status === 'pending');
  const growth = metrics?.revenueGrowthPercentage;

  return (
    <div>
      <PageHeader
        eyebrow="Owner"
        title={title || 'Today'}
        lede={<>{ov.today ?? 0} bookings today. {ov.pending ?? waiting.length} requests are waiting for a reply.</>}
        actions={
          <>
            <Btn href="/admin/scanner" variant="light">Open check-in</Btn>
            <Btn href="/admin/reservations">All bookings</Btn>
          </>
        }
      />

      <Rise i={1}>
        <StatStrip
          items={[
            { label: 'Revenue, last 30 days', value: metrics ? `${Math.round((metrics.totalRevenue || monthRevenue) / 100) / 10}k` : '—', note: growth != null ? `${growth > 0 ? '+' : ''}${growth}% on the month before` : undefined, tone: growth > 0 ? 'up' : growth < 0 ? 'down' : undefined },
            { label: 'Visits', value: metrics?.totalVisits ?? '—', note: metrics?.visitGrowthPercentage != null ? `+${metrics.visitGrowthPercentage}%` : undefined, tone: 'up' },
            { label: 'Clients who came back', value: metrics ? `${metrics.clientRetentionRate}%` : '—' },
            { label: 'Average ticket', value: metrics ? metrics.averageVisitValue : '—', note: 'MAD' },
          ]}
        />
      </Rise>

      <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-12">
        {/* Schedule */}
        <Rise i={2} className="lg:col-span-8">
          <Panel title="Coming up" kicker={`${schedule.length} bookings`} action={{ label: 'Open bookings', href: '/admin/reservations' }}>
            <div className="hidden grid-cols-[110px_1fr_170px_90px] border-b border-[var(--rule)] pb-2 text-[12px] text-[var(--mute)] sm:grid">
              <span>When</span><span>Client</span><span>Status</span><span />
            </div>
            {schedule.map((b) => (
              <div key={b._id} className="grid grid-cols-[64px_1fr_auto] items-baseline gap-x-4 border-b border-[var(--rule)] py-3.5 sm:grid-cols-[110px_1fr_170px_90px]">
                <div className="leading-tight">
                  <div className="num cond text-[22px] font-[650] text-[var(--ink)]">{b.preferredTime}</div>
                  <div className="text-[12px] text-[var(--mute)]">{new Date(b.preferredDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric' })}</div>
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-[600] text-[var(--ink)]">{b.displayName}</div>
                  <div className="truncate text-[13px] text-[var(--mute)]">{b.notes || (b.source === 'guest' ? 'Booked as a guest' : 'Member')}</div>
                  <div className="mt-1 sm:hidden"><Pill tone={statusTone[b.status]}>{statusWord[b.status]}</Pill></div>
                </div>
                <div className="hidden sm:block"><Pill tone={statusTone[b.status]}>{statusWord[b.status]}</Pill></div>
                <div className="text-right">
                  {nextStep[b.status] && (
                    <Link href="/admin/reservations" className="text-[13px] font-medium text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ink)]">
                      {nextStep[b.status]}
                    </Link>
                  )}
                </div>
              </div>
            ))}
            {!schedule.length && <div className="py-6 text-[14px] text-[var(--mute)]">Nothing booked.</div>}
          </Panel>
        </Rise>

        {/* Team */}
        <Rise i={3} className="lg:col-span-4">
          <Panel title="Team" kicker="visits this month" action={{ label: 'Ranking', href: '/admin/leaderboard' }}>
            <ol className="border-t border-[var(--rule)]">
              {board.slice(0, 5).map((b, i) => (
                <li key={b._id} className="border-b border-[var(--rule)] py-3">
                  <div className="flex items-baseline gap-3">
                    <span className="num w-5 text-[13px] text-[var(--mute)]">{i + 1}</span>
                    <span className="flex-1 truncate text-[15px] text-[var(--ink)]">{b.name}</span>
                    <span className="num text-[15px] font-[600] text-[var(--ink)]">{b.totalVisits}</span>
                  </div>
                  <div className="ml-8 mt-2 h-[3px] bg-[var(--rule-2)]">
                    <motion.div className={i === 0 ? 'h-full bg-[var(--red)]' : 'h-full bg-[var(--ink)]'} initial={{ width: 0 }} animate={{ width: `${(b.totalVisits / maxBarber) * 100}%` }} transition={{ duration: 0.7, ease, delay: 0.3 + i * 0.05 }} />
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </Rise>

        {/* Revenue */}
        <Rise i={4} className="lg:col-span-8">
          <Panel title="Revenue" kicker="per day, last 30 days">
            <div className="mb-5 flex items-baseline gap-3">
              <span className="num xcond text-[56px] font-[700] leading-none tracking-[-0.02em] text-[var(--ink)]">{mad(monthRevenue)}</span>
            </div>
            <RevenueBars data={series} />
          </Panel>
        </Rise>

        {/* Services */}
        <Rise i={5} className="lg:col-span-4">
          <Panel title="Services" kicker="by bookings">
            <div className="border-t border-[var(--rule)]">
              {services.map((s) => (
                <div key={s.name} className="flex items-baseline justify-between gap-3 border-b border-[var(--rule)] py-3">
                  <span className="min-w-0 truncate text-[15px] text-[var(--ink)]">{s.name}</span>
                  <span className="num text-[13px] text-[var(--mute)]">{mad(s.revenue)}</span>
                  <span className="num w-10 text-right text-[15px] font-[600] text-[var(--ink)]">{s.bookings}</span>
                </div>
              ))}
            </div>
          </Panel>
        </Rise>
      </div>
    </div>
  );
}
