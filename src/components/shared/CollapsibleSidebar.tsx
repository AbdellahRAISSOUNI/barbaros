'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { LogOut, Menu, X } from 'lucide-react';

interface NavigationItem {
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  exactMatch?: boolean;
}
interface NavigationSection { title: string; items: NavigationItem[] }
interface CollapsibleSidebarProps {
  title: string;
  subtitle: string;
  sections: NavigationSection[];
  onCollapsedChange?: (collapsed: boolean) => void;
}

/** The mark: a terracotta arch, the shape of the shop's doorway, with a B cut into it. */
export function BrandMark({ size = 32, light = true }: { size?: number; light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="Barbaros">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <path d="M4 30V14C4 7.4 9.4 2 16 2s12 5.4 12 12v16H4z" fill="#C2643F" />
        <path d="M8 30V15c0-4.4 3.6-8 8-8s8 3.6 8 8v15" fill="none" stroke="#F3EADB" strokeOpacity=".35" strokeWidth="1" />
        <text x="16" y="25" textAnchor="middle" fontSize="15" fontWeight="700" fill="#F3EADB" fontFamily="var(--font-dash), sans-serif">B</text>
      </svg>
      <span className="text-[18px] font-semibold tracking-[-0.02em]" style={{ color: light ? '#F3EADB' : 'var(--ink)' }}>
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
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  const panel = (
    <>
      <div className="flex h-[76px] shrink-0 items-center px-6">
        <BrandMark />
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none]">
        {sections.map((section) => (
          <div key={section.title} className="mt-5 first:mt-1">
            <div className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#E9E4D8]/35">{section.title}</div>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exactMatch);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex h-9 items-center gap-3 rounded-[9px] px-3 text-[14px] font-medium transition-colors ${
                        active ? 'bg-white/[0.09] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,.06)]' : 'text-[#E9E4D8]/60 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      <Icon className={`h-[19px] w-[19px] shrink-0 ${active ? 'text-[var(--clay)]' : ''}`} strokeWidth={2.2} />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="m-3 flex items-center gap-3 rounded-[12px] bg-white/[0.06] p-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E9D49A] text-[12px] font-semibold text-[#1F4A3E]">{initials}</span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13.5px] font-medium text-[#F3EADB]">{name}</div>
          <div className="truncate text-[12px] text-[#F3EADB]/50">{subtitle}</div>
        </div>
        <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} title="Sign out" className="flex h-8 w-8 items-center justify-center rounded-[8px] text-[#F3EADB]/55 hover:bg-white/[0.08] hover:text-[#F3EADB]">
          <LogOut className="h-4 w-4" strokeWidth={1.7} />
        </button>
      </div>
    </>
  );

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--rule)] bg-[var(--paper)]/95 px-4 backdrop-blur lg:hidden">
        <BrandMark size={28} light={false} />
        <button onClick={() => setOpen((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--rule)] bg-white text-[var(--ink)]" aria-label="Menu">
          {open ? <X className="h-5 w-5" strokeWidth={1.7} /> : <Menu className="h-5 w-5" strokeWidth={1.7} />}
        </button>
      </div>
      {open && <div className="fixed inset-0 z-40 bg-[#1F2622]/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-[#132A23] transition-transform border-r border-black/20 duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-[248px] lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        {panel}
      </aside>
    </>
  );
}
