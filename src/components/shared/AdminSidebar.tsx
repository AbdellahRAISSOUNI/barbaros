'use client';

import { CollapsibleSidebar } from './CollapsibleSidebar';
import {
  LayoutGrid, ScanLine, CalendarCheck, Users, Scissors, Gift, Award, Trophy, History, LineChart, Settings2, UserRoundCog,
} from 'lucide-react';

export function AdminSidebar({ onCollapsedChange }: { onCollapsedChange?: (collapsed: boolean) => void }) {
  const sections = [
    {
      title: 'Today',
      items: [
        { href: '/admin', icon: LayoutGrid, label: 'Overview', exactMatch: true },
        { href: '/admin/reservations', icon: CalendarCheck, label: 'Bookings' },
        { href: '/admin/scanner', icon: ScanLine, label: 'Check-in' },
      ],
    },
    {
      title: 'People',
      items: [
        { href: '/admin/clients', icon: Users, label: 'Clients' },
        { href: '/admin/barbers', icon: UserRoundCog, label: 'Barbers' },
        { href: '/admin/leaderboard', icon: Trophy, label: 'Leaderboard' },
      ],
    },
    {
      title: 'Loyalty',
      items: [
        { href: '/admin/rewards', icon: Gift, label: 'Client rewards' },
        { href: '/admin/barber-rewards', icon: Award, label: 'Barber milestones' },
      ],
    },
    {
      title: 'House',
      items: [
        { href: '/admin/services', icon: Scissors, label: 'Services' },
        { href: '/admin/history', icon: History, label: 'Visit records' },
        { href: '/admin/reports', icon: LineChart, label: 'Reports' },
        { href: '/admin/settings', icon: Settings2, label: 'Settings' },
      ],
    },
  ];

  return <CollapsibleSidebar title="Barbaros" subtitle="Owner" sections={sections} onCollapsedChange={onCollapsedChange} />;
}

export default AdminSidebar;
