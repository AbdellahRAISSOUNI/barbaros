'use client';

import { CollapsibleSidebar } from './CollapsibleSidebar';
import { LayoutGrid, CalendarDays, CalendarPlus, QrCode, History, Gift, UserRound } from 'lucide-react';

export function ClientSidebar({ onCollapsedChange }: { onCollapsedChange?: (collapsed: boolean) => void }) {
  const sections = [
    {
      title: 'Your chair',
      items: [
        { href: '/client', icon: LayoutGrid, label: 'Overview', exactMatch: true },
        { href: '/client/reservations/new', icon: CalendarPlus, label: 'Book a visit' },
        { href: '/client/reservations', icon: CalendarDays, label: 'Appointments' },
      ],
    },
    {
      title: 'Loyalty',
      items: [
        { href: '/client/qrcode', icon: QrCode, label: 'Member card' },
        { href: '/client/rewards', icon: Gift, label: 'Rewards' },
        { href: '/client/history', icon: History, label: 'Visit history' },
      ],
    },
    {
      title: 'Account',
      items: [{ href: '/client/profile', icon: UserRound, label: 'Profile' }],
    },
  ];

  return <CollapsibleSidebar title="Barbaros" subtitle="Members" sections={sections} onCollapsedChange={onCollapsedChange} />;
}

export default ClientSidebar;
