'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

export const ease = [0.22, 1, 0.36, 1] as const;

/** Fade-and-rise entrance used for every block, staggered by index. */
export function Rise({ i = 0, className = '', children }: { i?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease, delay: 0.05 + i * 0.06 }}
    >
      {children}
    </motion.div>
  );
}

export function PageHeader({
  eyebrow, title, lede, actions,
}: { eyebrow?: string; title: React.ReactNode; lede?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <Rise className="mb-8 flex flex-col gap-5 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
        <h1 className="text-[34px] leading-[1.05] text-[#1C1512] sm:text-[44px]">{title}</h1>
        {lede && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#685F54]">{lede}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </Rise>
  );
}

export function Btn({
  href, onClick, children, variant = 'dark', icon: Icon, className = '',
}: {
  href?: string; onClick?: () => void; children: React.ReactNode; variant?: 'dark' | 'light' | 'brass' | 'ghost';
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; className?: string;
}) {
  const styles = {
    dark: 'bg-[#1C1512] text-[#F7F4EE] hover:bg-[#2D221C]',
    light: 'bg-white text-[#1C1512] ring-1 ring-[#E9E2D6] hover:ring-[#D8CEBF]',
    brass: 'bg-[#B08D57] text-[#1C1512] hover:bg-[#C4A167]',
    ghost: 'text-[#4E4740] hover:text-[#1C1512]',
  }[variant];
  const cls = `inline-flex h-11 items-center gap-2 rounded-full px-5 text-[13.5px] font-medium transition active:scale-[.98] ${styles} ${className}`;
  const inner = (
    <>
      {Icon && <Icon className="h-4 w-4" strokeWidth={1.7} />}
      {children}
    </>
  );
  return href ? <Link href={href} className={cls}>{inner}</Link> : <button onClick={onClick} className={cls}>{inner}</button>;
}

export function Panel({
  title, kicker, action, className = '', children, pad = true,
}: { title?: React.ReactNode; kicker?: string; action?: { label: string; href: string }; className?: string; children: React.ReactNode; pad?: boolean }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <header className="flex items-end justify-between gap-4 px-6 pb-4 pt-6">
          <div>
            {kicker && <div className="eyebrow mb-1.5">{kicker}</div>}
            {title && <h2 className="text-[22px] leading-tight text-[#1C1512]">{title}</h2>}
          </div>
          {action && (
            <Link href={action.href} className="group inline-flex items-center gap-1 text-[13px] text-[#685F54] transition hover:text-[#1C1512]">
              {action.label}
              <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.8} />
            </Link>
          )}
        </header>
      )}
      <div className={pad ? 'px-6 pb-6' : ''}>{children}</div>
    </section>
  );
}

/** A row of figures separated by hairlines: the house style for KPIs. */
export function StatStrip({ items }: { items: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: 'up' | 'down' }[] }) {
  return (
    <div className="panel grid grid-cols-2 overflow-hidden md:grid-cols-4">
      {items.map((s, i) => (
        <div
          key={s.label}
          className={`px-6 py-5 ${i % 2 === 1 ? 'border-l border-[#E9E2D6]' : ''} ${i >= 2 ? 'border-t border-[#E9E2D6] md:border-t-0' : ''} ${i === 2 ? 'md:border-l' : ''}`}
        >
          <div className="text-[12px] text-[#857B6E]">{s.label}</div>
          <div className="num mt-2 font-display text-[34px] leading-none text-[#1C1512]">{s.value}</div>
          {s.note && (
            <div className={`mt-2 text-[12px] ${s.tone === 'up' ? 'text-[#2A5449]' : s.tone === 'down' ? 'text-[#8B2E28]' : 'text-[#857B6E]'}`}>{s.note}</div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Loyalty stamps: filled brass discs for visits done, hairline rings for the rest. */
export function Stamps({ done, total, dark = false }: { done: number; total: number; dark?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < done;
        return (
          <motion.span
            key={i}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.35 + i * 0.05, duration: 0.5, ease }}
            className={`flex h-9 w-9 items-center justify-center rounded-full text-[11px] num ${
              filled
                ? 'bg-[#B08D57] text-[#1C1512] shadow-[inset_0_1px_0_rgba(255,255,255,.35)]'
                : dark
                ? 'text-[#F7F4EE]/35 ring-1 ring-inset ring-[#F7F4EE]/15'
                : 'text-[#ADA394] ring-1 ring-inset ring-[#D8CEBF]'
            }`}
          >
            {filled ? <span className="font-display text-[15px] leading-none">B</span> : i + 1}
          </motion.span>
        );
      })}
    </div>
  );
}

export function Pill({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'green' | 'brass' | 'blood' | 'dark' }) {
  const t = {
    neutral: 'bg-[#F3EFE8] text-[#4E4740]',
    green: 'bg-[#DDE8E4] text-[#1F453C]',
    brass: 'bg-[#F3EAD8] text-[#775C39]',
    blood: 'bg-[#F5E2E0] text-[#7A1F1F]',
    dark: 'bg-[#1C1512] text-[#E6D5B3]',
  }[tone];
  return <span className={`inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-medium capitalize ${t}`}>{children}</span>;
}

export function Avatar({ name, size = 36, tone = 'light' }: { name: string; size?: number; tone?: 'light' | 'dark' }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-medium tracking-wide ${
        tone === 'dark' ? 'bg-[#1C1512] text-[#E6D5B3]' : 'bg-[#F3EFE8] text-[#4E4740] ring-1 ring-[#E9E2D6]'
      }`}
      style={{ width: size, height: size, fontSize: size * 0.33 }}
    >
      {initials}
    </span>
  );
}

export const mad = (n: number) => `${Math.round(n).toLocaleString('en-US')} MAD`;
export const shortDate = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <div className="h-8 w-8 animate-spin rounded-full border-[1.5px] border-[#E9E2D6] border-t-[#B08D57]" />
      <p className="text-[13px] text-[#857B6E]">{label}</p>
    </div>
  );
}
