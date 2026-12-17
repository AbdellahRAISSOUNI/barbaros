'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, ChevronLeft, Loader2, ScanLine, Sun, Sunset, Sunrise } from 'lucide-react';
import { Seal } from '@/components/dash/brand';
import { fieldWrap, fieldRow, fieldLabel, fieldInput, primaryBtn, primaryBg } from '@/components/site/auth';
import toast from 'react-hot-toast';

export default function GuestReservationPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    guestName: '',
    guestPhone: '',
    preferredDate: '',
    preferredTime: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [reservationDetails, setReservationDetails] = useState<any>(null);

  // Generate available time slots
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
        slots.push({ value: timeString, label: displayTime });
      }
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Get maximum date (3 months from now)
  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 3);
    return maxDate.toISOString().split('T')[0];
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    if (!formData.preferredDate || !formData.preferredTime) {
      toast.error('Please select both date and time');
      return false;
    }

    if (!formData.guestName.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!formData.guestPhone.trim()) {
      toast.error('Please enter your phone number');
      return false;
    }
    if (formData.guestPhone.length < 10) {
      toast.error('Please enter a valid phone number');
      return false;
    }

    // Validate selected date is not in the past
    const selectedDate = new Date(formData.preferredDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate <= today) {
      toast.error('Please select a future date');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const requestData = {
        guestName: formData.guestName.trim(),
        guestPhone: formData.guestPhone.trim(),
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        notes: formData.notes.trim() || undefined
      };

      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create reservation');
      }

      setReservationDetails(data.reservation);
      setIsSuccess(true);
      toast.success('Reservation created successfully!');

    } catch (error) {
      console.error('Error creating reservation:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create reservation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i + 1); return d; });
  const picked = formData.preferredDate ? new Date(formData.preferredDate + 'T12:00:00') : null;
  const sunday = picked?.getDay() === 0;
  const slots = timeSlots.filter((t) => !sunday || t.value < '14:00');
  const groups = [
    { l: 'Morning', I: Sunrise, s: slots.filter((t) => t.value < '12:00') },
    { l: 'Afternoon', I: Sun, s: slots.filter((t) => t.value >= '12:00' && t.value < '16:00') },
    { l: 'Evening', I: Sunset, s: slots.filter((t) => t.value >= '16:00') },
  ].filter((g) => g.s.length);
  const setField = (name: string, value: string) => setFormData((p) => ({ ...p, [name]: value }));
  const longDay = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const Top = () => (
    <div className="mx-auto flex max-w-[1080px] items-center justify-between px-5 pt-5 md:px-8 md:pt-7">
      <Link href="/" className="-ml-1.5 inline-flex items-center gap-0.5 py-1.5 pr-3 text-[15px]" style={{ color: '#1B3B36' }}><ChevronLeft size={20} /> Home</Link>
      <Link href="/" aria-label="Barbaros home" className="flex items-center gap-2"><Seal size={28} color="#8B2635" /><span className="brand-serif hidden text-[19px] italic sm:inline" style={{ color: '#2D1B14', fontWeight: 500 }}>Barbaros</span></Link>
    </div>
  );

  if (isSuccess && reservationDetails) {
    const d = new Date(formData.preferredDate + 'T12:00:00');
    return (
      <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
        <Top />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="mx-auto max-w-[460px] px-5 pb-16 pt-12 text-center">
          <motion.div initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 16, delay: 0.15 }} className="mx-auto grid h-16 w-16 place-items-center rounded-full text-white" style={primaryBg}><Check size={30} strokeWidth={2.4} /></motion.div>
          <h1 className="mt-6 text-[34px] font-semibold tracking-[-0.03em]">Request sent.</h1>
          <p className="mt-2 text-[16px] text-[#6E6E73]">The shop will call {formData.guestPhone} to confirm, usually within the hour.</p>
          <div className={`${fieldWrap} mt-8 text-left`}>
            {[['Day', longDay(d)], ['Time', formData.preferredTime], ['Name', formData.guestName], ['Note', formData.notes || 'None']].map(([k, v], i) => (
              <div key={k} className={`flex justify-between gap-4 px-4 py-3 text-[15px] ${i ? 'border-t border-black/[.07]' : ''}`}><span className="text-[#6E6E73]">{k}</span><span className="text-right font-medium">{v}</span></div>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link href="/register" className={primaryBtn} style={primaryBg}>Get a carnet for next time</Link>
            <Link href="/" className="py-2 text-[15px] font-medium" style={{ color: '#1B3B36' }}>Back to home</Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[380px]" style={{ background: 'radial-gradient(55% 70% at 20% 0%, rgba(201,166,106,.2), transparent 70%)' }} />
      <div className="relative"><Top /></div>
      <form onSubmit={handleSubmit} className="relative mx-auto grid max-w-[1080px] gap-8 px-5 pb-16 pt-8 md:px-8 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div className="min-w-0">
          <h1 className="text-[36px] font-semibold leading-[1.04] tracking-[-0.032em] md:text-[48px]">Book a <em className="brand-serif font-medium" style={{ color: '#8B2635' }}>sitting.</em></h1>
          <p className="mt-2 max-w-[480px] text-[16px] text-[#6E6E73]">No account needed. Pick a day and a time, and the shop calls you to confirm.</p>

          <p className="mb-2 mt-8 px-1 text-[13px] font-medium text-[#6E6E73]">Day</p>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0" style={{ scrollbarWidth: 'none' }}>
            {days.map((d) => {
              const v = iso(d); const on = formData.preferredDate === v;
              return (
                <button key={v} type="button" onClick={() => setField('preferredDate', v)} className="flex w-[60px] shrink-0 flex-col items-center rounded-[16px] py-2.5 transition-colors" style={on ? { ...primaryBg, color: '#fff' } : { background: '#fff', boxShadow: '0 0 0 .5px rgba(0,0,0,.08)' }}>
                  <span className={`text-[11px] font-medium uppercase ${on ? 'text-white/75' : 'text-[#6E6E73]'}`}>{d.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
                  <span className="mt-0.5 text-[21px] font-semibold tracking-[-0.02em]">{d.getDate()}</span>
                </button>
              );
            })}
          </div>

          <p className="mb-2 mt-7 px-1 text-[13px] font-medium text-[#6E6E73]">Time{sunday ? ' · Sundays close at 14:00' : ''}</p>
          <div className={`${fieldWrap} px-4 py-3`}>
            {!formData.preferredDate ? (
              <p className="py-6 text-center text-[15px] text-[#6E6E73]">Pick a day to see the times.</p>
            ) : groups.map((g, gi) => (
              <div key={g.l} className={gi ? 'mt-4 border-t border-black/[.07] pt-4' : ''}>
                <p className="mb-2.5 flex items-center gap-1.5 text-[13px] text-[#6E6E73]"><g.I size={14} /> {g.l}</p>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                  {g.s.map((t) => {
                    const on = formData.preferredTime === t.value;
                    return (
                      <button key={t.value} type="button" onClick={() => setField('preferredTime', t.value)} className="rounded-[10px] py-2 text-[15px] font-medium tabular-nums transition-colors" style={on ? { ...primaryBg, color: '#fff' } : { background: '#F2F2F7' }}>{t.value}</button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <p className="mb-2 mt-7 px-1 text-[13px] font-medium text-[#6E6E73]">Your details</p>
          <div className={fieldWrap}>
            <label className={fieldRow}><span className={fieldLabel}>Full name</span><input name="guestName" value={formData.guestName} onChange={handleInputChange} autoComplete="name" placeholder="Yassine Amrani" className={fieldInput} /></label>
            <div className="mx-4 h-px bg-black/[.08]" />
            <label className={fieldRow}><span className={fieldLabel}>Phone number</span><input name="guestPhone" type="tel" value={formData.guestPhone} onChange={handleInputChange} autoComplete="tel" placeholder="+212 6 00 00 00 00" className={fieldInput} /></label>
            <div className="mx-4 h-px bg-black/[.08]" />
            <label className={fieldRow}><span className={fieldLabel}>Note for the barber (optional)</span><textarea name="notes" rows={2} value={formData.notes} onChange={handleInputChange} placeholder="Skin fade, keep the length on top" className={`${fieldInput} resize-none`} /></label>
          </div>
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <div className="overflow-hidden rounded-[22px] text-white" style={{ background: 'radial-gradient(90% 70% at 100% 0%, rgba(201,166,106,.25), transparent 60%), linear-gradient(160deg,#21473F,#1B3B36 55%,#0E201B)', boxShadow: '0 30px 60px -34px rgba(16,36,31,.8)' }}>
            <div className="p-5">
              <p className="text-[13px] text-[#C9A66A]">Your sitting</p>
              <p className="mt-1 text-[24px] font-semibold leading-tight tracking-[-0.02em]">{picked ? longDay(picked) : 'Pick a day'}</p>
              <p className="mt-0.5 text-[17px] text-white/75">{formData.preferredTime ? `at ${formData.preferredTime}` : 'and a time'}</p>
              <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-[14px] text-white/75">
                <p className="flex items-center gap-2"><Check size={15} className="text-[#C9A66A]" /> Confirmed by phone, usually within the hour</p>
                <p className="flex items-center gap-2"><Check size={15} className="text-[#C9A66A]" /> Free to move or cancel</p>
              </div>
              <button type="submit" disabled={isSubmitting} className="mt-5 flex w-full items-center justify-center gap-2 rounded-[14px] bg-white py-3.5 text-[17px] font-semibold text-[#1B3B36] transition-transform active:scale-[.985] disabled:opacity-60">
                {isSubmitting ? <><Loader2 size={18} className="animate-spin" /> Sending</> : 'Request this time'}
              </button>
            </div>
          </div>
          <Link href="/login" className={`${fieldWrap} mt-3 flex items-center gap-3 px-4 py-3.5`}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] text-white" style={{ background: 'linear-gradient(160deg,#A3384A,#7A1F2D)' }}><ScanLine size={19} /></span>
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold">Have a carnet?</span><span className="block text-[13px] text-[#6E6E73]">Sign in and this sitting earns a stamp</span></span>
            <ChevronLeft size={18} className="rotate-180 text-[#C7C7CC]" />
          </Link>
        </aside>
      </form>
    </div>
  );
}
