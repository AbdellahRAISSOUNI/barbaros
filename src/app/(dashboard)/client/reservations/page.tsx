'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { CalendarPlus, Check, Clock, MessageSquareQuote, PhoneCall, QrCode, Scissors, X } from 'lucide-react';
import { PageHeader, Rise, Btn, Panel, Loading } from '@/components/dash/ui';

interface Reservation {
  _id: string; displayName: string; formattedDateTime: string; preferredDate?: string; preferredTime?: string; service?: string;
  status: 'pending' | 'contacted' | 'confirmed' | 'cancelled' | 'completed'; notes?: string; createdAt: string; contactedAt?: string; contactInfo: string;
}

const word: Record<Reservation['status'], [string, string, string]> = {
  pending: ['Waiting for the shop', 'bg-[rgba(201,166,106,.18)]', 'text-[#7A5A1E]'],
  contacted: ['The shop called you', 'bg-[rgba(27,59,54,.08)]', 'text-[var(--forest)]'],
  confirmed: ['Confirmed', 'bg-[rgba(27,59,54,.1)]', 'text-[var(--forest)]'],
  completed: ['Sat in the chair', 'bg-[rgba(118,118,128,.12)]', 'text-[var(--ink-2)]'],
  cancelled: ['Cancelled', 'bg-[rgba(139,38,53,.08)]', 'text-[var(--clay)]'],
};

const day = (r: Reservation) => new Date(r.preferredDate || r.createdAt);
const long = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

