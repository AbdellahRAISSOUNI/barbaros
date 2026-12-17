'use client';

import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-hot-toast';
import { Clock, Pencil, Plus } from 'lucide-react';
import { PageHeader, Rise, Panel, StatStrip, Btn, Loading, mad } from '@/components/dash/ui';
import ServiceForm from '@/components/admin/services/ServiceForm';
import CategoriesTab from '@/components/admin/services/CategoriesTab';
import { ServiceGlyph, glyphFor } from '@/components/dash/art';

interface Service { _id: string; name: string; description: string; price: number; durationMinutes: number; imageUrl?: string; categoryId?: { _id: string; name: string } | null; category?: string; isActive: boolean }
interface Category { _id: string; name: string; description: string; isActive: boolean }

const catOf = (s: Service) => s.categoryId?.name || s.category || 'Other';
const tile = { cut: 'g-forest', shave: 'g-wine', beard: 'bg-[linear-gradient(150deg,#4A3328,#21140E)]', care: 'bg-[linear-gradient(150deg,#D9BC86,#9E7C45)]' } as const;

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 ${on ? 'bg-[#2F6E5D]' : 'bg-[rgba(120,120,128,.24)]'}`}>
      <span className={`absolute left-0 top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,.15),0_1px_1px_rgba(0,0,0,.16)] transition-transform duration-200 ${on ? 'translate-x-[22px]' : 'translate-x-[2px]'}`} />
    </button>
  );
}

export default function ServicesPage() {
  const [tab, setTab] = useState<'menu' | 'categories'>('menu');
  const [list, setList] = useState<Service[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState(false);

  const load = () =>
    Promise.all([fetch('/api/services?limit=100').then((r) => r.json()), fetch('/api/service-categories?activeOnly=true').then((r) => r.json())])
      .then(([s, c]) => { setList(s.services || []); setCats(c.categories || []); })
      .catch(() => toast.error('Could not load the menu'))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const groups = useMemo(() => {
    const order = cats.map((c) => c.name);
    const m = new Map<string, Service[]>();
    list.forEach((s) => m.set(catOf(s), [...(m.get(catOf(s)) || []), s]));
    return [...m.entries()].sort((a, b) => (order.indexOf(a[0]) + 99) % 99 - (order.indexOf(b[0]) + 99) % 99);
  }, [list, cats]);

  const toggle = async (x: Service, on: boolean) => {
    setList((l) => l.map((s) => (s._id === x._id ? { ...s, isActive: on } : s)));
    try {
      const r = await fetch(`/api/services/${x._id}?action=toggle-status`, { method: 'PATCH' });
      if (!(await r.json()).success) throw new Error();
    } catch { setList((l) => l.map((s) => (s._id === x._id ? { ...s, isActive: !on } : s))); toast.error('Could not change the service'); }
  };

  if (loading) return <Loading label="Reading the menu" />;

  const prices = list.map((s) => s.price);
  const avgMin = list.length ? Math.round(list.reduce((a, s) => a + s.durationMinutes, 0) / list.length) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Menu"
        title={<>What the chair <em className="text-[var(--clay)]">offers</em>.</>}
        lede="The services members can book, what each costs and how long it takes."
        actions={<Btn icon={Plus} onClick={() => { setEditing(null); setForm(true); }}>Add a service</Btn>}
      />

      <Rise i={1}>
        <div className="mb-6 inline-flex rounded-[10px] bg-[rgba(118,118,128,.12)] p-[2px] sm:mb-8" role="tablist">
          {(['menu', 'categories'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className={`h-8 min-w-[112px] rounded-[8px] px-4 text-[13.5px] font-semibold transition ${tab === t ? 'bg-white text-[var(--ink)] shadow-[0_3px_8px_rgba(0,0,0,.12),0_0_0_.5px_rgba(0,0,0,.04)]' : 'text-[var(--ink-2)]'}`}>
              {t === 'menu' ? 'Services' : 'Categories'}
            </button>
          ))}
        </div>
      </Rise>

      {tab === 'categories' ? (
        <Rise i={2}><div className="group-surface p-4 sm:p-6"><CategoriesTab /></div></Rise>
      ) : (
        <>
          <Rise i={2}><StatStrip items={[
            { label: 'On the menu', value: list.filter((s) => s.isActive).length, note: `in ${groups.length} groups` },
            { label: 'From', value: prices.length ? Math.min(...prices) : 0, note: 'MAD' },
            { label: 'Up to', value: prices.length ? Math.max(...prices) : 0, note: 'MAD' },
            { label: 'A sitting', value: avgMin, note: 'minutes on average' },
          ]} /></Rise>

          <div className="mt-7 grid gap-7 sm:mt-9 xl:grid-cols-2 xl:gap-8">
            {groups.map(([name, items], gi) => (
              <Rise key={name} i={3 + gi}>
                <Panel title={name} kicker={`${items.length} ${items.length > 1 ? 'services' : 'service'}`} pad={false}>
                  <ul className="inset-rows" style={{ ['--inset' as any]: '84px' }}>
                    {items.map((s) => (
                      <li key={s._id} className={`flex items-center gap-4 px-4 py-3.5 sm:px-5 ${s.isActive ? '' : 'opacity-55'}`}>
                        <div className={`grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,.16),0_6px_14px_-8px_rgba(0,0,0,.4)] ${tile[glyphFor(s.name)]}`}><ServiceGlyph kind={glyphFor(s.name)} size={22} /></div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{s.name}</div>
                          <div className="truncate text-[13.5px] text-[var(--mute)]">{s.description}</div>
                          <div className="mt-1 flex items-center gap-3 text-[13px] text-[var(--ink-2)]">
                            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[var(--mute)]" strokeWidth={1.9} />{s.durationMinutes} min</span>
                            <span className="font-semibold tabular-nums text-[var(--ink)] sm:hidden">{mad(s.price)}</span>
                          </div>
                        </div>
                        <div className="hidden text-right sm:block">
                          <div className="serif-num text-[22px] leading-none text-[var(--ink)]">{s.price}</div>
                          <div className="mt-1 text-[12px] font-medium text-[var(--mute)]">MAD</div>
                        </div>
                        <button onClick={() => { setEditing(s); setForm(true); }} aria-label={`Edit ${s.name}`} className="hidden h-9 w-9 place-items-center rounded-full text-[var(--mute)] transition hover:bg-[rgba(118,118,128,.12)] hover:text-[var(--ink)] sm:grid"><Pencil className="h-4 w-4" strokeWidth={1.9} /></button>
                        <Switch on={s.isActive} onChange={(v) => toggle(s, v)} label={`Show ${s.name} on the menu`} />
                      </li>
                    ))}
                  </ul>
                </Panel>
              </Rise>
            ))}
          </div>
        </>
      )}

      {form && <ServiceForm service={editing as any} categories={cats} onSubmit={() => { setForm(false); setEditing(null); load(); }} onCancel={() => { setForm(false); setEditing(null); }} />}
    </div>
  );
}
