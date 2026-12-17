'use client';

import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Seal } from '@/components/dash/brand';

export const C = {
  green: '#1B3B36',
  greenDeep: '#10241F',
  oxblood: '#8B2635',
  champagne: '#C9A66A',
  cream: '#F3E7CF',
  ink: '#1D1D1F',
  mute: '#6E6E73',
  page: '#F5F5F7',
};

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades and lifts its children in once they scroll into view. */
export function In({ children, d = 0, y = 18, className = '' }: { children: ReactNode; d?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: d, ease }}
    >
      {children}
    </motion.div>
  );
}

const LINKS = [
  { href: '/#menu', label: 'Menu' },
  { href: '/#carnet', label: 'The carnet' },
  { href: '/#chair', label: 'The chair' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/#visit', label: 'Visit' },
];

export function SiteNav({ dark = false }: { dark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const solid = scrolled || open;
  const light = dark && !solid;
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className="transition-[background,box-shadow] duration-500"
        style={{
          background: solid ? 'rgba(245,245,247,.78)' : 'transparent',
          backdropFilter: solid ? 'saturate(180%) blur(20px)' : 'none',
          WebkitBackdropFilter: solid ? 'saturate(180%) blur(20px)' : 'none',
          boxShadow: solid ? '0 .5px 0 rgba(0,0,0,.1)' : 'none',
        }}
      >
        <nav className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-5 md:h-[60px] md:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Barbaros home">
            <Seal size={30} color={light ? C.cream : C.oxblood} />
            <span className="brand-serif text-[21px] italic leading-none" style={{ color: light ? C.cream : '#2D1B14', fontWeight: 500 }}>
              Barbaros
            </span>
          </Link>
          <div className="hidden items-center gap-7 md:flex">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="text-[13px] transition-opacity hover:opacity-60" style={{ color: light ? 'rgba(243,231,207,.86)' : C.ink }}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden rounded-full px-3.5 py-1.5 text-[13px] transition-opacity hover:opacity-60 sm:block" style={{ color: light ? C.cream : C.ink }}>
              Sign in
            </Link>
            <Link href="/reservations/new" className="rounded-full px-4 py-[7px] text-[13px] font-medium text-white shadow-sm transition-transform active:scale-[.97]" style={{ background: `linear-gradient(180deg, #275247, ${C.green})` }}>
              Book a sitting
            </Link>
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="relative -mr-1.5 ml-1 grid h-10 w-10 place-items-center md:hidden"
            >
              {[0, 1].map((i) => (
                <motion.span
                  key={i}
                  className="absolute h-[1.5px] w-[18px] rounded-full"
                  style={{ background: light ? C.cream : C.ink }}
                  animate={open ? { rotate: i ? -45 : 45, y: 0 } : { rotate: 0, y: i ? 3.5 : -3.5 }}
                  transition={{ duration: 0.35, ease }}
                />
              ))}
            </button>
          </div>
        </nav>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease }}
            className="md:hidden"
            style={{ background: 'rgba(245,245,247,.94)', backdropFilter: 'saturate(180%) blur(20px)', WebkitBackdropFilter: 'saturate(180%) blur(20px)' }}
          >
            <div className="px-5 pb-6 pt-2">
              {LINKS.map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i, ease }}>
                  <Link href={l.href} onClick={() => setOpen(false)} className="block border-b border-black/[.08] py-3.5 text-[22px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              <Link href="/login" onClick={() => setOpen(false)} className="mt-4 block text-[15px] text-[#6E6E73]">
                Sign in to your carnet
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-black/[.08] bg-[#F5F5F7]">
      <div className="mx-auto max-w-[1120px] px-5 py-12 md:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-[280px]">
            <div className="flex items-center gap-2.5">
              <Seal size={34} color={C.oxblood} />
              <span className="brand-serif text-[22px] italic" style={{ color: '#2D1B14', fontWeight: 500 }}>Barbaros</span>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#6E6E73]">Maison de barbier since 1995. Cuts, shaves and a carnet that remembers every sitting.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-14 gap-y-2 text-[13px] sm:grid-cols-3">
            {[
              ['Book a sitting', '/reservations/new'],
              ['Gallery', '/gallery'],
              ['Sign in', '/login'],
              ['The menu', '/#menu'],
              ['The carnet', '/#carnet'],
              ['Join', '/register'],
            ].map(([l, h]) => (
              <Link key={l} href={h} className="py-1 text-[#1D1D1F] hover:opacity-60">{l}</Link>
            ))}
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-black/[.08] pt-5 text-[12px] text-[#6E6E73] sm:flex-row">
          <span>© 2026 Barbaros. All rights reserved.</span>
          <span>Open Monday to Saturday 09:00 to 20:00, Sunday until 14:00</span>
        </div>
      </div>
    </footer>
  );
}

/** A small iOS-style frosted chip that sits on a photo. */
export function Glass({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl text-[#1D1D1F] ${className}`}
      style={{ background: 'rgba(255,255,255,.72)', backdropFilter: 'saturate(180%) blur(20px)', WebkitBackdropFilter: 'saturate(180%) blur(20px)', boxShadow: '0 0 0 .5px rgba(255,255,255,.5), 0 12px 30px -12px rgba(0,0,0,.35)' }}
    >
      {children}
    </div>
  );
}