function Status({ s }: { s: Reservation['status'] }) {
  const [w, bg, fg] = word[s];
  return <span className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold ${bg} ${fg}`}>{s === 'confirmed' && <Check className="h-3 w-3" strokeWidth={2.6} />}{w}</span>;
}

export default function ClientReservationsPage() {
  const { data: session } = useSession();
  const [list, setList] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session?.user?.id) return;
    fetch(`/api/reservations?clientId=${session.user.id}`)
      .then((r) => r.json())
      .then((d) => setList(d.reservations || []))
      .finally(() => setLoading(false));
  }, [session]);

  const { next, waiting, past } = useMemo(() => {
    const open = list.filter((r) => ['pending', 'contacted', 'confirmed'].includes(r.status)).sort((a, b) => +day(a) - +day(b));
    const n = open.find((r) => r.status === 'confirmed') || open[0];
    return {
      next: n,
      waiting: open.filter((r) => r !== n),
      past: list.filter((r) => ['completed', 'cancelled'].includes(r.status)).sort((a, b) => +day(b) - +day(a)),
    };
  }, [list]);

  if (loading) return <Loading label="Finding your sittings" />;

  return (
    <div>
      <PageHeader
        eyebrow="Your chair"
        title={<>Your <em className="text-[var(--clay)]">sittings</em>.</>}
        lede="What's coming up, what's waiting on the shop, and where you've sat before."
        actions={<Btn href="/client/reservations/new" variant="dark" icon={CalendarPlus}>Book a sitting</Btn>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <Rise i={1}>
            {next ? (
              <section className="group-surface overflow-hidden">
                <div className="grid sm:grid-cols-[minmax(0,1fr)_280px]">
                  <div className="p-5 sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[13px] font-semibold uppercase tracking-[.06em] text-[var(--mute)]">Coming up</span>
                      <Status s={next.status} />
                    </div>
                    <div className="mt-3 text-[28px] font-semibold leading-[1.05] tracking-[-0.03em] text-[var(--ink)] sm:text-[38px]">{long(day(next))}</div>
                    <div className="mt-1 text-[17px] text-[var(--ink-2)]">{next.preferredTime} · {next.service || 'Signature Cut'}</div>
                    <dl className="inset-rows mt-5 border-t-[0.5px] border-[rgba(60,60,67,.16)]" style={{ ['--inset' as any]: '0px' }}>
                      {([
                        [Scissors, 'With', 'Karim Benali'],
                        [Clock, 'Takes about', '45 min'],
                        [MessageSquareQuote, 'Your note', next.notes || 'None'],
                      ] as const).map(([I, k, v]) => (
                        <div key={k} className="flex items-center gap-3 py-3">
                          <I className="h-4 w-4 shrink-0 text-[var(--mute)]" strokeWidth={1.8} />
                          <dt className="shrink-0 text-[14.5px] text-[var(--mute)]">{k}</dt>
                          <dd className="ml-auto truncate text-right text-[14.5px] font-medium text-[var(--ink)]">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <Btn href="/client/qrcode" variant="dark" icon={QrCode}>Show my card</Btn>
                      <Btn href="/client/reservations/new" variant="light">Move it</Btn>
                    </div>
                  </div>
                  <div className="relative hidden min-h-[260px] sm:block">
                    <Image src="/images/barber-chair.jpg" alt="" fill sizes="280px" className="object-cover" />
                  </div>
                </div>
              </section>
            ) : (
              <section className="group-surface flex flex-col items-center px-6 py-12 text-center">
                <span className="g-forest flex h-14 w-14 items-center justify-center rounded-[16px] text-white"><CalendarPlus className="h-6 w-6" strokeWidth={1.8} /></span>
                <div className="mt-4 text-[19px] font-semibold text-[var(--ink)]">Nothing booked yet</div>
                <p className="mt-1 max-w-[300px] text-[14.5px] text-[var(--mute)]">Pick a time and the shop will call to confirm it.</p>
                <Btn href="/client/reservations/new" variant="dark" className="mt-5">Book a sitting</Btn>
              </section>
            )}
          </Rise>

          <Rise i={2}>
            <Panel title="Where you've sat" kicker={`${past.filter((r) => r.status === 'completed').length} sittings this past month`} pad={false}>
              <ul className="inset-rows" style={{ ['--inset' as any]: '76px' }}>
                {past.map((r) => {
                  const d = day(r);
                  return (
                    <li key={r._id} className="flex items-center gap-4 px-4 py-3.5 sm:px-5">
                      <div className="w-11 shrink-0 text-center">
                        <div className="text-[21px] font-semibold leading-none tracking-[-0.02em] text-[var(--ink)]">{d.getDate()}</div>
                        <div className="mt-1 text-[11.5px] font-semibold uppercase tracking-[.06em] text-[var(--mute)]">{d.toLocaleDateString('en-GB', { month: 'short' })}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`truncate text-[15px] font-medium ${r.status === 'cancelled' ? 'text-[var(--mute)] line-through decoration-[rgba(60,60,67,.35)]' : 'text-[var(--ink)]'}`}>{r.service || 'Sitting'}</div>
                        <div className="truncate text-[13.5px] text-[var(--mute)]">{r.preferredTime}{r.notes ? ` · ${r.notes}` : ''}</div>
                      </div>
                      <Status s={r.status} />
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </Rise>
        </div>

        <aside className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <Rise i={2}>
            <Panel title="Waiting on the shop" kicker="They call within the hour" pad={false}>
              {waiting.length ? (
                <ul className="inset-rows" style={{ ['--inset' as any]: '16px' }}>
                  {waiting.map((r) => (
                    <li key={r._id} className="px-4 py-4 sm:px-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-[15px] font-semibold text-[var(--ink)]">{day(r).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, {r.preferredTime}</div>
                        <Status s={r.status} />
                      </div>
                      <div className="mt-0.5 text-[14px] text-[var(--mute)]">{r.service}</div>
                      {r.notes && <div className="mt-2.5 rounded-[10px] bg-[rgba(118,118,128,.08)] px-3 py-2 text-[13.5px] italic text-[var(--ink-2)]">“{r.notes}”</div>}
                      <button className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-[var(--clay)]"><X className="h-3.5 w-3.5" strokeWidth={2.2} />Withdraw request</button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-5 py-6 text-[14px] text-[var(--mute)]">No requests waiting.</p>
              )}
            </Panel>
          </Rise>
          <Rise i={3}>
            <section className="g-forest relative overflow-hidden rounded-[22px] p-5 text-white sm:p-6">
              <PhoneCall className="h-5 w-5 text-[#E8D5AC]" strokeWidth={1.8} />
              <div className="mt-3 text-[17px] font-semibold">Running late?</div>
              <p className="mt-1 text-[14px] leading-relaxed text-white/75">Call the shop and your chair is held for fifteen minutes.</p>
              <span className="mt-4 inline-flex h-9 items-center rounded-full bg-white/10 px-4 text-[14px] font-medium ring-1 ring-white/20">Call Barbaros</span>
            </section>
          </Rise>
        </aside>
      </div>
    </div>
  );
}
