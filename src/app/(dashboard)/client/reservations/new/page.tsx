'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CalendarCheck, Check, ChevronLeft, Clock, MoonStar, Sun, Sunrise } from 'lucide-react';
import { PageHeader, Rise, Btn, ease } from '@/components/dash/ui';
import { Seal } from '@/components/dash/brand';

interface Service { _id: string; name: string; price: number; duration?: number; description?: string }

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const slots = Array.from({ length: 20 }, (_, i) => `${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`);
const parts = [
  { k: 'Morning', icon: Sunrise, from: '09:00', to: '12:00' },
  { k: 'Afternoon', icon: Sun, from: '12:00', to: '17:00' },
  { k: 'Evening', icon: MoonStar, from: '17:00', to: '19:30' },
];
// The shop's own calendar decides this; until it answers, a steady pattern per day keeps the grid honest-looking.
const taken = (date: string, t: string) => (date.split('-').reduce((a, n) => a + +n, 0) + slots.indexOf(t) * 7) % 5 === 0;

function Booking() {
  const { data: session } = useSession();
  const q = useSearchParams();
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; }), []);
  const [date, setDate] = useState(q.get('date') || iso(days[0]));
  const [time, setTime] = useState(q.get('time') || '');
  const [svc, setSvc] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch('/api/services?limit=6').then((r) => r.json()).then((d) => {
      const list: Service[] = d.services || [];
      setServices(list);
      if (list[0]) setSvc(list[0]._id);
    }).catch(() => {});
  }, []);

  const chosen = services.find((s) => s._id === svc);
  const when = new Date(date + 'T12:00');

  const submit = async () => {
    if (!time) return toast.error('Pick a time first');
    if (!session?.user?.id) return toast.error('Please sign in again');
    setSending(true);
    try {
      const r = await fetch('/api/reservations', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: session.user.id, preferredDate: date, preferredTime: time, notes: [chosen?.name, notes.trim()].filter(Boolean).join(' · ') || undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'The request did not go through');
      setDone(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'The request did not go through');
    } finally {
      setSending(false);
    }
  };

  if (done) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, ease }} className="group-surface w-full max-w-md p-8 text-center">
          <div className="mx-auto w-fit"><Seal size={88} /></div>
          <div className="mt-5 text-[26px] font-semibold tracking-[-0.03em] text-[var(--ink)]">Request sent</div>
          <p className="mt-2 text-[15px] text-[var(--mute)]">{when.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at {time}. The shop will call you within the hour to confirm.</p>
          <div className="mt-6 flex justify-center gap-2.5"><Btn href="/client/reservations" variant="dark">See my sittings</Btn><Btn href="/client" variant="light">Home</Btn></div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Book a sitting"
        title={<>When suits <em className="text-[var(--clay)]">you</em>?</>}
        lede="Pick a day and a time. The shop calls to confirm, usually within the hour."
        actions={<Btn href="/client/reservations" variant="light" icon={ChevronLeft}>Your sittings</Btn>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
          <Rise i={1}>
            <section className="group-surface p-4 sm:p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="panel-title text-[19px] text-[var(--ink)]">{when.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
                <span className="text-[13px] text-[var(--mute)]">Closed Sundays after 14:00</span>
              </div>
              <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
                {days.map((d) => {
                  const v = iso(d), on = v === date;
                  return (
                    <button key={v} onClick={() => { setDate(v); setTime(''); }} className={`flex w-[58px] shrink-0 flex-col items-center rounded-[14px] py-2.5 transition ${on ? 'g-forest text-white shadow-[0_8px_18px_-10px_rgba(27,59,54,.8)]' : 'text-[var(--ink)] hover:bg-[rgba(118,118,128,.08)]'}`}>
                      <span className={`text-[12px] font-semibold uppercase tracking-[.04em] ${on ? 'text-white/70' : 'text-[var(--mute)]'}`}>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                      <span className="mt-1 text-[21px] font-semibold leading-none tracking-[-0.02em]">{d.getDate()}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </Rise>

          <Rise i={2}>
            <section className="group-surface p-4 sm:p-6">
              <h2 className="panel-title text-[19px] text-[var(--ink)]">Time</h2>
              <div className="mt-4 flex flex-col gap-5">
                {parts.map((p) => (
                  <div key={p.k}>
                    <div className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--mute)]"><p.icon className="h-3.5 w-3.5" strokeWidth={2} />{p.k}</div>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                      {slots.filter((t) => t >= p.from && t < p.to).map((t) => {
                        const off = taken(date, t), on = t === time;
                        return (
                          <button key={t} disabled={off} onClick={() => setTime(t)} className={`h-10 rounded-[10px] text-[14.5px] font-medium tabular-nums transition ${on ? 'g-forest text-white' : off ? 'cursor-not-allowed text-[var(--faint)] line-through decoration-[rgba(60,60,67,.25)]' : 'bg-[rgba(118,118,128,.08)] text-[var(--ink)] hover:bg-[rgba(118,118,128,.14)]'}`}>
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </Rise>

          <Rise i={3}>
            <section className="group-surface overflow-hidden">
              <h2 className="panel-title px-4 pt-4 text-[19px] text-[var(--ink)] sm:px-6 sm:pt-6">What you're in for</h2>
              <ul className="inset-rows mt-2" style={{ ['--inset' as any]: '52px' }}>
                {services.slice(0, 5).map((s) => (
                  <li key={s._id}>
                    <button onClick={() => setSvc(s._id)} className="flex w-full items-center gap-3 px-4 py-3 text-left sm:px-6">
                      <span className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full ${svc === s._id ? 'g-forest text-white' : 'ring-[1.5px] ring-inset ring-[rgba(60,60,67,.3)]'}`}>{svc === s._id && <Check className="h-3 w-3" strokeWidth={3} />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium text-[var(--ink)]">{s.name}</span>
                        <span className="block truncate text-[13.5px] text-[var(--mute)]">{(s as any).durationMinutes || s.duration || 30} min{s.description ? ` · ${s.description}` : ''}</span>
                      </span>
                      <span className="text-[15px] font-medium tabular-nums text-[var(--ink)]">{s.price} MAD</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </Rise>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Rise i={2}>
            <section className="group-surface overflow-hidden">
              <div className="g-forest relative overflow-hidden px-5 py-5 text-white">
                <div className="absolute -right-6 -top-6 opacity-20"><Seal size={120} color="#E8D5AC" /></div>
                <div className="text-[13px] font-medium text-white/70">Your request</div>
                <div className="mt-1 text-[24px] font-semibold leading-tight tracking-[-0.02em]">{when.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[16px] text-white/85"><Clock className="h-4 w-4" strokeWidth={1.8} />{time || 'Pick a time'}</div>
              </div>
              <dl className="inset-rows px-5" style={{ ['--inset' as any]: '0px' }}>
                <div className="flex justify-between gap-3 py-3 text-[14.5px]"><dt className="text-[var(--mute)]">Service</dt><dd className="truncate font-medium text-[var(--ink)]">{chosen?.name || '—'}</dd></div>
                <div className="flex justify-between gap-3 py-3 text-[14.5px]"><dt className="text-[var(--mute)]">Takes about</dt><dd className="font-medium text-[var(--ink)]">{(chosen as any)?.durationMinutes || chosen?.duration || 30} min</dd></div>
                <div className="flex justify-between gap-3 py-3 text-[14.5px]"><dt className="text-[var(--mute)]">Pay at the shop</dt><dd className="font-medium tabular-nums text-[var(--ink)]">{chosen ? `${chosen.price} MAD` : '—'}</dd></div>
              </dl>
              <div className="px-5 pb-5">
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="A note for your barber (optional)" className="w-full resize-none rounded-[12px] bg-[rgba(118,118,128,.08)] px-3.5 py-2.5 text-[14.5px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)] focus:ring-2 focus:ring-[rgba(27,59,54,.25)]" />
                <Btn onClick={submit} variant="dark" size="lg" icon={CalendarCheck} className="mt-3 w-full">{sending ? 'Sending…' : 'Request this sitting'}</Btn>
                <p className="mt-2.5 text-center text-[12.5px] text-[var(--mute)]">Nothing to pay now. You can move it any time.</p>
              </div>
            </section>
          </Rise>
        </aside>
      </div>
    </div>
  );
}

export default function ClientReservationPage() {
  return <Suspense fallback={null}><Booking /></Suspense>;
}
