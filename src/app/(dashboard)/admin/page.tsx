'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ScanLine, CalendarPlus, ArrowUpRight, Clock3 } from 'lucide-react';
import { Rise, PageHeader, Btn, Panel, StatStrip, Pill, Avatar, mad, ease } from '@/components/dash/ui';

type Point = { date: string; revenue: number; visits: number };

const statusTone: Record<string, 'brass' | 'green' | 'neutral' | 'blood' | 'dark'> = {
  pending: 'brass', contacted: 'neutral', confirmed: 'green', completed: 'dark', cancelled: 'blood',
};

function RevenueChart({ data }: { data: Point[] }) {
  const W = 760, H = 240, P = 8;
  if (!data.length) return <div className="h-[240px]" />;
  const max = Math.max(...data.map((d) => d.revenue)) * 1.12;
  const x = (i: number) => P + (i * (W - P * 2)) / (data.length - 1);
  const y = (v: number) => H - P - (v / max) * (H - P * 2);
  const pts = data.map((d, i) => [x(i), y(d.revenue)]);
  const line = pts.reduce((acc, p, i) => {
    if (!i) return `M${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    const p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] || p;
    const c1 = [p1[0] + (p[0] - p0[0]) / 6, p1[1] + (p[1] - p0[1]) / 6];
    const c2 = [p[0] - (p3[0] - p1[0]) / 6, p[1] - (p3[1] - p1[1]) / 6];
    return `${acc} C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p[0].toFixed(1)},${p[1].toFixed(1)}`;
  }, '');
  const area = `${line} L${x(data.length - 1)},${H} L${x(0)},${H} Z`;
  const last = data[data.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-[240px] w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="rev" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#B08D57" stopOpacity=".28" />
          <stop offset="1" stopColor="#B08D57" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#E9E2D6" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
      ))}
      <motion.path d={area} fill="url(#rev)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 1 }} />
      <motion.path
        d={line} fill="none" stroke="#1C1512" strokeWidth="1.6" vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease }}
      />
      <motion.circle cx={x(data.length - 1)} cy={y(last.revenue)} r="4.5" fill="#B08D57" stroke="#fff" strokeWidth="2"
        initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.6 }} />
    </svg>
  );
}

export default function AdminDashboard() {
  const { data: session } = useSession();
  const [metrics, setMetrics] = useState<any>(null);
  const [trend, setTrend] = useState<any>(null);
  const [res, setRes] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [board, setBoard] = useState<any[]>([]);
  const [greeting, setGreeting] = useState('Welcome back');
  const [today, setToday] = useState('');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
    setToday(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => null);
    Promise.all([
      get('/api/admin/analytics/overview'),
      get('/api/admin/analytics/performance-trends?period=30'),
      get('/api/reservations/stats'),
      get('/api/reservations?limit=6'),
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
  const maxSvc = Math.max(1, ...services.map((s) => s.bookings));
  const maxBarber = Math.max(1, ...board.map((b) => b.totalVisits));
  const ov = res?.overview || {};
  const inbox = [
    { k: 'Waiting', v: ov.pending ?? 0, c: '#B08D57' },
    { k: 'Contacted', v: ov.contacted ?? 0, c: '#9A836D' },
    { k: 'Confirmed', v: ov.confirmed ?? 0, c: '#1B3B36' },
  ];
  const inboxTotal = Math.max(1, inbox.reduce((a, b) => a + b.v, 0));
  const first = (session?.user?.name || '').split(' ')[0];

  return (
    <div>
      <PageHeader
        eyebrow={today || 'Today'}
        title={<>{greeting}{first && first !== 'Barbaros' ? `, ${first}` : ''}.<br /><span className="text-[#957446]">The house is busy.</span></>}
        lede={<>{ov.today ?? 0} bookings today and {ov.pending ?? 0} requests waiting for a reply.</>}
        actions={
          <>
            <Btn href="/admin/scanner" icon={ScanLine}>Check in a client</Btn>
            <Btn href="/admin/reservations" variant="light" icon={CalendarPlus}>Bookings</Btn>
          </>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        <Rise i={1} className="lg:col-span-12">
          <StatStrip
            items={[
              { label: 'Revenue, this month', value: metrics ? mad(metrics.totalRevenue) : '—', note: metrics ? `+${metrics.revenueGrowthPercentage}% on last month` : '', tone: 'up' },
              { label: 'Visits', value: metrics?.totalVisits ?? '—', note: metrics ? `+${metrics.visitGrowthPercentage}%` : '', tone: 'up' },
              { label: 'Active clients', value: metrics?.activeClients ?? '—', note: metrics ? `${metrics.newClientsThisMonth} new this month` : '' },
              { label: 'Come back rate', value: metrics ? `${metrics.clientRetentionRate}%` : '—', note: 'within 60 days' },
            ]}
          />
        </Rise>

        <Rise i={2} className="lg:col-span-8">
          <Panel kicker="This month" title="Revenue" action={{ label: 'Reports', href: '/admin/reports' }}>
            <div className="mb-4 flex items-baseline gap-3">
              <span className="num font-display text-[40px] leading-none text-[#1C1512]">{metrics ? mad(metrics.totalRevenue) : mad(monthRevenue)}</span>
              <Pill tone="green">+{metrics?.revenueGrowthPercentage ?? 0}%</Pill>
            </div>
            <RevenueChart data={series} />
            <div className="mt-2 flex justify-between text-[11px] text-[#ADA394]">
              {series.filter((_, i) => i % 7 === 0).map((d) => (
                <span key={d.date}>{new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
              ))}
            </div>
          </Panel>
        </Rise>

        <Rise i={3} className="lg:col-span-4">
          <Panel kicker="Booking requests" title="Inbox" action={{ label: 'Open', href: '/admin/reservations' }} className="h-full">
            <div className="flex h-2 overflow-hidden rounded-full bg-[#F3EFE8]">
              {inbox.map((s) => (
                <motion.span key={s.k} style={{ background: s.c }} initial={{ width: 0 }} animate={{ width: `${(s.v / inboxTotal) * 100}%` }} transition={{ duration: 1, ease, delay: 0.4 }} />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {inbox.map((s) => (
                <div key={s.k}>
                  <div className="num font-display text-[26px] leading-none text-[#1C1512]">{s.v}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#857B6E]"><span className="h-1.5 w-1.5 rounded-full" style={{ background: s.c }} />{s.k}</div>
                </div>
              ))}
            </div>
            <ul className="mt-6 space-y-1">
              {bookings.slice(0, 4).map((b) => (
                <li key={b._id} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-[#FAF8F4]">
                  <Avatar name={b.displayName} size={34} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] text-[#1C1512]">{b.displayName}</div>
                    <div className="flex items-center gap-1 text-[11.5px] text-[#857B6E]"><Clock3 className="h-3 w-3" strokeWidth={1.7} />{b.formattedDateTime}</div>
                  </div>
                  <Pill tone={statusTone[b.status] || 'neutral'}>{b.status}</Pill>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>

        <Rise i={4} className="lg:col-span-5">
          <Panel kicker="This month" title="Barbers" action={{ label: 'Leaderboard', href: '/admin/leaderboard' }}>
            <ul className="space-y-4">
              {board.slice(0, 5).map((b, i) => (
                <li key={b._id} className="flex items-center gap-3">
                  <span className="num w-5 font-display text-[18px] text-[#ADA394]">{i + 1}</span>
                  <Avatar name={b.name} size={36} tone={i === 0 ? 'dark' : 'light'} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="truncate text-[14px] text-[#1C1512]">{b.name}</span>
                      <span className="num text-[13px] text-[#4E4740]">{b.totalVisits}</span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#F3EFE8]">
                      <motion.div className="h-full rounded-full" style={{ background: i === 0 ? '#B08D57' : '#4E4740' }}
                        initial={{ width: 0 }} animate={{ width: `${(b.totalVisits / maxBarber) * 100}%` }} transition={{ duration: 1.1, ease, delay: 0.5 + i * 0.08 }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>

        <Rise i={5} className="lg:col-span-4">
          <Panel kicker="Most booked" title="Services" action={{ label: 'Menu', href: '/admin/services' }}>
            <ul className="space-y-3.5">
              {services.map((s, i) => (
                <li key={s.name}>
                  <div className="flex items-baseline justify-between text-[13.5px]">
                    <span className="text-[#1C1512]">{s.name}</span>
                    <span className="num text-[#857B6E]">{s.bookings}</span>
                  </div>
                  <div className="mt-1.5 h-6 overflow-hidden rounded-md bg-[#FAF8F4]">
                    <motion.div className="h-full rounded-md bg-[#E6D5B3]" initial={{ width: 0 }} animate={{ width: `${(s.bookings / maxSvc) * 100}%` }} transition={{ duration: 1, ease, delay: 0.5 + i * 0.07 }} />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>

        <Rise i={6} className="lg:col-span-3">
          <div className="grain relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] bg-[#1B3B36] p-6 text-[#F1F5F3]">
            <div className="pointer-events-none absolute -bottom-20 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(143,178,166,.35),transparent)]" />
            <div>
              <div className="text-[10.5px] uppercase tracking-[0.2em] text-[#8FB2A6]">Loyalty club</div>
              <div className="num mt-4 font-display text-[48px] leading-none">{metrics?.loyaltyMembersCount?.toLocaleString('en-US') ?? '—'}</div>
              <div className="mt-2 text-[13px] text-[#F1F5F3]/70">members, {metrics?.rewardsRedeemed ?? 0} rewards enjoyed this month</div>
            </div>
            <Link href="/admin/rewards" className="group mt-8 inline-flex items-center gap-1.5 text-[13px] text-[#F1F5F3]">
              Manage rewards <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
            </Link>
          </div>
        </Rise>
      </div>
    </div>
  );
}
