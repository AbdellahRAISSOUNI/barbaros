'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { Seal } from '@/components/dash/brand';
import { C } from './chrome';

/** Split screen for sign-in and sign-up: the shop on the left, the form on the right. */
export function AuthFrame({ title, accent, lede, children, aside }: { title: string; accent: string; lede: string; children: ReactNode; aside: { k: string; v: string } }) {
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] lg:grid lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <img src="/images/shop/chairs.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(16,36,31,.25) 0%, rgba(16,36,31,.55) 45%, rgba(14,32,27,.96) 100%)' }} />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link href="/" className="flex items-center gap-2.5">
            <Seal size={34} color={C.cream} />
            <span className="brand-serif text-[23px] italic" style={{ fontWeight: 500, color: C.cream }}>Barbaros</span>
          </Link>
          <div className="max-w-[420px]">
            <p className="brand-serif text-[36px] leading-[1.12]" style={{ fontWeight: 450, color: '#F7F1E6' }}>The same chairs since 1995, and barbers who learn your name.</p>
            <div className="mt-8 flex gap-8 border-t border-white/15 pt-6">
              <div><p className="text-[28px] font-semibold tracking-[-0.03em]">{aside.v}</p><p className="text-[13px] text-white/65">{aside.k}</p></div>
              <div><p className="text-[28px] font-semibold tracking-[-0.03em]">10th</p><p className="text-[13px] text-white/65">sitting on the house</p></div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative flex min-h-screen flex-col">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[360px]" style={{ background: 'radial-gradient(60% 70% at 30% 0%, rgba(201,166,106,.2), transparent 70%)' }} />
        <div className="relative flex items-center justify-between px-5 pt-5 md:px-10 md:pt-8">
          <Link href="/" className="-ml-1.5 inline-flex items-center gap-0.5 rounded-full py-1.5 pr-3 text-[15px]" style={{ color: C.green }}>
            <ChevronLeft size={20} /> Home
          </Link>
          <Link href="/" className="lg:hidden" aria-label="Barbaros home"><Seal size={30} color={C.oxblood} /></Link>
        </div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center px-5 py-10">
          <h1 className="text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] md:text-[40px]">
            {title} <em className="brand-serif font-medium" style={{ color: C.oxblood }}>{accent}</em>
          </h1>
          <p className="mt-2 text-[16px] leading-[1.45] text-[#6E6E73]">{lede}</p>
          <div className="mt-7">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

export const fieldWrap = 'overflow-hidden rounded-[16px] bg-white shadow-[0_0_0_.5px_rgba(0,0,0,.08),0_1px_2px_rgba(0,0,0,.04)]';
export const fieldRow = 'relative block px-4 pb-2.5 pt-2';
export const fieldLabel = 'block text-[12px] font-medium text-[#6E6E73]';
export const fieldInput = 'mt-0.5 block w-full bg-transparent text-[17px] text-[#1D1D1F] outline-none placeholder:text-[#A1A1A6]';
export const primaryBtn = 'flex w-full items-center justify-center gap-2 rounded-[14px] py-3.5 text-[17px] font-semibold text-white shadow-[0_10px_24px_-14px_rgba(27,59,54,.9)] transition-transform active:scale-[.985] disabled:opacity-60';
export const primaryBg = { background: 'linear-gradient(180deg,#275247,#1B3B36)' };

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="grid rounded-[12px] bg-[#E3E3E8] p-[3px]" style={{ gridTemplateColumns: `repeat(${options.length},1fr)` }}>
      {options.map((o) => (
        <button key={o.v} type="button" onClick={() => onChange(o.v)} className="relative rounded-[9px] py-[7px] text-[14px] font-medium" style={{ color: value === o.v ? '#1D1D1F' : '#6E6E73' }}>
          {value === o.v && <motion.span layoutId={`seg-${options.map((x) => x.v).join('')}`} className="absolute inset-0 rounded-[9px] bg-white shadow-[0_1px_3px_rgba(0,0,0,.14)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <span className="relative">{o.l}</span>
        </button>
      ))}
    </div>
  );
}
