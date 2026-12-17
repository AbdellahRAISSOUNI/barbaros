'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Gift } from 'lucide-react';

export const ease = [0.22, 1, 0.36, 1] as const;

export function Rise({ i = 0, className = '', children }: { i?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease, delay: i * 0.05 }}
    >
      {children}
    </motion.div>
  );
}

export function PageHeader({
  eyebrow, title, lede, actions,
}: { eyebrow?: string; title: React.ReactNode; lede?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <Rise className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-[13px] font-extrabold uppercase tracking-[0.08em] text-[var(--leaf)]">{eyebrow}</div>}
        <h1 className="text-[30px] leading-[1.08] text-[var(--ink)] sm:text-[36px]">{title}</h1>
        {lede && <p className="mt-2 max-w-xl text-[16px] font-semibold leading-relaxed text-[var(--ink-2)]">{lede}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </Rise>
  );
}

type IconT = React.ComponentType<{ className?: string; strokeWidth?: number }>;

/** Tactile buttons: each sits on a solid darker edge and sinks into it when pressed. */
export function Btn({
  href, onClick, children, variant = 'dark', icon: Icon, className = '', size = 'md',
}: {
  href?: string; onClick?: () => void; children: React.ReactNode; variant?: 'dark' | 'light' | 'brass' | 'ghost' | 'leaf' | 'sun';
  icon?: IconT; className?: string; size?: 'sm' | 'md' | 'lg';
}) {
  const v = {
    dark: ['bg-[var(--forest)] text-white', 'var(--forest-dark)'],
    leaf: ['bg-[var(--leaf)] text-white', 'var(--leaf-dark)'],
    brass: ['bg-[var(--clay)] text-white', 'var(--clay-dark)'],
    sun: ['bg-[var(--sun)] text-[#4A3307]', 'var(--sun-dark)'],
    light: ['border-2 border-[var(--rule)] bg-white text-[var(--forest)]', 'var(--rule)'],
    ghost: ['text-[var(--leaf-dark)]', 'transparent'],
  }[variant];
  const sz = { sm: 'h-9 px-3.5 text-[13.5px] rounded-[12px]', md: 'h-11 px-5 text-[15px] rounded-[14px]', lg: 'h-[52px] px-6 text-[16px] rounded-[16px]' }[size];
  const cls = `${variant === 'ghost' ? '' : 'chunky'} inline-flex select-none items-center justify-center gap-2 font-extrabold ${sz} ${v[0]} ${className}`;
  const style = { ['--edge' as any]: v[1] } as React.CSSProperties;
  const inner = (
    <>
      {Icon && <Icon className="h-[18px] w-[18px]" strokeWidth={2.4} />}
      {children}
    </>
  );
  return href ? <Link href={href} className={cls} style={style}>{inner}</Link> : <button onClick={onClick} className={cls} style={style}>{inner}</button>;
}

export function Panel({
  title, kicker, action, className = '', children, pad = true,
}: { title?: React.ReactNode; kicker?: string; action?: { label: string; href: string }; className?: string; children: React.ReactNode; pad?: boolean }) {
  return (
    <section className={`card min-w-0 ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-6">
          <div className="min-w-0">
            {title && <h2 className="text-[19px] leading-tight text-[var(--ink)]">{title}</h2>}
            {kicker && <div className="mt-0.5 text-[13.5px] font-semibold text-[var(--mute)]">{kicker}</div>}
          </div>
          {action && (
            <Link href={action.href} className="group inline-flex shrink-0 items-center gap-1 text-[13px] font-extrabold uppercase tracking-[0.06em] text-[var(--leaf)] hover:text-[var(--leaf-dark)]">
              {action.label}
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" strokeWidth={2} />
            </Link>
          )}
        </header>
      )}
      <div className={`flex-1 ${pad ? 'flex flex-col px-5 pb-5 sm:px-6' : ''}`}>{children}</div>
    </section>
  );
}

const statTints = ['var(--leaf-tint)', 'var(--clay-tint)', 'var(--sun-tint)', '#E6EEF0'];
const statInk = ['var(--leaf-dark)', 'var(--clay-dark)', 'var(--sun-dark)', '#3A5751'];

export function StatStrip({ items }: { items: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: 'up' | 'down'; icon?: IconT }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {items.map((s, i) => {
        const I = s.icon;
        return (
          <div key={s.label} className="tile p-4 sm:p-5">
            <div className="flex items-center gap-2.5">
              {I && (
                <span className="flex h-9 w-9 items-center justify-center rounded-[11px]" style={{ background: statTints[i % 4], color: statInk[i % 4] }}>
                  <I className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </span>
              )}
              <span className="text-[13.5px] font-bold text-[var(--mute)]">{s.label}</span>
            </div>
            <div className="num mt-3 text-[30px] font-black leading-none tracking-[-0.02em] text-[var(--ink)] sm:text-[34px]">{s.value}</div>
            {s.note && (
              <div className={`mt-2 text-[13px] font-bold ${s.tone === 'up' ? 'text-[var(--leaf)]' : s.tone === 'down' ? 'text-[#A85033]' : 'text-[var(--mute)]'}`}>{s.note}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/** Punch holes on the member card: cream when punched, terracotta ring for the free one. */
export function Stamps({ done, total, dark = false }: { done: number; total: number; dark?: boolean }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < done;
        const last = i === total - 1;
        return (
          <motion.span
            key={i}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.25 + i * 0.04, duration: 0.4, ease }}
            className={`num flex aspect-square items-center justify-center rounded-full text-[11px] font-semibold ${
              filled
                ? dark ? 'bg-[#F3EADB] text-[var(--forest)]' : 'bg-[var(--forest)] text-white'
                : last
                ? 'bg-[var(--clay)] text-white'
                : dark ? 'border border-dashed border-white/30 text-white/50' : 'border border-dashed border-[var(--faint)] text-[var(--mute)]'
            }`}
          >
            {filled ? <Check className="h-[45%] w-[45%]" strokeWidth={2.6} /> : last ? <Gift className="h-[45%] w-[45%]" strokeWidth={2} /> : i + 1}
          </motion.span>
        );
      })}
    </div>
  );
}

export function Pill({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'green' | 'brass' | 'blood' | 'dark' }) {
  const t = {
    neutral: 'bg-[#F1EDE6] text-[var(--ink-2)]',
    green: 'bg-[var(--leaf-tint)] text-[var(--leaf-dark)]',
    brass: 'bg-[var(--sun-tint)] text-[#8A5E12]',
    blood: 'bg-[var(--clay-tint)] text-[#8A402B]',
    dark: 'bg-[var(--forest)] text-white',
  }[tone];
  return <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-[12px] font-extrabold first-letter:uppercase ${t}`}>{children}</span>;
}

const avatarTones = [
  ['#E4EEE9', '#1F4A3E'], ['#F7E6DC', '#8A402B'], ['#F8F0D8', '#765B21'], ['#E9EEF0', '#3A5751'], ['#EDE4D3', '#5C574F'],
];

export function Avatar({ name, size = 36, tone = 'light' }: { name: string; size?: number; tone?: 'light' | 'dark' }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const [bg, fg] = tone === 'dark' ? ['#1F4A3E', '#F3EADB'] : avatarTones[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % avatarTones.length];
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full font-extrabold" style={{ width: size, height: size, fontSize: size * 0.36, background: bg, color: fg }}>
      {initials}
    </span>
  );
}

export const mad = (n: number) => `${Math.round(n).toLocaleString('en-US')} MAD`;
export const shortDate = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-[var(--forest-tint)] border-t-[var(--forest)]" />
      <p className="text-[13px] text-[var(--mute)]">{label}</p>
    </div>
  );
}
