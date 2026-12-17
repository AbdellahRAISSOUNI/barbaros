'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { ChevronRight, ScanLine, UserPlus } from 'lucide-react';
import { PageHeader, Rise, Panel, StatStrip, Btn, Loading } from '@/components/dash/ui';
import { Seal } from '@/components/dash/brand';
import BarberForm from '@/components/admin/barbers/BarberForm';

interface Barber { _id: string; name: string; email: string; username?: string; phoneNumber?: string; active: boolean; joinDate: string; scannerEnabled?: boolean; profilePicture?: string }
interface Row { _id: string; totalVisits: number; uniqueClients: number; clientRetentionRate: number; monthsWorked: number; rank: number }

const tints = ['linear-gradient(140deg,#2E5A4D,#122925)', 'linear-gradient(140deg,#A23A46,#5E1822)', 'linear-gradient(140deg,#D9BC86,#9E7C45)', 'linear-gradient(140deg,#4A3328,#21140E)', 'linear-gradient(140deg,#5B7F75,#2B4741)'];
const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');
const since = (d: string) => new Date(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${on ? 'bg-[#2F6E5D]' : 'bg-[rgba(120,120,128,.24)]'}`}>
      <span className={`absolute left-0 top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.15),0_1px_1px_rgba(0,0,0,.16)] transition-transform duration-200 ${on ? 'translate-x-[22px]' : 'translate-x-[2px]'}`} />
    </button>
  );
}

export default function TeamPage() {
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const load = () =>
    Promise.all([fetch('/api/admin/barbers').then((r) => r.json()), fetch('/api/admin/leaderboard').then((r) => r.json()).catch(() => ({}))])
      .then(([b, l]) => { setBarbers(b.barbers || []); setRows(l.leaderboard || []); })
      .catch(() => toast.error('Could not load the team'))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const stat = useMemo(() => Object.fromEntries(rows.map((r) => [r._id, r])), [rows]);

  const toggle = async (b: Barber, on: boolean) => {
    setBarbers((xs) => xs.map((x) => (x._id === b._id ? { ...x, scannerEnabled: on } : x)));
    try {
      const r = await fetch(`/api/admin/barbers/${b._id}/scanner-toggle`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scannerEnabled: on }) });
      if (!(await r.json()).success) throw new Error();
    } catch {
      setBarbers((xs) => xs.map((x) => (x._id === b._id ? { ...x, scannerEnabled: !on } : x)));
      toast.error(`Could not change ${b.name.split(' ')[0]}'s scanner`);
    }
  };

  if (loading) return <Loading label="Calling the team in" />;

  const active = barbers.filter((b) => b.active);
  const scanning = active.filter((b) => b.scannerEnabled !== false).length;
  const visits = rows.reduce((a, r) => a + r.totalVisits, 0);
  const back = rows.length ? Math.round(rows.reduce((a, r) => a + r.clientRetentionRate, 0) / rows.length) : 0;
  const top = rows.find((r) => r.rank === 1);
  const topB = top && barbers.find((b) => b._id === top._id);

  return (
    <div>
      <PageHeader
        eyebrow="Team"
        title={<>The <em className="text-[var(--clay)]">team</em>.</>}
        lede="Who's cutting at Barbaros, how long they've been with you, and who can scan a member's carnet."
        actions={<Btn icon={UserPlus} onClick={() => setAdding(true)}>Add a barber</Btn>}
      />

      <Rise i={1}><StatStrip items={[
        { label: 'On the bench', value: active.length, note: 'barbers' },
        { label: 'Can scan', value: scanning, note: `of ${active.length} today` },
        { label: 'Sittings', value: visits.toLocaleString('en-US'), note: 'since each joined' },
        { label: 'Come back', value: `${back}%`, note: 'team average', tone: 'up' },
      ]} /></Rise>

      <div className="mt-7 grid gap-6 sm:mt-9 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <Rise i={2} className="min-w-0">
          <Panel title="Barbers" kicker="Sorted by sittings" pad={false}>
            <div className="hidden grid-cols-[minmax(0,1fr)_84px_84px_96px_64px] items-center gap-3 border-b-[0.5px] border-[rgba(60,60,67,.16)] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[.06em] text-[var(--mute)] md:grid">
              <span>Barber</span><span className="text-right">Sittings</span><span className="text-right">Clients</span><span className="text-right">Come back</span><span className="text-right">Scan</span>
            </div>
            <ul className="inset-rows" style={{ ['--inset' as any]: '76px' }}>
              {[...active].sort((a, b) => (stat[b._id]?.totalVisits || 0) - (stat[a._id]?.totalVisits || 0)).map((b, i) => {
                const s = stat[b._id];
                return (
                  <li key={b._id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3.5 md:grid-cols-[minmax(0,1fr)_84px_84px_96px_64px] md:px-5">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[15px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.18)]" style={{ background: tints[i % 5] }}>{initials(b.name)}</span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{b.name}</span>
                          {s?.rank === 1 && <span className="rounded-full bg-[rgba(139,38,53,.1)] px-2 py-0.5 text-[11.5px] font-semibold text-[var(--clay)]">Top chair</span>}
                        </span>
                        <span className="block truncate text-[13.5px] text-[var(--mute)]">
                          Since {since(b.joinDate)}<span className="md:hidden">{s ? ` · ${s.totalVisits} sittings · ${s.clientRetentionRate}% come back` : ''}</span>
                        </span>
                      </span>
                    </div>
                    <span className="hidden text-right text-[15px] font-semibold tabular-nums text-[var(--ink)] md:block">{s?.totalVisits ?? '–'}</span>
                    <span className="hidden text-right text-[15px] tabular-nums text-[var(--ink-2)] md:block">{s?.uniqueClients ?? '–'}</span>
                    <span className="hidden items-center justify-end gap-2 md:flex">
                      <span className="h-[5px] w-10 overflow-hidden rounded-full bg-[rgba(118,118,128,.14)]"><span className="block h-full rounded-full bg-[var(--forest)]" style={{ width: `${s?.clientRetentionRate || 0}%` }} /></span>
                      <span className="w-9 text-right text-[14px] tabular-nums text-[var(--ink-2)]">{s ? `${s.clientRetentionRate}%` : '–'}</span>
                    </span>
                    <span className="flex justify-end"><Switch on={b.scannerEnabled !== false} onChange={(v) => toggle(b, v)} label={`Scanner for ${b.name}`} /></span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </Rise>

        <aside className="flex min-w-0 flex-col gap-6">
          {topB && top && (
            <Rise i={3}>
              <section className="g-forest sheen relative overflow-hidden rounded-[22px] p-6 text-white">
                <Seal size={150} color="rgba(232,213,172,.14)" className="pointer-events-none absolute -right-8 -top-8" />
                <div className="text-[12px] font-semibold uppercase tracking-[.08em] text-[#E8D5AC]">Top chair this month</div>
                <div className="mt-4 flex items-center gap-3.5">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-white/12 text-[18px] font-semibold ring-1 ring-white/20">{initials(topB.name)}</span>
                  <div>
                    <div className="text-[20px] font-semibold tracking-[-0.02em]">{topB.name}</div>
                    <div className="text-[14px] text-white/65">{top.monthsWorked} months at Barbaros</div>
                  </div>
                </div>
                <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
                  {[['Sittings', top.totalVisits], ['Clients', top.uniqueClients], ['Come back', `${top.clientRetentionRate}%`]].map(([k, v]) => (
                    <div key={k as string}><dt className="text-[12px] text-white/55">{k}</dt><dd className="serif-num mt-0.5 text-[24px] leading-none">{v}</dd></div>
                  ))}
                </dl>
              </section>
            </Rise>
          )}
          <Rise i={4}>
            <section className="group-surface p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-[rgba(27,59,54,.1)] text-[var(--forest)]"><ScanLine className="h-[18px] w-[18px]" strokeWidth={1.9} /></span>
                <div>
                  <div className="text-[15.5px] font-semibold text-[var(--ink)]">Carnet scanning</div>
                  <div className="text-[13.5px] text-[var(--mute)]">{scanning} of {active.length} barbers can stamp a carnet</div>
                </div>
              </div>
              <p className="mt-3.5 text-[14px] leading-relaxed text-[var(--ink-2)]">Turn a barber off and they can still see their chair, but can't add a stamp until you turn them back on.</p>
              <Link href="/admin/leaderboard" className="mt-4 flex items-center justify-between border-t-[0.5px] border-[rgba(60,60,67,.16)] pt-3.5 text-[14.5px] font-medium text-[var(--clay)]">
                See the full ranking <ChevronRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </section>
          </Rise>
        </aside>
      </div>

      {adding && <BarberForm onSubmit={() => { setAdding(false); load(); }} onCancel={() => setAdding(false)} />}
    </div>
  );
}
