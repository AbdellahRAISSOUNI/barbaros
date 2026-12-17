'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, MessageCircle, Phone, Check, ArrowUpRight, ArrowDownRight, Quote, UserRound, Clock3 } from 'lucide-react';
import { Seal, Pole } from '@/components/dash/brand';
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
    <div className="card flex flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] font-extrabold uppercase tracking-[0.07em] text-[var(--mute)]">{label}</span>
        {delta != null && (
          <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[12px] font-black ${up ? 'bg-[var(--leaf-tint)] text-[var(--leaf-dark)]' : 'bg-[var(--clay-tint)] text-[var(--clay-dark)]'}`}>
            {up ? <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={3} /> : <ArrowDownRight className="h-3.5 w-3.5" strokeWidth={3} />}{Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="serif-num mt-2 text-[32px] leading-none text-[var(--ink)] sm:text-[36px]">{value}{unit && <span className="ml-1 text-[13px] font-medium text-[var(--mute)]">{unit}</span>}</div>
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
      <div className="relative h-[230px]">
        {[1, 0.5, 0].map((g) => (
          <div key={g} className="absolute inset-x-0 border-t-2 border-dashed border-[var(--rule-2)]" style={{ bottom: `${g * 100}%` }}>
            <span className="num absolute -top-[9px] left-0 bg-white pr-2 text-[11px] font-bold text-[var(--faint)]">{label(top * g)}</span>
          </div>
        ))}
        <div className="absolute inset-y-0 left-10 right-0 flex items-end gap-[5px]">
          {data.map((d, i) => {
            const today = i === data.length - 1;
            const weekend = [5, 6].includes((new Date(d.date).getDay() + 6) % 7);
            return (
              <div key={d.date} className="group relative flex h-full flex-1 items-end">
                {i === best && (
                  <div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-[10px] bg-[var(--forest)] px-2.5 py-1.5 text-[11.5px] font-black text-white shadow-[0_3px_0_var(--forest-dark)]" style={{ bottom: `${(d[metric] / top) * 100}%`, top: 'auto' }}>
                    Best day · {metric === 'revenue' ? mad(d.revenue) : `${d.visits} visits`}
                  </div>
                )}
                <motion.div
                  key={metric}
                  className="w-full rounded-t-[6px] rounded-b-[2px]"
                  style={{ background: today ? 'var(--clay)' : weekend ? 'var(--leaf)' : '#B9D6C6', boxShadow: today ? 'inset 0 -3px 0 var(--clay-dark)' : weekend ? 'inset 0 -3px 0 var(--leaf-dark)' : 'none' }}
                  initial={{ height: 0 }} animate={{ height: `${(d[metric] / top) * 100}%` }} transition={{ duration: 0.6, ease, delay: 0.05 + i * 0.01 }}
                  title={`${fmtDay(d.date)}: ${metric === 'revenue' ? mad(d.revenue) : d.visits + ' visits'}`}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div className="num ml-10 mt-2.5 flex justify-between text-[12px] font-bold text-[var(--mute)]">
        <span>{fmtDay(data[0].date)}</span><span>{fmtDay(data[Math.floor(data.length / 2)].date)}</span><span className="font-black text-[var(--clay-dark)]">Today</span>
      </div>
    </div>
  );
}

function Ring({ p, size = 132 }: { p: number; size?: number }) {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" className="shrink-0 -rotate-90">
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.14)" strokeWidth="13" />
      <motion.circle cx="60" cy="60" r={r} fill="none" stroke="var(--sun)" strokeWidth="13" strokeLinecap="round" strokeDasharray={c}
        initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - Math.min(p, 1)) }} transition={{ duration: 1.2, ease, delay: 0.25 }} />
    </svg>
  );
}

/* ---------- today's floor: bookings laid out by time ---------- */

function DayLanes({ items }: { items: any[] }) {
  const open = 9 * 60, close = 20 * 60, span = close - open, len = 45;
  const now = new Date(); const nowMin = now.getHours() * 60 + now.getMinutes();
  const lanes: number[] = [];
  const placed = items.map((b) => {
    const s = toMin(b.preferredTime);
    let lane = lanes.findIndex((end) => end <= s);
    if (lane === -1) { lane = lanes.length; lanes.push(0); }
    lanes[lane] = s + len + 5;
    return { b, s, lane };
  });
  const rows = Math.max(lanes.length, 2);
  const x = (m: number) => `${((m - open) / span) * 100}%`;
  return (
    <div className="overflow-x-auto pb-1">
      <div className="relative min-w-[720px]">
        <div className="relative ml-0 h-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className={`num absolute text-[11.5px] font-medium text-[var(--faint)] ${Math.abs(open + i * 60 - nowMin) < 25 ? 'opacity-0' : ''} ${i === 0 ? '' : i === 11 ? '-translate-x-full' : '-translate-x-1/2'}`} style={{ left: x(open + i * 60) }}>{9 + i}:00</span>
          ))}
        </div>
        <div className="relative rounded-[12px] bg-[var(--paper)]/70 ring-1 ring-[var(--rule-2)]" style={{ height: rows * 68 + 16 }}>
          {Array.from({ length: 12 }).map((_, i) => <span key={i} className="absolute inset-y-0 w-px bg-[var(--rule)]" style={{ left: x(open + i * 60) }} />)}
          <span className="absolute inset-y-0 rounded-l-[16px] bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgba(0,0,0,.035)_6px_12px)]" style={{ left: 0, width: x(Math.min(Math.max(nowMin, open), close)) }} />
          {placed.map(({ b, s, lane }, i) => {
            const t = tone[b.status] || tone.confirmed;
            return (
              <motion.div key={b._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.05, ease }}
                className="absolute overflow-hidden rounded-[8px] bg-white py-1.5 pl-3 pr-2"
                style={{ left: `calc(${x(s)} + 2px)`, width: `calc(${(len / span) * 100}% - 4px)`, top: 8 + lane * 68, height: 56, boxShadow: '0 0 0 1px rgba(23,32,28,.06), 0 1px 3px rgba(23,32,28,.08)', opacity: b.status === 'completed' ? 0.6 : 1 }}>
                <span className="absolute inset-y-1.5 left-1 w-[3px] rounded-full" style={{ background: t.fg }} />
                <div className="num flex items-center gap-1 text-[11.5px] font-black" style={{ color: t.fg }}>{b.preferredTime}{b.status === 'pending' && <span className="ml-auto h-2 w-2 rounded-full bg-[var(--clay)]" />}{b.status === 'completed' && <Check className="ml-auto h-3.5 w-3.5" strokeWidth={3.4} />}</div>
                <div className={`truncate text-[13px] font-black ${b.status === 'completed' ? 'text-[var(--mute)] line-through decoration-2' : 'text-[var(--ink)]'}`}>{b.displayName.split(' ')[0]}</div>
              </motion.div>
            );
          })}
          {nowMin > open && nowMin < close && (
            <div className="absolute inset-y-0 z-10 w-[2px] bg-[var(--clay)]" style={{ left: x(nowMin) }}>
              <span className="num absolute -top-1 left-1/2 -translate-x-1/2 -translate-y-full rounded-full bg-[var(--clay)] px-2 py-0.5 text-[11px] font-black text-white">{now.toTimeString().slice(0, 5)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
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
  const ov = res?.overview || {};
  const todayIso = new Date().toISOString().slice(0, 10);
  const today = bookings.filter((b) => b.preferredDate === todayIso && b.status !== 'cancelled').sort((a, b) => toMin(a.preferredTime) - toMin(b.preferredTime));
  const requests = bookings.filter((b) => b.status === 'pending' && b.preferredDate >= todayIso).sort((a, b) => (a.preferredDate + a.preferredTime).localeCompare(b.preferredDate + b.preferredTime));
  const todayRev = series.length ? series[series.length - 1].revenue : 0;
  const avgDay = series.length ? Math.round(sumRev / series.length) : 0;
  const ringPct = Math.round((todayRev / Math.max(avgDay, 1)) * 100);
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const nextUp = today.find((b) => toMin(b.preferredTime) >= nowMin && b.status !== 'completed');
  const doneToday = today.filter((b) => b.status === 'completed').length;
  const podium = [board[1], board[0], board[2]].filter(Boolean);
  const svcTotal = services.reduce((a, s) => a + s.bookings, 0) || 1;
  const svcColors = ['var(--forest)', 'var(--leaf)', 'var(--clay)', 'var(--sun)', '#9FB3AC'];
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  if (!loaded) {
    const b = 'animate-pulse rounded-[20px] bg-[var(--rule-2)]';
    return <div><div className={`${b} h-10 w-80`} /><div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className={`${b} h-[150px]`} />)}</div><div className={`${b} mt-6 h-[300px]`} /></div>;
  }

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={<>Salam. <em className="text-[var(--clay)]">{['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][today.length] || today.length} chairs</em> booked today.</>}
        lede={<>{doneToday} done so far, and {requests.length} {requests.length === 1 ? 'request is' : 'requests are'} waiting for your reply.</>}
        actions={
          <>
            <Btn href="/admin/reservations" variant="light" icon={MessageCircle}>Requests <span className="ml-0.5 rounded-full bg-[var(--clay)] px-2 py-0.5 text-[12px] font-black text-white">{requests.length}</span></Btn>
            <Btn href="/admin/scanner" variant="leaf" icon={ScanLine}>Check in</Btn>
          </>
        }
      />

      {/* KPIs with their last 30 days */}
      <Rise i={1}>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <Kpi label="Revenue" value={`${(Math.round((metrics?.totalRevenue || sumRev) / 100) / 10).toFixed(1)}k`} unit="MAD" delta={metrics?.revenueGrowthPercentage ?? null} values={series.map((d) => d.revenue)} color="var(--leaf)" fill="rgba(60,140,104,.12)" />
          <Kpi label="Visits" value={metrics?.totalVisits ?? sumVis} delta={metrics?.visitGrowthPercentage ?? null} values={series.map((d) => d.visits)} color="var(--forest)" fill="rgba(31,74,62,.1)" />
          <Kpi label="Came back" value={metrics ? metrics.clientRetentionRate : '—'} unit="%" meter={metrics?.clientRetentionRate ?? 0} color="var(--forest)" fill="rgba(212,106,63,.12)" />
          <Kpi label="Average ticket" value={metrics?.averageVisitValue ?? Math.round(sumRev / Math.max(sumVis, 1))} unit="MAD" values={series.map((d) => Math.round(d.revenue / Math.max(d.visits, 1)))} color="var(--sun-dark)" fill="rgba(242,179,61,.16)" />
        </div>
      </Rise>

      <div className="mt-5 grid gap-5 lg:mt-6 lg:grid-cols-12 lg:gap-6">
        {/* The day, laid out by time */}
        <Rise i={3} className="lg:col-span-12">
          <Panel title="The chairs today" kicker="Every sitting by the hour, doors open 9:00 to 20:00" action={{ label: 'Calendar', href: '/admin/reservations' }} className="h-full">
            {today.length ? (
              <>
                <DayLanes items={today} />
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-bold text-[var(--mute)]">
                  {(['confirmed', 'pending', 'contacted', 'completed'] as const).map((k) => (
                    <span key={k} className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-full" style={{ background: tone[k].fg }} />{tone[k].word} · {today.filter((b) => b.status === k).length}</span>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center py-10 text-center"><Clock3 className="h-10 w-10 text-[var(--faint)]" /><p className="mt-3 text-[15px] font-bold text-[var(--mute)]">Nothing booked today yet.</p></div>
            )}
          </Panel>
        </Rise>

        {/* Today, over a photo of the shop's tools */}
        <Rise i={2} className="lg:col-span-4">
          <div className="relative flex h-full min-h-[360px] flex-col overflow-hidden rounded-[18px] bg-[var(--forest)] text-white shadow-[0_24px_48px_-28px_rgba(16,37,31,.7)]">
            <Pole h={5} className="relative z-10" />
            <Image src="/images/barber-tools.jpg" alt="" fill sizes="(min-width:1024px) 400px, 100vw" className="object-cover opacity-30 mix-blend-luminosity" />
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--forest)]/70 via-[var(--forest)]/85 to-[var(--forest)]" />
            <Seal size={240} ink="#D9C39A" className="pointer-events-none absolute -bottom-20 -right-20 opacity-[0.09]" />
            <div className="relative flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--sun)]">The shop today</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[12px] font-black"><span className="h-2 w-2 rounded-full bg-[#7BE0A8] shadow-[0_0_0_3px_rgba(123,224,168,.25)]" />Open</span>
              </div>
              <div className="mt-4 flex items-center gap-5">
                <div className="relative">
                  <Ring p={ringPct / 100} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="num text-[28px] font-black leading-none">{ringPct}%</span>
                    <span className="mt-0.5 text-[11px] font-bold text-white/60">of a usual day</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="num text-[30px] font-black leading-none">{mad(todayRev)}</div>
                  <div className="mt-1.5 text-[13px] font-semibold leading-snug text-white/65">A usual day brings {mad(avgDay)}</div>
                </div>
              </div>
              {nextUp && (
                <div className="mt-6 flex items-center gap-3 rounded-[16px] bg-white/[0.08] p-3 ring-1 ring-white/10">
                  <Avatar name={nextUp.displayName} size={38} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-black uppercase tracking-[0.08em] text-white/55">Next in the chair</div>
                    <div className="truncate text-[15px] font-black">{nextUp.displayName}</div>
                  </div>
                  <span className="num rounded-[10px] bg-[var(--paper)] px-2.5 py-1.5 text-[15px] font-black text-[var(--forest)]">{nextUp.preferredTime}</span>
                </div>
              )}
              <div className="mt-auto grid grid-cols-3 gap-2 pt-4">
                {[
                  { n: today.length, k: 'booked' },
                  { n: doneToday, k: 'done' },
                  { n: requests.length, k: 'to answer', hot: true },
                ].map((t) => (
                  <div key={t.k} className={`rounded-[14px] p-3 ${t.hot ? 'bg-[var(--sun)] text-[#4A3307] shadow-[0_4px_0_var(--sun-dark)]' : 'bg-white/10'}`}>
                    <div className="num text-[24px] font-black leading-none">{t.n}</div>
                    <div className={`mt-1 text-[12px] font-extrabold ${t.hot ? '' : 'text-white/65'}`}>{t.k}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Rise>

        {/* Revenue / visits with a switch */}
        <Rise i={5} className="lg:col-span-8">
          <div className="card h-full p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-[19px] text-[var(--ink)]">Last 30 days</h3>
                <div className="num mt-1 text-[30px] font-black leading-none text-[var(--ink)]">{metric === 'revenue' ? mad(sumRev) : `${sumVis} visits`}</div>
              </div>
              <div className="relative grid grid-cols-2 rounded-[14px] bg-[var(--rule-2)] p-1">
                {(['revenue', 'visits'] as const).map((m) => (
                  <button key={m} onClick={() => setMetric(m)} className={`relative z-10 h-9 rounded-[11px] px-4 text-[13.5px] font-black capitalize transition-colors ${metric === m ? 'text-[var(--forest)]' : 'text-[var(--mute)]'}`}>
                    {metric === m && <motion.span layoutId="seg" className="absolute inset-0 -z-10 rounded-[11px] bg-white shadow-[0_2px_0_var(--rule)]" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
                    {m}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6"><Bars data={series} metric={metric} /></div>
            <div className="mt-4 flex gap-5 text-[12.5px] font-bold text-[var(--mute)]">
              <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-[4px] bg-[#B9D6C6]" />Weekday</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-[4px] bg-[var(--leaf)]" />Weekend</span>
              <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-[4px] bg-[var(--clay)]" />Today</span>
            </div>
          </div>
        </Rise>

        {/* Requests inbox */}
        <Rise i={4} className="lg:col-span-6">
          <Panel title="At the door" kicker="Requests waiting for your word" className="h-full">
            <ul className="space-y-3">
              <AnimatePresence initial={false}>
                {requests.slice(0, 3).map((b) => {
                  const h = handled[b._id];
                  return (
                    <motion.li key={b._id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}
                      className={`rounded-[18px] border-2 p-3.5 transition-colors ${h === 'ok' ? 'border-[var(--leaf)] bg-[var(--leaf-tint)]' : 'border-[var(--rule)] bg-white'}`}>
                      <div className="flex items-center gap-3">
                        <Avatar name={b.displayName} size={40} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-[15px] font-black text-[var(--ink)]">{b.displayName}</span>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-black uppercase tracking-wide ${b.source === 'guest' ? 'bg-[var(--rule-2)] text-[var(--mute)]' : 'bg-[var(--leaf-tint)] text-[var(--leaf-dark)]'}`}>{b.source === 'guest' ? 'Guest' : 'Member'}</span>
                          </div>
                          <div className="num mt-0.5 text-[13px] font-bold text-[var(--mute)]">{b.preferredDate === todayIso ? 'Today' : new Date(b.preferredDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} at {b.preferredTime}</div>
                        </div>
                      </div>
                      {b.notes && <div className="mt-2.5 flex gap-2 rounded-[12px] bg-[var(--paper)] px-3 py-2 text-[13.5px] font-semibold leading-snug text-[var(--ink-2)]"><Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--clay)]" strokeWidth={3} />{b.notes}</div>}
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {h === 'ok' ? (
                          <div className="col-span-2 flex h-9 items-center justify-center gap-1.5 text-[13.5px] font-black text-[var(--leaf-dark)]"><Check className="h-4 w-4" strokeWidth={3.2} />Confirmed, they'll get a message</div>
                        ) : (
                          <>
                            <Btn variant="light" size="sm" icon={Phone} onClick={() => setHandled((s) => ({ ...s, [b._id]: 'call' }))}>Call</Btn>
                            <Btn variant="leaf" size="sm" icon={Check} onClick={() => setHandled((s) => ({ ...s, [b._id]: 'ok' }))}>Confirm</Btn>
                          </>
                        )}
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
              {!requests.length && (
                <li className="flex items-center gap-3 rounded-[18px] bg-[var(--leaf-tint)] p-4 text-[14.5px] font-black text-[var(--leaf-dark)]"><Check className="h-5 w-5" strokeWidth={3} />All caught up. No one is waiting.</li>
              )}
            </ul>
          </Panel>
        </Rise>

        {/* Team podium */}
        <Rise i={6} className="lg:col-span-6">
          <Panel title="The bench this month" action={{ label: 'Ranking', href: '/admin/leaderboard' }} className="h-full">
            <div className="relative flex items-end justify-center gap-3 rounded-[18px] bg-[linear-gradient(180deg,var(--paper),#fff)] px-3 pt-4">
              {podium.map((b) => {
                const place = (board.indexOf(b) + 1) as 1 | 2 | 3;
                const h = { 1: 104, 2: 76, 3: 58 }[place];
                const bg = { 1: ['var(--sun)', 'var(--sun-dark)', '#4A3307'], 2: ['var(--leaf-tint)', '#BFD8CB', 'var(--leaf-dark)'], 3: ['var(--clay-tint)', '#EBC3AE', 'var(--clay-dark)'] }[place];
                return (
                  <div key={b._id} className="flex w-full max-w-[124px] flex-col items-center">
                    {place === 1 && <svg width="34" height="20" viewBox="0 0 34 20" className="mb-1"><path d="M3 18L1 4l9 7 7-10 7 10 9-7-2 14z" fill="var(--sun)" stroke="var(--sun-dark)" strokeWidth="2" strokeLinejoin="round" /></svg>}
                    <div className="relative">
                      <span className="block rounded-full p-[3px]" style={{ background: bg[1] }}><Avatar name={b.name} size={place === 1 ? 58 : 46} /></span>
                      <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2"><MedalArt place={place} size={28} /></span>
                    </div>
                    <div className="mt-4 w-full truncate text-center text-[14.5px] font-black text-[var(--ink)]">{b.name.split(' ')[0]}</div>
                    <div className="text-[12px] font-bold text-[var(--mute)]">{b.clientRetentionRate}% come back</div>
                    <motion.div className="mt-2 flex w-full flex-col items-center overflow-hidden rounded-t-[16px] pt-3" style={{ background: bg[0], boxShadow: `inset 0 -5px 0 ${bg[1]}`, color: bg[2] }}
                      initial={{ height: 0 }} animate={{ height: h }} transition={{ duration: 0.7, ease, delay: 0.3 + place * 0.08 }}>
                      <span className="num text-[24px] font-black leading-none">{b.totalVisits}</span>
                      <span className="text-[11px] font-black uppercase tracking-wide">visits</span>
                    </motion.div>
                  </div>
                );
              })}
            </div>
            <ol className="mt-3 divide-y-2 divide-[var(--rule-2)]">
              {board.slice(3, 6).map((b, i) => (
                <li key={b._id} className="flex items-center gap-3 py-2.5">
                  <span className="num w-5 text-center text-[14px] font-black text-[var(--faint)]">{i + 4}</span>
                  <Avatar name={b.name} size={32} />
                  <span className="min-w-0 flex-1 truncate text-[14.5px] font-extrabold text-[var(--ink)]">{b.name}</span>
                  <span className="hidden text-[12.5px] font-bold text-[var(--mute)] sm:inline">{b.clientRetentionRate}% back</span>
                  <span className="num w-10 text-right text-[14.5px] font-black text-[var(--ink)]">{b.totalVisits}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </Rise>

        {/* Service mix */}
        <Rise i={7} className="lg:col-span-12">
          <Panel title="What's asked for" kicker="Share of sittings this month" action={{ label: 'Edit services', href: '/admin/services' }} className="h-full">
            <div className="flex h-5 overflow-hidden rounded-full">
              {services.slice(0, 5).map((s, i) => (
                <motion.div key={s.name} className="h-full first:rounded-l-full last:rounded-r-full" style={{ background: svcColors[i], marginRight: 3 }}
                  initial={{ width: 0 }} animate={{ width: `${(s.bookings / svcTotal) * 100}%` }} transition={{ duration: 0.8, ease, delay: 0.3 + i * 0.06 }} />
              ))}
            </div>
            <ul className="mt-5 grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-5 lg:gap-x-4">
              {services.slice(0, 5).map((s, i) => (
                <li key={s.name} className="flex items-center gap-3 py-1 lg:flex-col lg:items-start lg:gap-0">
                  <div className="flex items-center gap-3 lg:w-full lg:justify-between">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]" style={{ background: svcColors[i], boxShadow: '0 3px 0 rgba(0,0,0,.18)' }}><ServiceGlyph kind={glyphFor(s.name)} size={18} /></span>
                    <span className="num hidden text-[22px] font-black text-[var(--ink)] lg:block">{Math.round((s.bookings / svcTotal) * 100)}%</span>
                  </div>
                  <div className="min-w-0 flex-1 lg:mt-3">
                    <div className="truncate text-[15px] font-black text-[var(--ink)]">{s.name}</div>
                    <div className="num text-[12.5px] font-bold text-[var(--mute)]">{s.bookings} bookings · {mad(s.revenue)}</div>
                  </div>
                  <span className="num text-[16px] font-black text-[var(--ink)] lg:hidden">{Math.round((s.bookings / svcTotal) * 100)}%</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Rise>
      </div>
    </div>
  );
}
