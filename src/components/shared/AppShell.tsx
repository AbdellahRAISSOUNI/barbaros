'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import * as Tooltip from '@radix-ui/react-tooltip';
import * as Avatar from '@radix-ui/react-avatar';
import {
  HouseIcon, CalendarCheckIcon, CalendarPlusIcon, QrCodeIcon, GiftIcon, ClockCounterClockwiseIcon, UserCircleIcon,
  SquaresFourIcon, ScanIcon, UsersIcon, UserGearIcon, TrophyIcon, MedalIcon, ScissorsIcon, ChartLineUpIcon, GearSixIcon,
  MagnifyingGlassIcon, BellIcon, PlusIcon, CaretUpDownIcon, SignOutIcon, DotsThreeOutlineIcon, CalendarBlankIcon,
  QuestionIcon, CaretRightIcon,
} from '@phosphor-icons/react';
import type { Icon } from '@phosphor-icons/react';
import { Seal, Wordmark } from '@/components/dash/brand';

export type Role = 'admin' | 'barber' | 'client';
type Item = { href: string; label: string; icon: Icon; exact?: boolean; badge?: 'requests' | 'today' };
type Section = { title: string; items: Item[] };

/* ------------------------------------------------------------------ navigation */

const NAV: Record<Role, { sections: Section[]; tabs: Item[]; action: { href: string; label: string }; search: string }> = {
  admin: {
    search: 'Search clients, bookings, barbers',
    action: { href: '/admin/reservations', label: 'New booking' },
    sections: [
      { title: 'Today', items: [
        { href: '/admin', label: 'Overview', icon: SquaresFourIcon, exact: true },
        { href: '/admin/reservations', label: 'Bookings', icon: CalendarCheckIcon, badge: 'requests' },
        { href: '/admin/scanner', label: 'Check-in', icon: ScanIcon },
      ] },
      { title: 'People', items: [
        { href: '/admin/clients', label: 'Clients', icon: UsersIcon },
        { href: '/admin/barbers', label: 'Barbers', icon: UserGearIcon },
        { href: '/admin/leaderboard', label: 'The bench', icon: TrophyIcon },
      ] },
      { title: 'Loyalty', items: [
        { href: '/admin/rewards', label: 'Client rewards', icon: GiftIcon },
        { href: '/admin/barber-rewards', label: 'Barber milestones', icon: MedalIcon },
      ] },
      { title: 'House', items: [
        { href: '/admin/services', label: 'Services', icon: ScissorsIcon },
        { href: '/admin/history', label: 'Visit records', icon: ClockCounterClockwiseIcon },
        { href: '/admin/reports', label: 'Reports', icon: ChartLineUpIcon },
        { href: '/admin/settings', label: 'Settings', icon: GearSixIcon },
      ] },
    ],
    tabs: [
      { href: '/admin', label: 'Today', icon: SquaresFourIcon, exact: true },
      { href: '/admin/reservations', label: 'Bookings', icon: CalendarCheckIcon, badge: 'requests' },
      { href: '/admin/scanner', label: 'Check-in', icon: ScanIcon },
      { href: '/admin/clients', label: 'Clients', icon: UsersIcon },
    ],
  },
  barber: {
    search: 'Search your clients',
    action: { href: '/barber/scanner', label: 'Check in' },
    sections: [
      { title: 'Your chair', items: [
        { href: '/barber', label: 'Today', icon: HouseIcon, exact: true },
        { href: '/barber/scanner', label: 'Check in a client', icon: ScanIcon },
        { href: '/barber/history', label: 'My sittings', icon: ClockCounterClockwiseIcon },
      ] },
      { title: 'You', items: [
        { href: '/barber/achievements', label: 'Milestones', icon: MedalIcon },
        { href: '/barber/profile', label: 'Profile', icon: UserCircleIcon },
      ] },
    ],
    tabs: [
      { href: '/barber', label: 'Today', icon: HouseIcon, exact: true },
      { href: '/barber/scanner', label: 'Check in', icon: ScanIcon },
      { href: '/barber/history', label: 'Sittings', icon: ClockCounterClockwiseIcon },
      { href: '/barber/achievements', label: 'Milestones', icon: MedalIcon },
    ],
  },
  client: {
    search: 'Find a service or a barber',
    action: { href: '/client/reservations/new', label: 'Book a sitting' },
    sections: [
      { title: 'Your chair', items: [
        { href: '/client', label: 'Overview', icon: HouseIcon, exact: true },
        { href: '/client/reservations', label: 'Appointments', icon: CalendarCheckIcon },
      ] },
      { title: 'Your carnet', items: [
        { href: '/client/qrcode', label: 'Member card', icon: QrCodeIcon },
        { href: '/client/rewards', label: 'On the house', icon: GiftIcon },
        { href: '/client/history', label: 'The ledger', icon: ClockCounterClockwiseIcon },
      ] },
      { title: 'Account', items: [{ href: '/client/profile', label: 'Profile', icon: UserCircleIcon }] },
    ],
    tabs: [
      { href: '/client', label: 'Home', icon: HouseIcon, exact: true },
      { href: '/client/reservations/new', label: 'Book', icon: CalendarPlusIcon },
      { href: '/client/qrcode', label: 'Card', icon: QrCodeIcon },
      { href: '/client/rewards', label: 'Rewards', icon: GiftIcon },
    ],
  },
};

