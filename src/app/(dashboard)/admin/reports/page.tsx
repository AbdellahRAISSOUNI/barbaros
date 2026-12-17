'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Download } from 'lucide-react';
import { PageHeader, Rise, Panel, StatStrip, Btn, Loading, mad, ease } from '@/components/dash/ui';

type Pt = { date: string; visits: number; revenue: number };
const RANGES = [['7', '7 days'], ['30', '30 days'], ['90', '90 days']] as const;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** A smooth revenue line with a soft green wash under it. */
function RevenueChart({ data }: { data: Pt[] }) {
  const w = 760, h = 240, pad = 6;
  const max = Math.max(...data.map((d) => d.revenue)) * 1.12 || 1;
  const pts = data.map((d, i) => [pad + (i / Math.max(1, data.length - 1)) * (w - pad * 2), h - (d.revenue / max) * h] as const);
  const path = pts.reduce((a, [x, y], i) => {
    if (!i) return `M${x},${y}`;
    const [px, py] = pts[i - 1]; const cx = (px + x) / 2;
    return `${a} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, '');
  const last = pts[pts.length - 1];
  const ticks = [0.25, 0.5, 0.75].map((f) => Math.round((max * f) / 500) * 500);
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[200px] w-full sm:h-[260px]" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="rv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1B3B36" stopOpacity=".22" /><stop offset="1" stopColor="#1B3B36" stopOpacity="0" /></linearGradient>
        </defs>
        {ticks.map((t) => <line key={t} x1="0" x2={w} y1={h - (t / max) * h} y2={h - (t / max) * h} stroke="rgba(60,60,67,.12)" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
        <motion.path d={`${path} L${last[0]},${h} L${pts[0][0]},${h} Z`} fill="url(#rv)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} />
        <motion.path d={path} fill="none" stroke="#1B3B36" strokeWidth="2.25" vectorEffect="non-scaling-stroke" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease }} />
      </svg>
      <span className="absolute h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-white bg-[var(--clay)] shadow-[0_2px_6px_rgba(0,0,0,.25)]" style={{ left: `${(last[0] / w) * 100}%`, top: `${(last[1] / h) * 100}%` }} />
      <div className="mt-2 flex justify-between text-[12px] text-[var(--mute)]">
        {[0, Math.floor(data.length / 2), data.length - 1].map((i) => <span key={i}>{new Date(data[i].date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>)}
      </div>
    </div>
  );
}

export default function ReportsPage() {
  const [range, setRange] = useState<'7' | '30' | '90'>('30');
  const [o, setO] = useState<any>(null);
  const [t, setT] = useState<any>(null);
  const [r, setR] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const params = useMemo(() => {
    const end = new Date(); const start = new Date(Date.now() - +range * 864e5);
    return new URLSearchParams({ startDate: iso(start), endDate: iso(end), period: 'daily' });
  }, [range]);

  useEffect(() => {
    setLoading(true);
    Promise.all(['overview', 'performance-trends', 'reservation-analytics'].map((k) => fetch(`/api/admin/analytics/${k}?${params}`).then((x) => x.json())))
      .then(([a, b, c]) => { setO(a.metrics || a.data || {}); setT(b.data || {}); setR(c.data || {}); })
      .catch(() => toast.error('Could not load the numbers'))
      .finally(() => setLoading(false));
  }, [params]);

  const exportCsv = async () => {
    setExporting(true);
    try {
      const q = new URLSearchParams(params); q.set('reportType', 'overview'); q.set('format', 'csv');
      const res = await fetch(`/api/admin/reports/export?${q}`);
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = Object.assign(document.createElement('a'), { href: url, download: `barbaros-${params.get('startDate')}-to-${params.get('endDate')}.csv` });
      a.click(); URL.revokeObjectURL(url);
    } catch { toast.error('Could not export the report'); } finally { setExporting(false); }
  };

  if (loading || !o) return <Loading label="Adding up the till" />;

  const series: Pt[] = (t?.timeSeries || []).slice(-+range);
  const services: { name: string; bookings: number; revenue: number }[] = t?.servicePerformance || [];
  const team: { name: string; revenue: number; visits: number }[] = [...(t?.barberPerformance || [])].sort((a, b) => b.revenue - a.revenue);
  const week: { day: string; reservations: number }[] = r?.weeklyPatterns || [];
  const svcMax = Math.max(1, ...services.map((s) => s.bookings));
  const weekMax = Math.max(1, ...week.map((d) => d.reservations));
  const teamMax = Math.max(1, ...team.map((b) => b.revenue));
  const sum = series.reduce((a, d) => a + d.revenue, 0);
  const pct = (n?: number) => (n == null ? '' : `${n > 0 ? '+' : ''}${n.toFixed(1)}% on the last period`);

  return (
    <div>
      <PageHeader
        eyebrow="Reports"
        title={<>How the shop is <em className="text-[var(--clay)]">doing</em>.</>}
        lede="Takings, sittings and who's coming back, for the period you pick."
        actions={
          <>
            <div className="inline-flex rounded-[10px] bg-[rgba(118,118,128,.12)] p-[2px]" role="tablist">
              {RANGES.map(([k, label]) => (
                <button key={k} role="tab" aria-selected={range === k} onClick={() => setRange(k)}
                  className={`h-8 rounded-[8px] px-3.5 text-[13.5px] font-semibold transition ${range === k ? 'bg-white text-[var(--ink)] shadow-[0_3px_8px_rgba(0,0,0,.12),0_0_0_.5px_rgba(0,0,0,.04)]' : 'text-[var(--ink-2)]'}`}>{label}</button>
              ))}
            </div>
            <Btn variant="light" icon={Download} onClick={exportCsv}>{exporting ? 'Exporting' : 'Export'}</Btn>
          </>
        }
      />

      <Rise i={1}><StatStrip items={[
        { label: 'Takings', value: `${(o.totalRevenue / 1000).toFixed(1)}k`, note: pct(o.revenueGrowthPercentage), tone: 'up' },
        { label: 'Sittings', value: o.totalVisits, note: pct(o.visitGrowthPercentage), tone: 'up' },
        { label: 'New members', value: o.newClientsThisMonth, note: `${o.activeClients} came in this period` },
        { label: 'Come back', value: `${o.clientRetentionRate}%`, note: `average ticket ${mad(o.averageVisitValue)}` },
      ]} /></Rise>

      <div className="mt-7 grid gap-6 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <Rise i={2}>
            <section className="group-surface p-5 sm:p-7">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-[.06em] text-[var(--mute)]">Takings, last {range} days</div>
                  <div className="mt-1 flex items-baseline gap-2"><span className="serif-num text-[36px] leading-none text-[var(--ink)] sm:text-[44px]">{Math.round(sum).toLocaleString('en-US')}</span><span className="text-[15px] font-medium text-[var(--mute)]">MAD</span></div>
                </div>
                <span className="rounded-full bg-[rgba(46,139,87,.12)] px-2.5 py-1 text-[13px] font-semibold text-[#1F7A47]">{pct(o.revenueGrowthPercentage)}</span>
              </div>
              <div className="mt-6">{series.length > 1 && <RevenueChart data={series} />}</div>
            </section>
          </Rise>

          <Rise i={3}>
            <Panel title="What's asked for" kicker="Bookings by service" pad={false}>
              <ul className="inset-rows" style={{ ['--inset' as any]: '20px' }}>
                {services.map((s, i) => (
                  <li key={s.name} className="px-5 py-3.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[15px] font-medium text-[var(--ink)]">{s.name}</span>
                      <span className="shrink-0 text-[14px] tabular-nums text-[var(--mute)]"><span className="font-semibold text-[var(--ink)]">{s.bookings}</span> · {mad(s.revenue)}</span>
                    </div>
                    <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-[rgba(118,118,128,.12)]">
                      <motion.div className={`h-full rounded-full ${i ? 'bg-[rgba(27,59,54,.55)]' : 'bg-[var(--forest)]'}`} initial={{ width: 0 }} animate={{ width: `${(s.bookings / svcMax) * 100}%` }} transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.07 }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          </Rise>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <Rise i={3}>
            <Panel title="Busiest days" kicker="Booking requests by weekday">
              <div className="flex h-[150px] items-end justify-between gap-2.5">
                {week.map((d, i) => {
                  const peak = d.reservations === weekMax;
                  return (
                    <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className={`text-[12px] font-semibold tabular-nums ${peak ? 'text-[var(--clay)]' : 'text-[var(--mute)]'}`}>{d.reservations}</span>
                      <motion.div className={`w-full max-w-[30px] rounded-[7px] ${peak ? 'g-wine' : 'bg-[rgba(201,166,106,.45)]'}`} initial={{ height: 0 }} animate={{ height: `${(d.reservations / weekMax) * 100}px` }} transition={{ duration: 0.8, ease, delay: 0.3 + i * 0.05 }} />
                      <span className="text-[12.5px] font-medium text-[var(--ink-2)]">{d.day}</span>
                    </div>
                  );
                })}
              </div>
            </Panel>
          </Rise>
          <Rise i={4}>
            <Panel title="By barber" kicker="Takings this period" pad={false}>
              <ul className="inset-rows" style={{ ['--inset' as any]: '20px' }}>
                {team.map((b) => (
                  <li key={b.name} className="flex items-center gap-3 px-5 py-3">
                    <span className="w-[118px] shrink-0 truncate text-[14.5px] font-medium text-[var(--ink)]">{b.name}</span>
                    <span className="h-[6px] flex-1 overflow-hidden rounded-full bg-[rgba(118,118,128,.12)]"><span className="block h-full rounded-full bg-[var(--forest)]" style={{ width: `${(b.revenue / teamMax) * 100}%` }} /></span>
                    <span className="w-[74px] shrink-0 text-right text-[13.5px] tabular-nums text-[var(--ink-2)]">{(b.revenue / 1000).toFixed(1)}k</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </Rise>
          <Rise i={5}>
            <section className="g-forest sheen rounded-[22px] p-5 text-white sm:p-6">
              <div className="text-[12px] font-semibold uppercase tracking-[.08em] text-[#E8D5AC]">Booking requests</div>
              <dl className="mt-4 grid grid-cols-2 gap-4">
                <div><dt className="text-[13px] text-white/60">Became sittings</dt><dd className="serif-num mt-1 text-[32px] leading-none">{r?.overview?.conversionRate ?? 0}%</dd></div>
                <div><dt className="text-[13px] text-white/60">You reply in</dt><dd className="serif-num mt-1 text-[32px] leading-none">{r?.responseTime?.average ?? 0}<span className="ml-1 font-sans text-[15px] text-white/60">min</span></dd></div>
              </dl>
            </section>
          </Rise>
        </aside>
      </div>
    </div>
  );
}
