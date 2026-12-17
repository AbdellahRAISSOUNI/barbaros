'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';

export const ease = [0.2, 0.8, 0.2, 1] as const;

/** Short, quiet entrance: a fade with a few pixels of travel. */
export function Rise({ i = 0, className = '', children }: { i?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease, delay: i * 0.04 }}
    >
      {children}
    </motion.div>
  );
}

/** Page title: condensed, large, with an optional meta line above and a plain sentence under it. */
export function PageHeader({
  eyebrow, title, lede, actions,
}: { eyebrow?: string; title: React.ReactNode; lede?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <Rise className="mb-10 flex flex-col gap-5 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 text-[13px] text-[var(--mute)]">{eyebrow}</div>}
        <h1 className="text-[44px] leading-[0.95] text-[var(--ink)] sm:text-[60px]">{title}</h1>
        {lede && <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[var(--ink-2)]">{lede}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </Rise>
  );
}

type IconT = React.ComponentType<{ className?: string; strokeWidth?: number }>;

/** Square buttons. dark = ink, light = outline, brass = the red accent, ghost = text link. */
export function Btn({
  href, onClick, children, variant = 'dark', icon: Icon, className = '',
}: {
  href?: string; onClick?: () => void; children: React.ReactNode; variant?: 'dark' | 'light' | 'brass' | 'ghost';
  icon?: IconT; className?: string;
}) {
  const styles = {
    dark: 'bg-[var(--ink)] text-[var(--paper)] hover:bg-[#2B2824]',
    light: 'border border-[var(--ink)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]',
    brass: 'bg-[var(--red)] text-white hover:bg-[#861A16]',
    ghost: 'px-0 text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ink)]',
  }[variant];
  const cls = `inline-flex h-10 items-center gap-2 rounded-[3px] px-4 text-[14px] font-medium transition-colors ${styles} ${className}`;
  const inner = (
    <>
      {children}
      {Icon && <Icon className="h-4 w-4" strokeWidth={1.75} />}
    </>
  );
  return href ? <Link href={href} className={cls}>{inner}</Link> : <button onClick={onClick} className={cls}>{inner}</button>;
}

/** A section opened by an ink rule and a condensed heading, no box around it. */
export function Panel({
  title, kicker, action, className = '', children, pad = true,
}: { title?: React.ReactNode; kicker?: string; action?: { label: string; href: string }; className?: string; children: React.ReactNode; pad?: boolean }) {
  return (
    <section className={`min-w-0 border-t border-[var(--ink)] ${className}`}>
      {(title || action) && (
        <header className="flex items-baseline justify-between gap-4 pb-4 pt-3">
          <div className="flex items-baseline gap-3">
            {title && <h2 className="text-[22px] uppercase leading-none tracking-[0.01em] text-[var(--ink)]">{title}</h2>}
            {kicker && <span className="text-[13px] text-[var(--mute)]">{kicker}</span>}
          </div>
          {action && (
            <Link href={action.href} className="shrink-0 text-[13px] text-[var(--ink)] underline decoration-[var(--rule)] underline-offset-4 hover:decoration-[var(--ink)]">
              {action.label}
            </Link>
          )}
        </header>
      )}
      <div className={pad ? '' : ''}>{children}</div>
    </section>
  );
}

/** Figures in a ruled row. Numbers in condensed type; notes in plain small text. */
export function StatStrip({ items }: { items: { label: string; value: React.ReactNode; note?: React.ReactNode; tone?: 'up' | 'down' }[] }) {
  return (
    <div className="grid grid-cols-2 border-y border-[var(--rule)] md:grid-cols-4">
      {items.map((s, i) => (
        <div
          key={s.label}
          className={`py-4 pr-4 ${i % 2 === 1 ? 'border-l border-[var(--rule)] pl-4' : ''} ${i >= 2 ? 'border-t border-[var(--rule)] md:border-t-0' : ''} ${i === 2 ? 'md:border-l md:pl-4' : ''}`}
        >
          <div className="text-[13px] text-[var(--mute)]">{s.label}</div>
          <div className="num cond mt-1 text-[40px] font-[620] leading-none tracking-[-0.02em] text-[var(--ink)]">{s.value}</div>
          {s.note && (
            <div className={`mt-1.5 text-[12.5px] ${s.tone === 'up' ? 'text-[var(--ok)]' : s.tone === 'down' ? 'text-[var(--red)]' : 'text-[var(--mute)]'}`}>{s.note}</div>
          )}
        </div>
      ))}
    </div>
  );
}

/** Punch card: one square per visit, punched squares are solid ink, the reward square is red. */
export function Stamps({ done, total, dark = false }: { done: number; total: number; dark?: boolean }) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}>
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < done;
        const last = i === total - 1;
        return (
          <motion.span
            key={i}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.03, duration: 0.3 }}
            className={`num flex aspect-square items-end justify-start p-1.5 text-[11px] leading-none ${
              filled
                ? dark ? 'bg-[var(--paper)] text-[var(--ink)]' : 'bg-[var(--ink)] text-[var(--paper)]'
                : last
                ? 'border border-[var(--red)] text-[var(--red)]'
                : dark ? 'border border-white/25 text-white/40' : 'border border-[var(--rule)] text-[var(--faint)]'
            }`}
          >
            {last && !filled ? <><span className="hidden sm:inline">Free</span><span className="sm:hidden">{String(i + 1).padStart(2, '0')}</span></> : String(i + 1).padStart(2, '0')}
          </motion.span>
        );
      })}
    </div>
  );
}

/** Status as a small dot and words, never a coloured lozenge. */
export function Pill({ children, tone = 'neutral' }: { children: React.ReactNode; tone?: 'neutral' | 'green' | 'brass' | 'blood' | 'dark' }) {
  const dot = { neutral: 'bg-[var(--faint)]', green: 'bg-[var(--ok)]', brass: 'bg-[var(--ink)]', blood: 'bg-[var(--red)]', dark: 'bg-[var(--ink)]' }[tone];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-[var(--ink-2)] first-letter:uppercase">
      <span className={`h-[7px] w-[7px] rounded-full ${dot}`} />
      {children}
    </span>
  );
}

export function Avatar({ name, size = 32, tone = 'light' }: { name: string; size?: number; tone?: 'light' | 'dark' }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span
      className={`num inline-flex shrink-0 items-center justify-center rounded-[2px] font-semibold ${
        tone === 'dark' ? 'bg-[var(--ink)] text-[var(--paper)]' : 'bg-[#E6E1D8] text-[var(--ink-2)]'
      }`}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials}
    </span>
  );
}

export const mad = (n: number) => `${Math.round(n).toLocaleString('en-US')} MAD`;
export const shortDate = (d: string | Date) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <p className="text-[13px] text-[var(--mute)]">{label}…</p>
    </div>
  );
}
