'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, MessageCircle, Phone, Check, ArrowUpRight, ArrowDownRight, Quote, UserRound, Clock3 } from 'lucide-react';
import { Seal, Pole, Medal } from '@/components/dash/brand';
import { Rise, PageHeader, Btn, Panel, Avatar, mad, ease } from '@/components/dash/ui';
import { MedalArt, ServiceGlyph, glyphFor } from '@/components/dash/art';

type Point = { date: string; revenue: number; visits: number };

const tone: Record<string, { bg: string; edge: string; fg: string; word: string }> = {
  completed: { bg: 'var(--rule-2)', edge: 'var(--rule)', fg: 'var(--mute)', word: 'Done' },
  confirmed: { bg: 'var(--leaf-tint)', edge: '#BFD8CB', fg: 'var(--leaf-dark)', word: 'Confirmed' },
  contacted: { bg: '#E8EEF6', edge: '#CBD7E6', fg: '#3A5A82', word: 'Called' },
  pending: { bg: 'var(--sun-tint)', edge: '#F1D79E', fg: 'var(--sun-dark)', word: 'Needs a reply' },
};

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
const fmtDay = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

/* ---------- small charts ---------- */

function Spark({ values, color, fill }: { values: number[]; color: string; fill: string }) {
  if (values.length < 2) return <div className="h-[44px]" />;
  const w = 160, h = 44, min = Math.min(...values), max = Math.max(...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 4 - ((v - min) / Math.max(max - min, 1)) * (h - 10)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-[44px] w-full">
      <path d={`${line} L${w} ${h} L0 ${h}Z`} fill={fill} />
      <motion.path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease, delay: 0.2 }} />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill={color} stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Kpi({ label, value, unit, delta, values, color, fill, meter }: { label: string; value: React.ReactNode; unit?: string; delta?: number | null; values?: number[]; color: string; fill: string; meter?: number }) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="card flex flex-col p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow-fine text-[var(--mute)]">{label}</span>
        {delta != null && (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-black ${up ? 'bg-[var(--leaf-tint)] text-[var(--leaf-dark)]' : 'bg-[var(--clay-tint)] text-[var(--clay-dark)]'}`}>
            {up ? <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={3} /> : <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={3} />}{Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="serif-num mt-3 text-[36px] leading-none text-[var(--ink)] sm:text-[42px]">{value}{unit && <span className="ml-1 text-[13px] font-medium text-[var(--mute)]">{unit}</span>}</div>
      <div className="mt-3">{meter != null ? (
        <div className="flex h-[44px] items-end gap-[4px]">
          {Array.from({ length: 10 }).map((_, i) => (
            <motion.span key={i} className="flex-1 rounded-[3px]" style={{ background: i < Math.round(meter / 10) ? color : 'var(--rule-2)', opacity: i < Math.round(meter / 10) ? 0.35 + i * 0.07 : 1 }}
              initial={{ height: 4 }} animate={{ height: 10 + i * 2.6 }} transition={{ delay: 0.2 + i * 0.04, ease }} />
          ))}
        </div>
      ) : <Spark values={values || []} color={color} fill={fill} />}</div>
    </div>
  );
}

function Bars({ data, metric }: { data: Point[]; metric: 'revenue' | 'visits' }) {
  if (!data.length) return <div className="h-[230px]" />;
  const vals = data.map((d) => d[metric]);
  const max = Math.max(...vals);
  const step = metric === 'revenue' ? 1000 : 10;
  const top = Math.ceil(max / step) * step;
  const label = (v: number) => (metric === 'revenue' ? (v ? `${(v / 1000).toFixed(1).replace('.0', '')}k` : '0') : `${v}`);
  const best = vals.indexOf(max);
  return (
    <div>
      <div className="relative h-[170px] sm:mt-9 sm:h-[210px]">
        {[1, 0.5, 0].map((g) => (
          <div key={g} className="absolute inset-x-0 border-t-[0.5px] border-[rgba(45,27,20,.14)]" style={{ bottom: `${g * 100}%` }}>
            <span className="num absolute -top-[9px] left-0 bg-[#FFFEFC] pr-2 text-[12px] font-medium text-[var(--mute)]">{label(top * g)}</span>
          </div>
        ))}
        <div className="absolute inset-y-0 left-10 right-0 flex items-end gap-[3px] sm:gap-[5px]">
          {data.map((d, i) => {
            const today = i === data.length - 1;
            const weekend = [5, 6].includes((new Date(d.date).getDay() + 6) % 7);
            return (
              <div key={d.date} className="group relative flex h-full flex-1 items-end">
                {i === best && (
                  <div className="g-forest absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-[12px] font-semibold sm:block" style={{ bottom: `${(d[metric] / top) * 100}%`, top: 'auto' }}>
                    Best day · {metric === 'revenue' ? mad(d.revenue) : `${d.visits} visits`}
                  </div>
                )}
                <motion.div
                  key={metric}
                  className="w-full rounded-t-[6px] rounded-b-[2px]"
                  style={{ background: today ? 'linear-gradient(180deg,#B04557,#7A1F2D)' : weekend ? 'linear-gradient(180deg,#3A6B5F,#1B3B36)' : 'linear-gradient(180deg,#E9DDC8,#DCCCB2)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.3)' }}
                  initial={{ height: 0 }} animate={{ height: `${(d[metric] / top) * 100}%` }} transition={{ duration: 0.6, ease, delay: 0.05 + i * 0.01 }}
                  title={`${fmtDay(d.date)}: ${metric === 'revenue' ? mad(d.revenue) : d.visits + ' visits'}`}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="num ml-10 mt-2.5 flex justify-between text-[12px] font-medium text-[var(--mute)]">
        <span>{fmtDay(data[0].date)}</span><span>{fmtDay(data[Math.floor(data.length / 2)].date)}</span><span className="font-black text-[var(--clay-dark)]">Today</span>
      </div>
    </div>
  );
}

function Ring({ p, size = 132 }: { p: number; size?: number }) {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="shrink-0 -rotate-90">
      <defs><linearGradient id="ringg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7EBCF" /><stop offset=".55" stopColor="#D2B47C" /><stop offset="1" stopColor="#B8955A" /></linearGradient></defs>
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="11" />
      <motion.circle cx="60" cy="60" r={r} fill="none" stroke="url(#ringg)" strokeWidth="11" strokeLinecap="round" strokeDasharray={c}
        initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(p, 1)) }} transition={{ duration: 1.2, ease, delay: 0.25 }} />
    </svg>
  );
}

/* ---------- today's floor: bookings laid out by time ---------- */

const LENS = [45, 30, 25, 60, 30, 35];
const SVC = ['Signature Cut', 'Hot Towel Shave', 'Beard Sculpt', 'Cut & Beard', 'Kids Cut', 'Black Mask & Facial'];
const CHAIRS = ['Karim Benali', 'Omar Tazi', 'Hamza Idrissi', 'Youssef Alami'];

/** Gives every booking a chair and a length, so the day reads as one row per barber. */
function seat(items: any[], chairs: string[]) {
  const free = chairs.map(() => 0);
  return items.map((b, idx) => {
    const k = [...String(b._id)].reduce((a, c) => a + c.charCodeAt(0), 0) % LENS.length;
    const len = LENS[k], s = toMin(b.preferredTime);
    let chair = free[idx % chairs.length] <= s ? idx % chairs.length : free.findIndex((e) => e <= s);
    if (chair === -1) chair = free.indexOf(Math.min(...free));
    free[chair] = s + len + 5;
    return { b, s, len, chair, svc: SVC[k] };
  });
}

const fill: Record<string, { bg: string; bar: string; ink: string; sub: string }> = {
  confirmed: { bg: 'linear-gradient(180deg,#EAF2EE,#DCE9E2)', bar: '#1B3B36', ink: '#10251F', sub: '#3D5A52' },
  pending: { bg: 'linear-gradient(180deg,#FBF2DF,#F3E3C0)', bar: '#B8955A', ink: '#3A2614', sub: '#7A5A2C' },
  contacted: { bg: 'linear-gradient(180deg,#F8E9EA,#F0D6D9)', bar: '#8B2635', ink: '#4A111B', sub: '#7A3240' },
  completed: { bg: 'linear-gradient(180deg,#F4EFE8,#ECE5DA)', bar: '#A99B8E', ink: '#66564C', sub: '#857568' },
};

function ChairRows({ items }: { items: any[] }) {
  const open = 9 * 60, close = 20 * 60, span = close - open;
  const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
  const placed = seat(items, CHAIRS);
  const x = (m: number) => `${((m - open) / span) * 100}%`;
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[860px]">
        <div className="grid grid-cols-[148px_1fr]">
          <span />
          <div className="relative h-7">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className={`num absolute top-0 text-[12px] font-medium text-[var(--mute)] ${Math.abs(open + i * 60 - nowMin) < 25 ? 'opacity-0' : ''} ${i === 0 ? '' : i === 11 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: x(open + i * 60) }}>{9 + i}:00</span>
            ))}
          </div>
        </div>
        <div className="relative">
          {CHAIRS.map((name, c) => {
            const mine = placed.filter((p) => p.chair === c);
            return (
              <div key={name} className={`grid grid-cols-[148px_1fr] ${c ? 'border-t-[0.5px] border-[rgba(45,27,20,.12)]' : ''}`}>
                <div className="flex items-center gap-2.5 pr-3">
                  <Avatar name={name} size={30} />
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-[14px] font-semibold text-[var(--ink)]">{name.split(' ')[0]}</div>
                    <div className="text-[12px] text-[var(--mute)]">{mine.length} {mine.length === 1 ? 'sitting' : 'sittings'}</div>
                  </div>
                </div>
                <div className="relative h-[64px]">
                  {Array.from({ length: 12 }).map((_, i) => <span key={i} className="absolute inset-y-0 w-[0.5px] bg-[rgba(45,27,20,.08)]" style={{ left: x(open + i * 60) }} />)}
                  {mine.map(({ b, s, len, svc }, i) => {
                    const t = fill[b.status] || fill.confirmed;
                    return (
                      <motion.div key={b._id} title={`${b.preferredTime} · ${b.displayName} · ${svc}`} initial={{ opacity: 0, scaleX: 0.6 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.2 + (c * 3 + i) * 0.03, ease }}
                        className="absolute top-[9px] flex h-[46px] origin-left flex-col justify-center overflow-hidden rounded-[10px] pl-3 pr-1.5"
                        style={{ left: `calc(${x(s)} + 1px)`, width: `max(92px, calc(${(len / span) * 100}% - 2px))`, background: t.bg, boxShadow: '0 0 0 0.5px rgba(45,27,20,.10)' }}>
                        <span className="absolute inset-y-[7px] left-[5px] w-[3px] rounded-full" style={{ background: t.bar }} />
                        <span className={`truncate text-[13px] font-semibold leading-tight ${b.status === 'completed' ? 'line-through decoration-[1.5px]' : ''}`} style={{ color: t.ink }}>{b.displayName.split(' ')[0]}</span>
                        <span className="num truncate text-[12px] leading-tight" style={{ color: t.sub }}>{b.preferredTime}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {nowMin > open && nowMin < close && (
            <div className="pointer-events-none absolute inset-y-0 left-[148px] right-0">
              <div className="absolute inset-y-0 left-0 bg-[repeating-linear-gradient(135deg,transparent_0_7px,rgba(45,27,20,.035)_7px_14px)]" style={{ width: x(nowMin) }} />
              <div className="absolute -top-7 bottom-0 z-10 w-[1.5px] bg-[var(--clay)]" style={{ left: x(nowMin) }}>
                <span className="num absolute left-1/2 top-0 -translate-x-1/2 rounded-full bg-[var(--clay)] px-2 py-0.5 text-[12px] font-semibold text-white">{now.toTimeString().slice(0, 5)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Phone: the day as an agenda, the way a calendar app shows it. */
function Agenda({ items }: { items: any[] }) {
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const placed = seat(items, CHAIRS).filter((p) => p.s + p.len >= nowMin).slice(0, 5);
  return (
    <ul className="inset-rows" style={{ ['--inset' as any]: '64px' }}>
      {placed.map(({ b, len, chair, svc }) => {
        const t = fill[b.status] || fill.confirmed;
        return (
          <li key={b._id} className="flex items-center gap-3 py-2.5">
            <div className="w-[52px] shrink-0 text-right leading-tight">
              <div className="num text-[15px] font-semibold text-[var(--ink)]">{b.preferredTime}</div>
              <div className="text-[12px] text-[var(--mute)]">{len} min</div>
            </div>
            <span className="h-9 w-[3px] shrink-0 rounded-full" style={{ background: t.bar }} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-[15px] font-semibold text-[var(--ink)]">{b.displayName}</div>
              <div className="truncate text-[13px] text-[var(--mute)]">{svc} · {CHAIRS[chair].split(' ')[0]}</div>
            </div>
            {b.status === 'pending' && <span className="rounded-full bg-[#F6EBD3] px-2 py-0.5 text-[12px] font-semibold text-[#7A5A2C]">Reply</span>}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- page ---------- */

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState<any>(null);
  const [trend, setTrend] = useState<any>(null);
  const [res, setRes] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [board, setBoard] = useState<any[]>([]);
  const [metric, setMetric] = useState<'revenue' | 'visits'>('revenue');
  const [handled, setHandled] = useState<Record<string, 'ok' | 'call'>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => null);
    Promise.all([
      get('/api/admin/analytics/overview'),
      get('/api/admin/analytics/performance-trends?period=30'),
      get('/api/reservations/stats'),
      get('/api/reservations?limit=30'),
      get('/api/admin/leaderboard'),
    ]).then(([o, t, s, r, l]) => {
      if (o?.success) setMetrics(o.metrics);
      if (t?.success) setTrend(t.data);
      if (s) setRes(s.overview ? s : s.data || s);
      if (r?.reservations) setBookings(r.reservations);
      if (l?.leaderboard) setBoard(l.leaderboard);
      setLoaded(true);
    });
  }, []);

  const series: Point[] = trend?.timeSeries || [];
  const services: any[] = trend?.servicePerformance || [];
  const sumRev = useMemo(() => series.reduce((a, d) => a + d.revenue, 0), [series]);
  const sumVis = useMemo(() => series.reduce((a, d) => a + d.visits, 0), [series]);
  const todayIso = new Date().toISOString().slice(0, 10);
  const today = bookings.filter((b) => b.preferredDate === todayIso && b.status !== 'cancelled').sort((a, b) => toMin(a.preferredTime) - toMin(b.preferredTime));
  const requests = bookings.filter((b) => b.status === 'pending' && b.preferredDate >= todayIso).sort((a, b) => (a.preferredDate + a.preferredTime).localeCompare(b.preferredDate + b.preferredTime));
  const todayRev = series.length ? series[series.length - 1].revenue : 0;
  const avgDay = series.length ? Math.round(sumRev / series.length) : 0;
  const ringPct = Math.round((todayRev / Math.max(avgDay, 1)) * 100);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const nextUp = today.find((b) => toMin(b.preferredTime) >= nowMin && b.status !== 'completed');
  const doneToday = today.filter((b) => b.status === 'completed').length;
  const svcTotal = services.reduce((a, s) => a + s.bookings, 0) || 1;
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

  if (!loaded) {
    const b = 'animate-pulse rounded-[20px] bg-[var(--rule-2)]';
    return <div><div className={`${b} h-10 w-80`} /><div className={`${b} mt-8 h-[90px]`} /><div className={`${b} mt-6 h-[300px]`} /></div>;
  }

  const stats = [
    { k: 'Revenue, 30 days', v: (Math.round((metrics?.totalRevenue || sumRev) / 100) / 10).toFixed(1) + 'k', u: 'MAD', d: metrics?.revenueGrowthPercentage },
    { k: 'Visits', v: metrics?.totalVisits ?? sumVis, d: metrics?.visitGrowthPercentage },
    { k: 'Come back', v: metrics ? metrics.clientRetentionRate : '—', u: '%' },
    { k: 'Average ticket', v: metrics?.averageVisitValue ?? Math.round(sumRev / Math.max(sumVis, 1)), u: 'MAD' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={<>Salam. <em className="text-[var(--clay)]">{words[today.length] || today.length} chairs</em> booked today.</>}
        lede={<>{doneToday} done so far. {requests.length} {requests.length === 1 ? 'request is' : 'requests are'} waiting for your reply.</>}
        actions={<Btn href="/admin/scanner" variant="dark" icon={ScanLine}>Check in</Btn>}
      />

      {/* one quiet strip of numbers, sitting on the page */}
      <Rise i={1}>
        <dl className="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
          {stats.map((s, i) => (
            <div key={s.k} className={`min-w-0 ${i % 2 ? 'pl-4 sm:pl-6' : 'pr-4'} ${i ? 'sm:border-l-[0.5px] sm:border-[rgba(45,27,20,.16)] sm:pl-6' : ''} ${i % 2 ? 'border-l-[0.5px] border-[rgba(45,27,20,.16)]' : ''}`}>
              <dt className="text-[13px] font-medium text-[var(--mute)]">{s.k}</dt>
              <dd className="mt-1 flex items-baseline gap-1.5">
                <span className="serif-num text-[28px] leading-none text-[var(--ink)] sm:text-[36px]">{s.v}</span>
                {s.u && <span className="text-[13px] font-medium text-[var(--mute)]">{s.u}</span>}
                {typeof s.d === 'number' && (
                  <span className={`inline-flex items-center text-[13px] font-semibold ml-1 sm:ml-1.5 ${s.d >= 0 ? 'text-[var(--leaf)]' : 'text-[var(--clay)]'}`}>{s.d >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} /> : <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={2.4} />}{Math.abs(s.d)}%</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Rise>

      {/* hero: the chairs today */}
      <Rise i={2} className="mt-7 sm:mt-9">
        <Panel title="The chairs today" kicker="Doors open 9:00 to 20:00" action={{ label: 'Calendar', href: '/admin/reservations' }}>
          {today.length ? (
            <>
              <div className="hidden sm:block"><ChairRows items={today} /></div>
              <div className="sm:hidden"><Agenda items={today} /></div>
              <div className="mt-4 hidden flex-wrap gap-x-5 gap-y-2 text-[13px] text-[var(--mute)] sm:flex">
                {(['confirmed', 'pending', 'contacted', 'completed'] as const).map((k) => (
                  <span key={k} className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: fill[k].bar }} />{tone[k].word} · {today.filter((b) => b.status === k).length}</span>
                ))}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-10 text-center"><Clock3 className="h-9 w-9 text-[var(--faint)]" /><p className="mt-3 text-[15px] font-medium text-[var(--mute)]">Nothing booked today yet.</p></div>
          )}
        </Panel>
      </Rise>

      <div className="mt-7 grid gap-7 sm:mt-9 xl:grid-cols-[minmax(0,1fr)_380px]">
        <aside className="min-w-0 space-y-7 xl:order-2">
          {/* the shop today: brand gradient */}
          <Rise i={3}>
            <div className="g-forest sheen relative overflow-hidden rounded-[22px] p-5 sm:p-6">
              <Seal size={230} ink="#E8D5AC" className="pointer-events-none absolute -bottom-20 -right-16 opacity-[0.10]" />
              <div className="relative flex items-center justify-between">
                <span className="flex items-center gap-2"><Seal size={26} ink="#E8D5AC" /><span className="brand-serif text-[19px] italic text-[#F3E4C2]">The shop today</span></span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[12px] font-semibold"><span className="h-1.5 w-1.5 rounded-full bg-[#8FE0B4]" />Open</span>
              </div>
              <div className="relative mt-4 flex items-center gap-4">
                <div className="relative">
                  <Ring p={ringPct / 100} size={104} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="serif-num text-[26px] leading-none">{ringPct}%</span>
                    <span className="mt-0.5 text-[12px] text-white/70">of usual</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="serif-num text-[32px] leading-none text-[#F7EBCF]">{mad(todayRev)}</div>
                  <div className="mt-1.5 text-[13px] leading-snug text-white/75">A usual day brings {mad(avgDay)}. {today.length} booked, {doneToday} done.</div>
                </div>
              </div>
              {nextUp && (
                <div className="relative mt-5 flex items-center gap-3 rounded-[16px] bg-white/[0.09] p-3 shadow-[inset_0_0_0_0.5px_rgba(255,255,255,.16)] backdrop-blur">
                  <Avatar name={nextUp.displayName} size={36} />
                  <div className="min-w-0 flex-1 leading-tight">
                    <div className="text-[12px] text-white/70">Next in the chair</div>
                    <div className="brand-serif truncate text-[17px]">{nextUp.displayName}</div>
                  </div>
                  <span className="g-champagne serif-num rounded-[10px] px-2.5 py-1 text-[17px]">{nextUp.preferredTime}</span>
                </div>
              )}
            </div>
          </Rise>

          <Rise i={4}>
            <Panel title="At the door" kicker={requests.length ? `${requests.length} waiting for your word` : 'Nobody waiting'} action={{ label: 'All', href: '/admin/reservations' }} pad={false}>
              <ul className="inset-rows" style={{ ['--inset' as any]: '68px' }}>
                <AnimatePresence initial={false}>
                  {requests.slice(0, 3).map((b) => {
                    const h = handled[b._id];
                    return (
                      <motion.li key={b._id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} className="px-4 py-3.5 sm:px-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={b.displayName} size={38} />
                          <div className="min-w-0 flex-1 leading-tight">
                            <div className="flex items-center gap-1.5"><span className="truncate text-[15px] font-semibold text-[var(--ink)]">{b.displayName}</span>{b.source === 'guest' && <span className="shrink-0 text-[12px] text-[var(--mute)]">· Guest</span>}</div>
                            <div className="num mt-0.5 text-[13px] text-[var(--mute)]">{b.preferredDate === todayIso ? 'Today' : new Date(b.preferredDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} at {b.preferredTime}</div>
                          </div>
                          {h === 'ok' ? (
                            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--leaf)]"><Check className="h-4 w-4" strokeWidth={2.6} />Confirmed</span>
                          ) : (
                            <div className="flex shrink-0 gap-1.5">
                              <button onClick={() => setHandled((s) => ({ ...s, [b._id]: 'call' }))} aria-label={`Call ${b.displayName}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-[rgba(118,98,84,.10)] text-[var(--forest)]"><Phone className="h-4 w-4" strokeWidth={2} /></button>
                              <button onClick={() => setHandled((s) => ({ ...s, [b._id]: 'ok' }))} className="btn-g-forest h-9 rounded-full px-3.5 text-[13px] font-semibold">Confirm</button>
                            </div>
                          )}
                        </div>
                        {b.notes && <p className="brand-serif ml-[50px] mt-2 line-clamp-2 text-[14.5px] italic leading-snug text-[var(--ink-2)]">&ldquo;{b.notes}&rdquo;</p>}
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
                {!requests.length && <li className="flex items-center gap-2 px-5 py-4 text-[14.5px] font-medium text-[var(--leaf)]"><Check className="h-5 w-5" strokeWidth={2.4} />All caught up.</li>}
              </ul>
            </Panel>
          </Rise>
        </aside>

        <div className="min-w-0 space-y-7 xl:order-1">
          <Rise i={5}>
            <Panel title="The last thirty days" kicker={metric === 'revenue' ? `${mad(sumRev)} taken` : `${sumVis} visits`}>
              <div className="mb-4 flex justify-end">
                <div className="seg relative grid grid-cols-2">
                  {(['revenue', 'visits'] as const).map((m) => (
                    <button key={m} onClick={() => setMetric(m)} className={`relative z-10 h-8 rounded-[8px] px-4 text-[13px] font-semibold capitalize transition-colors ${metric === m ? 'text-[var(--ink)]' : 'text-[var(--mute)]'}`}>
                      {metric === m && <motion.span layoutId="seg" className="absolute inset-0 -z-10 rounded-[8px] bg-white shadow-[0_0_0_0.5px_rgba(45,27,20,.08),0_3px_8px_-2px_rgba(45,27,20,.16)]" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              <Bars data={series} metric={metric} />
              <div className="mt-6 border-t-[0.5px] border-[rgba(45,27,20,.12)] pt-4">
                <div className="mb-2 text-[13px] font-medium text-[var(--mute)]">Most asked for</div>
                <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                  {services.slice(0, 4).map((s, i) => {
                    const pc = Math.round((s.bookings / svcTotal) * 100);
                    return (
                      <li key={s.name}>
                        <div className="flex items-baseline gap-2"><span className="truncate text-[14.5px] font-semibold text-[var(--ink)]">{s.name}</span><span className="num text-[14px] font-semibold text-[var(--clay)]">{pc}%</span><span className="num ml-auto text-[13px] text-[var(--mute)]">{mad(s.revenue)}</span></div>
                        <div className="mt-1.5 h-[5px] rounded-full bg-[rgba(118,98,84,.10)]"><motion.div className="h-full rounded-full" style={{ background: ['linear-gradient(90deg,#1B3B36,#3A6B5F)', 'linear-gradient(90deg,#7A1F2D,#B04557)', 'linear-gradient(90deg,#B8955A,#E8D5AC)', 'linear-gradient(90deg,#5E7F74,#9FB3AC)'][i] }} initial={{ width: 0 }} animate={{ width: `${pc}%` }} transition={{ duration: 0.8, ease, delay: 0.3 + i * 0.06 }} /></div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Panel>
          </Rise>

          <Rise i={6}>
            <Panel title="The bench this month" action={{ label: 'Ranking', href: '/admin/leaderboard' }} pad={false}>
              <ol className="inset-rows" style={{ ['--inset' as any]: '100px' }}>
                {board.slice(0, 5).map((b, i) => (
                  <li key={b._id} className={`flex items-center gap-3 px-4 py-3 sm:px-5 ${i === 0 ? 'bg-[linear-gradient(90deg,rgba(232,213,172,.38),rgba(232,213,172,0)_70%)]' : ''}`}>
                    <span className={`serif-num w-6 text-center text-[18px] ${i === 0 ? 'text-[#8E6F38]' : 'text-[var(--mute)]'}`}>{i + 1}</span>
                    {i === 0 ? <span className="rounded-full p-[2px] g-champagne"><Avatar name={b.name} size={34} /></span> : <Avatar name={b.name} size={38} />}
                    <div className="min-w-0 flex-1 leading-tight">
                      <div className="truncate text-[15px] font-semibold text-[var(--ink)]">{b.name}{i === 0 && <span className="ml-2 text-[12px] font-semibold text-[#8E6F38]">Top chair</span>}</div>
                      <div className="text-[13px] text-[var(--mute)]">{b.clientRetentionRate}% come back</div>
                    </div>
                    <div className="text-right leading-tight"><div className="serif-num text-[20px] text-[var(--ink)]">{b.totalVisits}</div><div className="text-[12px] text-[var(--mute)]">sittings</div></div>
                  </li>
                ))}
              </ol>
            </Panel>
          </Rise>
        </div>
      </div>
    </div>
  );
}
