'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { Gift, Scissors } from 'lucide-react';
import { PageHeader, Rise, Btn, Panel, StatStrip, Pill, Avatar, Loading, mad } from '@/components/dash/ui';

interface Visit {
  _id: string; visitNumber?: number; visitDate: string; barber: string; totalPrice: number;
  services: { name?: string; serviceName?: string; price?: number }[]; rewardRedeemed?: boolean;
}

export default function HistoryPage() {
  const { data: session } = useSession();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const id = session?.user?.id;

  useEffect(() => {
    if (!id) return;
    fetch(`/api/clients/${id}/visits?limit=24`)
      .then((r) => r.json())
      .then((d) => {
        setVisits(d.visits || []);
        setTotal(d.totalVisits || d.pagination?.total || (d.visits || []).length);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const months = useMemo(() => {
    const m = new Map<string, Visit[]>();
    visits.forEach((v) => {
      const k = new Date(v.visitDate).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
      m.set(k, [...(m.get(k) || []), v]);
    });
    return [...m.entries()];
  }, [visits]);

  const spent = visits.reduce((a, v) => a + (v.totalPrice || 0), 0);
  const fav = useMemo(() => {
    const c: Record<string, number> = {};
    visits.forEach((v) => (c[v.barber] = (c[v.barber] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  }, [visits]);

  if (loading) return <Loading label="Loading your visits" />;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Your chair"
        title="Visit history"
        lede="Every cut, shave and reward, in the order it happened."
        actions={<Btn href="/client/reservations/new" variant="dark" icon={Scissors}>Book a visit</Btn>}
      />
      <Rise i={1}>
        <StatStrip
          items={[
            { label: 'Visits', value: total, note: 'since you joined' },
            { label: 'Recent spend', value: mad(spent), note: `last ${visits.length} visits` },
            { label: 'Rewards used', value: visits.filter((v) => v.rewardRedeemed).length, note: 'in this period' },
            { label: 'Usual barber', value: fav.split(' ')[0] || '-', note: fav },
          ]}
        />
      </Rise>

      {months.map(([month, list], mi) => (
        <Rise key={month} i={2 + mi}>
          <Panel kicker={`${list.length} ${list.length === 1 ? 'visit' : 'visits'}`} title={month}>
            <ul className="divide-y divide-[#EFE9DE]">
              {list.map((v) => {
                const d = new Date(v.visitDate);
                return (
                  <li key={v._id} className="flex items-center gap-4 py-4 sm:gap-6">
                    <div className="w-12 shrink-0 text-center">
                      <div className="num font-semibold tracking-[-0.02em] text-[26px] leading-none text-[var(--ink)]">{d.getDate()}</div>
                      <div className="mt-1 text-[10.5px] uppercase tracking-[.18em] text-[#857B6E]">{d.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-[14.5px] font-medium text-[var(--ink)]">
                          {v.services.map((s) => s.name || s.serviceName).join(' + ')}
                        </span>
                        {v.rewardRedeemed && <Pill tone="brass"><Gift className="h-3 w-3" strokeWidth={2} /> Reward</Pill>}
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-[12.5px] text-[#857B6E]">
                        <Avatar name={v.barber} size={20} />
                        with {v.barber}
                        {v.visitNumber && <span className="num hidden sm:inline">· Visit N° {v.visitNumber}</span>}
                      </div>
                    </div>
                    <div className={`num shrink-0 text-right font-semibold tracking-[-0.02em] text-[17px] ${v.rewardRedeemed ? 'text-[#857B6E] line-through decoration-[#B08D57]/60' : 'text-[var(--ink)]'}`}>
                      {mad(v.totalPrice)}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </Rise>
      ))}
    </div>
  );
}
