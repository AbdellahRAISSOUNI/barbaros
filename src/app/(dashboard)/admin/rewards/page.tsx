'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { Pencil, Plus } from 'lucide-react';
import { PageHeader, Rise, Panel, StatStrip, Btn, Loading, ease } from '@/components/dash/ui';
import { Medal, Seal } from '@/components/dash/brand';
import RewardForm from '@/components/admin/rewards/RewardForm';
import { AdminModal } from '@/components/ui/AdminModal';

interface Reward { _id: string; name: string; description: string; visitsRequired: number; rewardType: 'free' | 'discount'; discountPercentage?: number; isActive: boolean; redemptionCount?: number; applicableServices?: { name: string }[] }

const tones = ['green', 'oxblood', 'champagne', 'walnut'] as const;

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${on ? 'bg-[#2F6E5D]' : 'bg-[rgba(120,120,128,.24)]'}`}>
      <span className={`absolute left-0 top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.15),0_1px_1px_rgba(0,0,0,.16)] transition-transform duration-200 ${on ? 'translate-x-[22px]' : 'translate-x-[2px]'}`} />
    </button>
  );
}

export default function RewardsPage() {
  const [list, setList] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Reward | null>(null);
  const [form, setForm] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => fetch('/api/rewards?limit=50').then((r) => r.json()).then((d) => setList(d.rewards || [])).catch(() => toast.error('Could not load the rewards')).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const save = async (data: Partial<Reward>) => {
    setBusy(true);
    try {
      const r = await fetch(editing ? `/api/rewards/${editing._id}` : '/api/rewards', { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!(await r.json()).success) throw new Error();
      toast.success(editing ? 'Reward updated' : 'Reward added');
      setForm(false); setEditing(null); load();
    } catch { toast.error('Could not save the reward'); } finally { setBusy(false); }
  };
  const toggle = async (x: Reward, on: boolean) => {
    setList((l) => l.map((r) => (r._id === x._id ? { ...r, isActive: on } : r)));
    try {
      const r = await fetch(`/api/rewards/${x._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'toggle' }) });
      if (!(await r.json()).success) throw new Error();
    } catch { setList((l) => l.map((r) => (r._id === x._id ? { ...r, isActive: !on } : r))); toast.error('Could not change the reward'); }
  };

  if (loading) return <Loading label="Opening the rewards drawer" />;

  const sorted = [...list].sort((a, b) => a.visitsRequired - b.visitsRequired);
  const max = Math.max(10, ...sorted.map((r) => r.visitsRequired));
  const given = list.reduce((a, r) => a + (r.redemptionCount || 0), 0);
  const fav = [...list].sort((a, b) => (b.redemptionCount || 0) - (a.redemptionCount || 0))[0];
  const what = (r: Reward) => (r.rewardType === 'discount' ? `${r.discountPercentage}% off` : 'On the house');

  return (
    <div>
      <PageHeader
        eyebrow="Loyalty"
        title={<>What members <em className="text-[var(--clay)]">earn</em>.</>}
        lede="Each stamp on a carnet moves a member up this ladder. Set what waits at each step."
        actions={<Btn icon={Plus} onClick={() => { setEditing(null); setForm(true); }}>Add a reward</Btn>}
      />

      <Rise i={1}><StatStrip items={[
        { label: 'Rewards', value: list.filter((r) => r.isActive).length, note: list.every((r) => r.isActive) ? 'all showing to members' : `${list.length} in total` },
        { label: 'Handed over', value: given, note: 'this year', tone: 'up' },
        { label: 'Most claimed', value: fav ? fav.redemptionCount : 0, note: fav?.name || '' },
        { label: 'First reward', value: sorted[0]?.visitsRequired ?? 0, note: 'sittings in' },
      ]} /></Rise>

      <Rise i={2} className="mt-7 sm:mt-9">
        <section className="g-forest sheen relative overflow-hidden rounded-[24px] px-5 pb-7 pt-6 text-white sm:px-8 sm:pb-9 sm:pt-7">
          <Seal size={220} color="rgba(232,213,172,.09)" className="pointer-events-none absolute -right-12 -top-16" />
          <div className="relative flex items-end justify-between gap-4">
            <div>
              <div className="text-[12px] font-semibold uppercase tracking-[.08em] text-[#E8D5AC]">The ladder</div>
              <div className="mt-1 text-[22px] font-semibold tracking-[-0.02em] sm:text-[26px]">From first sitting to the full ritual</div>
            </div>
          </div>
          <div className="relative mt-20 sm:mt-20">
            <div className="h-[3px] rounded-full bg-white/15" />
            <motion.div className="absolute left-0 top-0 h-[3px] rounded-full bg-[linear-gradient(90deg,#E8D5AC,#C9A66A)]" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.4, ease, delay: 0.2 }} />
            {sorted.map((r, i) => {
              const x = (r.visitsRequired / max) * 100;
              return (
                <motion.div key={r._id} className="absolute top-[1.5px] -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%` }} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease, delay: 0.4 + i * 0.12 }}>
                  <div className={`grid h-9 w-9 place-items-center rounded-full text-[14px] font-semibold shadow-[0_6px_16px_rgba(0,0,0,.25)] ${r.isActive ? 'bg-[#F5ECD9] text-[#1B3B36]' : 'bg-white/20 text-white/70'}`}>{r.visitsRequired}</div>
                  <div className={`absolute w-[104px] text-[12.5px] leading-snug sm:w-[150px] sm:text-[13.5px] ${i % 2 ? 'bottom-11' : 'top-11'} ${x > 88 ? 'right-0 text-right' : 'left-1/2 -translate-x-1/2 text-center'}`}>
                    <div className="font-semibold text-white">{r.name}</div>
                    <div className="hidden text-white/55 sm:block">{what(r)}</div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <div className="h-12 sm:h-14" />
        </section>
      </Rise>

      <Rise i={3} className="mt-7 sm:mt-9">
        <Panel title="Rewards" kicker="Turn one off and members stop seeing it straight away" pad={false}>
          <ul className="inset-rows" style={{ ['--inset' as any]: '84px' }}>
            {sorted.map((r, i) => (
              <li key={r._id} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                <Medal n={r.visitsRequired} tone={tones[i % 4]} size={52} locked={!r.isActive} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{r.name}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${r.rewardType === 'discount' ? 'bg-[rgba(201,166,106,.2)] text-[#7A5A24]' : 'bg-[rgba(27,59,54,.1)] text-[var(--forest)]'}`}>{what(r)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[13.5px] text-[var(--mute)]">{r.description}</div>
                  <div className="mt-1 text-[12.5px] tabular-nums text-[var(--mute)] sm:hidden">After {r.visitsRequired} sittings · claimed {r.redemptionCount || 0} times</div>
                </div>
                <div className="hidden w-28 text-right sm:block">
                  <div className="text-[15px] font-semibold tabular-nums text-[var(--ink)]">{r.redemptionCount || 0}</div>
                  <div className="text-[12.5px] text-[var(--mute)]">claimed</div>
                </div>
                <button onClick={() => { setEditing(r); setForm(true); }} aria-label={`Edit ${r.name}`} className="hidden h-9 w-9 place-items-center rounded-full text-[var(--mute)] transition hover:bg-[rgba(118,118,128,.12)] hover:text-[var(--ink)] sm:grid"><Pencil className="h-4 w-4" strokeWidth={1.9} /></button>
                <Switch on={r.isActive} onChange={(v) => toggle(r, v)} label={`Show ${r.name} to members`} />
              </li>
            ))}
          </ul>
        </Panel>
      </Rise>

      {form && (
        <AdminModal isOpen={form} onClose={() => { setForm(false); setEditing(null); }} title={editing ? 'Edit reward' : 'Add a reward'} maxWidth="3xl">
          <RewardForm reward={(editing || undefined) as any} onSubmit={save as any} onCancel={() => { setForm(false); setEditing(null); }} isLoading={busy} />
        </AdminModal>
      )}
    </div>
  );
}