const TITLES: Record<string, string> = {
  admin: 'Overview', reservations: 'Bookings', scanner: 'Check-in', clients: 'Clients', barbers: 'Barbers',
  leaderboard: 'The bench', rewards: 'Rewards', 'barber-rewards': 'Barber milestones', services: 'Services',
  history: 'History', reports: 'Reports', settings: 'Settings', barber: 'Today', achievements: 'Milestones',
  client: 'Overview', qrcode: 'Member card', new: 'Book a sitting', profile: 'Profile',
};
const ROLE_WORD: Record<Role, string> = { admin: 'Owner', barber: 'Barber', client: 'Member' };

function useActive() {
  const pathname = usePathname() || '';
  return (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    if (href.endsWith('/reservations') && pathname.endsWith('/reservations/new')) return false;
    if (href.endsWith('/reservations/new')) return pathname === href;
    return pathname === href || pathname.startsWith(href + '/');
  };
}

/** Live counts for the nav: requests waiting, sittings today. */
function useCounts(role: Role) {
  const [c, setC] = useState<{ requests: number; today: number }>({ requests: 0, today: 0 });
  useEffect(() => {
    if (role !== 'admin') return;
    fetch('/api/reservations?limit=30').then((r) => r.json()).then((d) => {
      const list: any[] = d?.reservations || [];
      const t = new Date().toISOString().slice(0, 10);
      setC({
        requests: list.filter((b) => b.status === 'pending' && b.preferredDate >= t).length,
        today: list.filter((b) => b.preferredDate === t && b.status !== 'cancelled').length,
      });
    }).catch(() => {});
  }, [role]);
  return c;
}

