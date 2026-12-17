'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';

interface NavigationItem {
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  exactMatch?: boolean;
}

interface NavigationSection {
  title: string;
  items: NavigationItem[];
}

interface CollapsibleSidebarProps {
  title: string;
  subtitle: string;
  sections: NavigationSection[];
  onCollapsedChange?: (collapsed: boolean) => void;
}

/** The wordmark: condensed capitals with a red bar, like a shop sign painted on glass. */
export function BrandMark({ size = 26, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="Barbaros">
      <span className="block h-[0.9em] w-[5px] bg-[var(--red)]" style={{ fontSize: size }} />
      <span
        className={`xcond font-[800] uppercase leading-none tracking-[0.02em] ${light ? 'text-[var(--paper)]' : 'text-[var(--ink)]'}`}
        style={{ fontSize: size, fontFamily: 'var(--font-dash)' }}
      >
        Barbaros
      </span>
    </span>
  );
}

export function CollapsibleSidebar({ subtitle, sections, onCollapsedChange }: CollapsibleSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  useEffect(() => { onCollapsedChange?.(false); }, [onCollapsedChange]);
  useEffect(() => { setOpen(false); }, [pathname]);

  const isActive = (href: string, exactMatch?: boolean) => {
    if (exactMatch) return pathname === href;
    if (href.endsWith('/reservations') && pathname?.endsWith('/reservations/new')) return false;
    if (href.endsWith('/reservations/new')) return pathname === href;
    return pathname === href || pathname?.startsWith(href + '/');
  };

  const name = session?.user?.name || subtitle;

  const nav = (
    <nav className="flex-1 overflow-y-auto px-6 pb-6 [scrollbar-width:none]">
      {sections.map((section) => (
        <div key={section.title} className="mt-7 first:mt-2">
          <div className="pb-2 text-[12px] text-[var(--mute)]">{section.title}</div>
          <ul>
            {section.items.map((item) => {
              const active = isActive(item.href, item.exactMatch);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`relative -ml-6 flex h-9 items-center pl-6 text-[15px] transition-colors ${
                      active ? 'font-[600] text-[var(--ink)]' : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {active && <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[var(--red)]" />}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const foot = (
    <div className="shrink-0 border-t border-[var(--rule)] px-6 py-4">
      <div className="truncate text-[14px] font-[600] text-[var(--ink)]">{name}</div>
      <div className="mt-0.5 flex items-center justify-between text-[13px] text-[var(--mute)]">
        <span>{subtitle}</span>
        <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} className="underline decoration-[var(--rule)] underline-offset-4 hover:text-[var(--ink)]">
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Phone: a plain top bar with the wordmark and a Menu text button. */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--rule)] bg-[var(--paper)] px-4 lg:hidden">
        <BrandMark size={22} />
        <button onClick={() => setOpen((v) => !v)} className="h-9 px-1 text-[14px] font-medium text-[var(--ink)]" aria-expanded={open}>
          {open ? 'Close' : 'Menu'}
        </button>
      </div>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-14 z-40 flex flex-col bg-[var(--paper)] lg:hidden">
          {nav}
          {foot}
        </div>
      )}

      <aside className="sticky top-0 hidden h-screen w-[240px] flex-col border-r border-[var(--rule)] bg-[var(--paper)] lg:flex">
        <div className="flex h-[72px] shrink-0 items-center px-6">
          <BrandMark />
        </div>
        {nav}
        {foot}
      </aside>
    </>
  );
}
