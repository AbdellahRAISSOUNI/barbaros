'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { LogOut, Menu, X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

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

/** Brand mark: a monogram in the display face inside a hairline ring. */
export function BrandMark({ size = 34, light = true }: { size?: number; light?: boolean }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full border font-display ${
        light ? 'border-[#B08D57]/60 text-[#E6D5B3]' : 'border-[#B08D57] text-[#1C1512]'
      }`}
      style={{ width: size, height: size, fontSize: size * 0.5, lineHeight: 1 }}
      aria-hidden
    >
      B
      <span className="absolute -bottom-[3px] left-1/2 h-[5px] w-[5px] -translate-x-1/2 rotate-45 bg-[#B08D57]" />
    </span>
  );
}

export function CollapsibleSidebar({ title, subtitle, sections, onCollapsedChange }: CollapsibleSidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved !== null) {
      const collapsed = JSON.parse(saved);
      setIsCollapsed(collapsed);
      onCollapsedChange?.(collapsed);
    }
  }, [onCollapsedChange]);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem('sidebar-collapsed', JSON.stringify(next));
    onCollapsedChange?.(next);
  };

  const isActive = (href: string, exactMatch?: boolean) => {
    if (exactMatch) return pathname === href;
    if (href.endsWith('/reservations') && pathname?.endsWith('/reservations/new')) return false;
    if (href.endsWith('/reservations/new')) return pathname === href;
    return pathname === href || pathname?.startsWith(href + '/');
  };

  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: '/login' });
  };

  const name = session?.user?.name || title;
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const compact = isCollapsed && !isMobileMenuOpen;

  return (
    <>
      <button
        className="lg:hidden fixed top-4 left-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-[#1C1512] text-[#F7F4EE] shadow-lg active:scale-95 transition"
        onClick={() => setIsMobileMenuOpen((v) => !v)}
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.6} /> : <Menu className="h-5 w-5" strokeWidth={1.6} />}
      </button>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-30 bg-[#1C1512]/40 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} aria-hidden="true" />
      )}

      <aside
        className={`fixed lg:sticky top-0 inset-y-0 left-0 z-40 flex h-screen flex-col bg-[#17110E] text-[#F7F4EE] transform transition-[width,transform] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] lg:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-[76px]' : 'lg:w-[248px]'} w-[280px]`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(120%_80%_at_0%_0%,rgba(176,141,87,0.18),transparent_62%)]" />

        <div className={`relative flex h-[80px] shrink-0 items-center ${compact ? 'justify-center' : 'gap-3 px-6'}`}>
          <BrandMark />
          {!compact && (
            <div className="leading-none">
              <div className="font-display text-[22px] tracking-tight text-[#F7F4EE]">{title}</div>
              <div className="mt-1.5 text-[9.5px] uppercase tracking-[0.24em] text-[#B08D57]">{subtitle}</div>
            </div>
          )}
        </div>

        <nav className="relative flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none]">
          {sections.map((section) => (
            <div key={section.title} className="mt-6 first:mt-1">
              {!compact ? (
                <div className="px-3 pb-2 text-[9.5px] font-medium uppercase tracking-[0.22em] text-[#F7F4EE]/35">{section.title}</div>
              ) : (
                <div className="mx-auto mb-2 h-px w-6 bg-white/10" />
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href, item.exactMatch);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        title={compact ? item.label : undefined}
                        className={`group relative flex items-center rounded-[10px] text-[13.5px] transition-colors duration-200 ${
                          compact ? 'h-11 justify-center' : 'h-10 gap-3 px-3'
                        } ${active ? 'bg-white/[0.07] text-[#F7F4EE]' : 'text-[#F7F4EE]/55 hover:bg-white/[0.04] hover:text-[#F7F4EE]/90'}`}
                      >
                        <span className={`absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-[#B08D57] transition-opacity ${active ? 'opacity-100' : 'opacity-0'}`} />
                        <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-[#D6BC8A]' : ''}`} strokeWidth={1.5} />
                        {!compact && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative shrink-0 border-t border-white/[0.06] p-3">
          <div className={`flex items-center rounded-xl ${compact ? 'flex-col gap-2 py-2' : 'gap-3 px-2 py-2'}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#B08D57]/15 text-[12px] font-semibold tracking-wide text-[#E6D5B3] ring-1 ring-[#B08D57]/30">
              {initials}
            </span>
            {!compact && (
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[13px] text-[#F7F4EE]">{name}</div>
                <div className="truncate text-[11px] text-[#F7F4EE]/40">{subtitle}</div>
              </div>
            )}
            <button onClick={handleSignOut} title="Sign out" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#F7F4EE]/45 transition hover:bg-white/[0.06] hover:text-[#F7F4EE]">
              <LogOut className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        <button
          className="hidden lg:flex absolute -right-3 top-[28px] z-30 h-6 w-6 items-center justify-center rounded-full border border-[#E9E2D6] bg-white text-[#4E4740] shadow-sm transition hover:text-[#1C1512]"
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen className="h-3.5 w-3.5" strokeWidth={1.6} /> : <PanelLeftClose className="h-3.5 w-3.5" strokeWidth={1.6} />}
        </button>
      </aside>
    </>
  );
}