function initialsOf(name: string) {
  return name.split(' ').map((p) => p[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

function Face({ name, size = 34, tone = 'light' }: { name: string; size?: number; tone?: 'light' | 'dark' }) {
  return (
    <Avatar.Root className="relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full" style={{ width: size, height: size }}>
      <Avatar.Fallback
        className={`flex h-full w-full items-center justify-center font-semibold ${tone === 'light' ? 'bg-[linear-gradient(140deg,#E9D6AE,#C9A66A)] text-[#2D1B14]' : 'bg-[linear-gradient(140deg,#2E5A4D,#1B3B36)] text-[#F4EEE4]'}`}
        style={{ fontSize: size * 0.36, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.35), inset 0 -6px 10px -6px rgba(45,27,20,.35)' }}
      >
        {initialsOf(name)}
      </Avatar.Fallback>
    </Avatar.Root>
  );
}

function Kbd({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <kbd className={`inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[6px] px-1.5 font-sans text-[11px] font-medium ${dark ? 'bg-white/[0.08] text-[#F4EEE4]/60 shadow-[inset_0_-1px_0_rgba(0,0,0,.35)]' : 'border border-[var(--rule)] bg-[var(--sheet)] text-[var(--mute)] shadow-[0_1px_0_var(--rule)]'}`}>
      {children}
    </kbd>
  );
}

function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip.Root delayDuration={250}>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={8} className="z-[80] rounded-[8px] bg-[#10251F] px-2.5 py-1.5 text-[12px] font-medium text-[#F4EEE4] shadow-lg">
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

/* ------------------------------------------------------------------ account menu */

function AccountMenu({ role, name, children, side = 'top' }: { role: Role; name: string; children: React.ReactNode; side?: 'top' | 'bottom' }) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger asChild>{children}</Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content side={side} align={side === 'top' ? 'start' : 'end'} sideOffset={10}
          className="z-[80] w-[236px] overflow-hidden rounded-[16px] border border-[#E5DACB] bg-[#FFFCF7] p-1.5 text-[#2D1B14] shadow-[0_24px_48px_-20px_rgba(45,27,20,.45)]">
          <div className="flex items-center gap-3 px-2.5 pb-3 pt-2">
            <Face name={name} size={36} />
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[14px] font-semibold">{name}</div>
              <div className="text-[12px] text-[#7D6C62]">{ROLE_WORD[role]} · Barbaros</div>
            </div>
          </div>
          <div className="mx-1 h-px bg-[#EFE7DB]" />
          {[
            { href: `/${role}/profile`, label: 'Profile', icon: UserCircleIcon },
            ...(role === 'admin' ? [{ href: '/admin/settings', label: 'Shop settings', icon: GearSixIcon }] : []),
          ].map((i) => (
            <Dropdown.Item key={i.href} asChild>
              <Link href={i.href} className="mt-1 flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px] outline-none data-[highlighted]:bg-[#F4EEE4]">
                <i.icon size={17} weight="regular" className="text-[#7D6C62]" /> {i.label}
              </Link>
            </Dropdown.Item>
          ))}
          <Dropdown.Item onSelect={() => signOut({ redirect: true, callbackUrl: '/login' })}
            className="mt-0.5 flex h-9 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-[13.5px] text-[#8B2635] outline-none data-[highlighted]:bg-[#F4E3E3]">
            <SignOutIcon size={17} /> Sign out
          </Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}

/* ------------------------------------------------------------------ sidebar */

function ShopCard({ role, counts }: { role: Role; counts: { requests: number; today: number } }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { const d = new Date(); setNow(d.getHours() * 60 + d.getMinutes()); }, []);
  const open = 9 * 60, close = 20 * 60;
  const p = now == null ? 0 : Math.min(Math.max((now - open) / (close - open), 0), 1);
  const isOpen = now != null && now >= open && now < close;
  const sub = role === 'admin'
    ? `${counts.today} sittings booked today`
    : role === 'barber' ? 'Your chair is set for today' : 'Walk-ins welcome until 19:30';
  return (
    <div className="relative mx-3 mt-2 overflow-hidden rounded-[16px] bg-[radial-gradient(120%_90%_at_0%_0%,rgba(217,195,154,.16),transparent_60%),linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03))] p-3.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,.08)]">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-[12.5px] font-medium text-[#F4EEE4]">
          <span className="relative flex h-2 w-2">
            {isOpen && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7FC4A0] opacity-60" />}
            <span className={`relative inline-flex h-2 w-2 rounded-full ${isOpen ? 'bg-[#7FC4A0]' : 'bg-[#C9A66A]'}`} />
          </span>
          {isOpen ? 'Open now' : 'Closed'}
        </span>
        <span className="text-[12px] tabular-nums text-[#F4EEE4]/60">09:00 – 20:00</span>
      </div>
      <div className="relative mt-3 h-[3px] rounded-full bg-white/[0.12]">
        <div className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,#B8955A,#E8D5AC)]" style={{ width: `${Math.max(p * 100, 3)}%` }} />
        <span className="absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F3E4C2] shadow-[0_0_0_3px_rgba(243,228,194,.18)]" style={{ left: `${Math.max(p * 100, 3)}%` }} />
      </div>
      <div className="mt-2 flex justify-between text-[12px] tabular-nums text-[#F4EEE4]/70"><span>{now == null ? '' : `Now ${String(Math.floor(now / 60)).padStart(2, '0')}:${String(now % 60).padStart(2, '0')}`}</span><span>{isOpen ? 'Closes 20:00' : 'Opens 09:00'}</span></div>
      <div className="mt-2.5 border-t border-white/[0.08] pt-2.5 text-[12.5px] text-[#F4EEE4]/75">{sub}</div>
    </div>
  );
}

function Sidebar({ role }: { role: Role }) {
  const { data: session } = useSession();
  const isActive = useActive();
  const counts = useCounts(role);
  const name = session?.user?.name || ROLE_WORD[role];
  const nav = NAV[role];

  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col text-[#F4EEE4] lg:flex">
      {/* house */}
      <div className="flex h-[72px] shrink-0 items-center gap-3 px-5">
        <Seal size={38} ink="#D9C39A" />
        <div className="min-w-0 leading-none">
          <Wordmark light size={19} date={false} />
          <div className="mt-1.5 text-[11.5px] font-medium tracking-[0.04em] text-[#F4EEE4]/60">Maison de barbier</div>
        </div>
      </div>

      {/* nav */}
      <LayoutGroup id={`side-${role}`}>
        <nav className="min-h-0 shrink overflow-y-auto px-3 pb-2 [scrollbar-width:none]">
          {nav.sections.map((section) => (
            <div key={section.title} className="mt-4 first:mt-1">
              <div className="flex items-center gap-2 px-3 pb-1.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#DCC79F]">
                {section.title}
                <span className="h-px flex-1 bg-gradient-to-r from-[#C9A66A]/20 to-transparent" />
              </div>
              <ul className="space-y-[3px]">
                {section.items.map((item) => {
                  const active = isActive(item.href, item.exact);
                  const n = item.badge ? counts[item.badge] : 0;
                  return (
                    <li key={item.href}>
                      <Link href={item.href} className={`group relative flex h-9 items-center gap-3 rounded-[11px] px-3 text-[13.5px] transition-colors ${active ? 'text-[#10251F]' : 'text-[#F4EEE4]/78 hover:bg-white/[0.05] hover:text-[#F4EEE4]'}`}>
                        {active && (
                          <motion.span layoutId="side-active" transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                            className="absolute inset-0 rounded-[11px] bg-[linear-gradient(180deg,#FBF6EC,#EFE6D5)] shadow-[0_1px_0_rgba(255,255,255,.8)_inset,0_8px_18px_-10px_rgba(0,0,0,.6)]" />
                        )}
                        <item.icon size={19} weight={active ? 'duotone' : 'regular'} className={`relative shrink-0 ${active ? 'text-[#8B2635]' : 'text-[#F4EEE4]/65 group-hover:text-[#F4EEE4]/90'}`} />
                        <span className={`relative flex-1 truncate ${active ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
                        {n > 0 && (
                          <span className={`relative min-w-[22px] rounded-full px-1.5 py-[2px] text-center text-[11px] font-semibold tabular-nums ${active ? 'bg-[#8B2635] text-white' : 'bg-[#8B2635]/90 text-white shadow-[0_0_0_3px_rgba(16,37,31,1)]'}`}>{n}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </LayoutGroup>

      <ShopCard role={role} counts={counts} />
      <div className="flex-1" />

      {/* profile */}
      <div className="border-t border-white/[0.07] p-3">
        <AccountMenu role={role} name={name}>
          <button className="flex w-full items-center gap-3 rounded-[12px] p-2 text-left outline-none transition hover:bg-white/[0.06] data-[state=open]:bg-white/[0.08]">
            <Face name={name} size={36} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-[13.5px] font-semibold text-[#F4EEE4]">{name}</div>
              <div className="truncate text-[12px] text-[#F4EEE4]/65">{ROLE_WORD[role]} · Barbaros</div>
            </div>
            <CaretUpDownIcon size={16} className="text-[#F4EEE4]/40" />
          </button>
        </AccountMenu>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ top bars */

function TopBar({ role }: { role: Role }) {
  const { data: session } = useSession();
  const pathname = usePathname() || '';
  const [today, setToday] = useState('');
  useEffect(() => { setToday(new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })); }, []);
  const parts = pathname.split('/').filter(Boolean);
  const here = TITLES[parts[parts.length - 1]] || 'Overview';
  const name = session?.user?.name || ROLE_WORD[role];
  const nav = NAV[role];

  return (
    <header className="sticky top-0 z-30 hidden h-[64px] items-center gap-4 border-b border-[var(--rule)]/80 bg-[var(--paper)]/80 px-8 backdrop-blur-xl backdrop-saturate-150 lg:flex">
      <div className="flex min-w-0 items-center gap-2 text-[13.5px]">
        <span className="text-[var(--mute)]">{ROLE_WORD[role] === 'Member' ? 'Your chair' : 'Barbaros'}</span>
        <CaretRightIcon size={12} weight="bold" className="text-[var(--faint)]" />
        <span className="truncate font-semibold text-[var(--ink)]">{here}</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <label className="group hidden h-9 w-[300px] cursor-text items-center gap-2 rounded-[11px] border border-[var(--rule)] bg-[var(--sheet)] pl-3 pr-1.5 text-[13px] shadow-[0_1px_2px_rgba(45,27,20,.04)] transition focus-within:border-[#C9A66A] focus-within:ring-4 focus-within:ring-[#C9A66A]/15 xl:flex">
          <MagnifyingGlassIcon size={15} weight="bold" className="text-[var(--faint)]" />
          <input placeholder={nav.search} className="min-w-0 flex-1 bg-transparent text-[var(--ink)] outline-none placeholder:text-[var(--faint)]" />
          <span className="flex gap-1"><Kbd>⌘</Kbd><Kbd>K</Kbd></span>
        </label>

        {today && (
          <span className="hidden h-9 items-center gap-2 rounded-[11px] border border-[var(--rule)] bg-[var(--sheet)] px-3 text-[13px] font-medium text-[var(--ink-2)] shadow-[0_1px_2px_rgba(45,27,20,.04)] md:inline-flex">
            <CalendarBlankIcon size={15} className="text-[var(--clay)]" /> {today}
          </span>
        )}

        <Tip label="Help and shortcuts">
          <button className="flex h-9 w-9 items-center justify-center rounded-[11px] text-[var(--ink-2)] transition hover:bg-[var(--rule-2)]" aria-label="Help">
            <QuestionIcon size={19} />
          </button>
        </Tip>
        <Tip label="Notifications">
          <button className="relative flex h-9 w-9 items-center justify-center rounded-[11px] text-[var(--ink-2)] transition hover:bg-[var(--rule-2)]" aria-label="Notifications">
            <BellIcon size={19} />
            <span className="absolute right-[9px] top-[8px] h-[7px] w-[7px] rounded-full bg-[var(--clay)] ring-2 ring-[var(--paper)]" />
          </button>
        </Tip>

        <span className="mx-1 h-5 w-px bg-[var(--rule)]" />

        <Link href={nav.action.href}
          className="inline-flex h-9 items-center gap-1.5 rounded-[11px] bg-[radial-gradient(120%_120%_at_30%_0%,#3A6B5F_0%,#1E4139_55%,#132B25_100%)] pl-3 pr-3.5 text-[13.5px] font-semibold text-[#F8F3EA] shadow-[0_1px_0_rgba(255,255,255,.18)_inset,0_0_0_1px_#10251F,0_6px_14px_-6px_rgba(16,37,31,.55)] transition hover:brightness-110 active:translate-y-px">
          <PlusIcon size={15} weight="bold" /> {nav.action.label}
        </Link>

        <AccountMenu role={role} name={name} side="bottom">
          <button className="ml-1 rounded-full outline-none ring-offset-2 ring-offset-[var(--paper)] transition focus-visible:ring-2 focus-visible:ring-[#C9A66A] data-[state=open]:ring-2 data-[state=open]:ring-[#C9A66A]" aria-label="Account">
            <Face name={name} size={34} />
          </button>
        </AccountMenu>
      </div>
    </header>
  );
}

function PhoneTopBar({ role }: { role: Role }) {
  const { data: session } = useSession();
  const pathname = usePathname() || '';
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 56); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  const parts = pathname.split('/').filter(Boolean);
  const here = TITLES[parts[parts.length - 1]] || (role === 'client' ? 'Home' : 'Today');
  const name = session?.user?.name || ROLE_WORD[role];
  return (
    <header className={`tbar sticky top-0 z-30 flex h-[52px] items-center px-4 transition-[background,box-shadow] duration-300 lg:hidden ${scrolled ? 'bg-[rgba(250,246,239,.82)] shadow-[0_0.5px_0_rgba(45,27,20,.14)] backdrop-blur-2xl backdrop-saturate-[1.8]' : 'bg-transparent'}`}>
      <div className={`flex items-center gap-2 transition-opacity duration-200 ${scrolled ? 'opacity-0' : 'opacity-100'}`}>
        <Seal size={28} ink="#8B2635" />
        <Wordmark size={16} date={false} />
      </div>
      <span className={`pointer-events-none absolute left-1/2 -translate-x-1/2 text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink)] transition-all duration-200 ${scrolled ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}>{here}</span>
      <div className="ml-auto flex items-center">
        <button className="flex h-11 w-10 items-center justify-center text-[var(--forest)]" aria-label="Search"><MagnifyingGlassIcon size={22} /></button>
        <button className="relative flex h-11 w-10 items-center justify-center text-[var(--forest)]" aria-label="Notifications">
          <BellIcon size={22} />
          <span className="absolute right-[9px] top-[11px] h-[7px] w-[7px] rounded-full bg-[var(--clay)] ring-2 ring-[var(--paper)]" />
        </button>
        <AccountMenu role={role} name={name} side="bottom">
          <button className="ml-1 rounded-full outline-none" aria-label="Account"><Face name={name} size={30} /></button>
        </AccountMenu>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ phone tab bar */

function TabBar({ role }: { role: Role }) {
  const isActive = useActive();
  const counts = useCounts(role);
  const [more, setMore] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMore(false), [pathname]);
  const nav = NAV[role];
  const tabHrefs = new Set(nav.tabs.map((t) => t.href));
  const rest = nav.sections.flatMap((s) => s.items).filter((i) => !tabHrefs.has(i.href));

  return (
    <>
      <AnimatePresence>
        {more && (
          <>
            <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-[#10251F]/40 backdrop-blur-[2px] lg:hidden" onClick={() => setMore(false)} />
            <motion.div key="sheet" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              className="fixed inset-x-3 bottom-[calc(66px+env(safe-area-inset-bottom))] z-[61] overflow-hidden rounded-[24px] bg-[#FFFCF7] p-2 shadow-[0_30px_60px_-24px_rgba(16,37,31,.6)] ring-1 ring-[#E5DACB] lg:hidden">
              <div className="grid grid-cols-3 gap-1.5">
                {rest.map((i) => (
                  <Link key={i.href} href={i.href} className="flex flex-col items-center gap-2 rounded-[16px] px-2 py-3.5 text-center text-[12px] font-medium text-[#2D1B14] active:bg-[#F4EEE4]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#F4EEE4] text-[#1B3B36]"><i.icon size={20} weight="duotone" /></span>
                    {i.label}
                  </Link>
                ))}
              </div>
              <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} className="mt-1.5 flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-[#F4E3E3]/70 text-[13.5px] font-medium text-[#8B2635]">
                <SignOutIcon size={17} /> Sign out
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav className="tabbar fixed inset-x-0 bottom-0 z-[62] border-t-[0.5px] border-[rgba(45,27,20,.16)] bg-[rgba(250,246,239,.86)] pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl backdrop-saturate-[1.8] lg:hidden">
        <div className="mx-auto flex h-[54px] max-w-[560px] items-stretch px-1">
          {nav.tabs.map((t) => {
            const active = isActive(t.href, t.exact) && !more;
            const n = t.badge ? counts[t.badge] : 0;
            return (
              <Link key={t.href} href={t.href} className="relative flex flex-1 flex-col items-center justify-center gap-[3px] pt-1" aria-current={active ? 'page' : undefined}>
                <span className="relative">
                  <t.icon size={25} weight={active ? 'fill' : 'regular'} className={active ? 'text-[#1B3B36]' : 'text-[#7A6A5F]'} />
                  {n > 0 && <span className="absolute -right-2.5 -top-1 min-w-[18px] rounded-full bg-[#8B2635] px-1 text-center text-[11px] font-semibold leading-[18px] text-white ring-2 ring-[#FAF6EF]">{n}</span>}
                </span>
                <span className={`text-[11px] leading-none tracking-[0.01em] ${active ? 'font-semibold text-[#1B3B36]' : 'font-medium text-[#6A5A50]'}`}>{t.label}</span>
              </Link>
            );
          })}
          <button onClick={() => setMore((v) => !v)} className="relative flex flex-1 flex-col items-center justify-center gap-[3px] pt-1" aria-label="More">
            <DotsThreeOutlineIcon size={25} weight={more ? 'fill' : 'regular'} className={more ? 'text-[#1B3B36]' : 'text-[#7A6A5F]'} />
            <span className={`text-[11px] leading-none ${more ? 'font-semibold text-[#1B3B36]' : 'font-medium text-[#6A5A50]'}`}>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}

/* ------------------------------------------------------------------ shell */

export function AppShell({ role, children }: { role: Role; children: React.ReactNode }) {
  return (
    <Tooltip.Provider>
      <div className="dash dash-frame min-h-screen lg:flex">
        <Sidebar role={role} />
        <div className="min-w-0 flex-1 lg:py-2.5 lg:pr-2.5">
          <div className="dash-sheet relative min-h-screen lg:min-h-[calc(100vh-20px)] lg:overflow-clip lg:rounded-[22px]">
            <PhoneTopBar role={role} />
            <TopBar role={role} />
            <main className="px-4 pb-[96px] pt-1 sm:px-6 lg:px-10 lg:pb-14 lg:pt-9">
              <div className="mx-auto w-full max-w-[1280px]">{children}</div>
            </main>
          </div>
        </div>
        <TabBar role={role} />
      </div>
    </Tooltip.Provider>
  );
}

export default AppShell;
