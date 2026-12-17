'use client';

import { CollapsibleSidebar } from './CollapsibleSidebar';
import { LayoutGrid, ScanLine, History, Award, UserRound } from 'lucide-react';

export function BarberSidebar({ onCollapsedChange }: { onCollapsedChange?: (collapsed: boolean) => void }) {
  const sections = [
    {
      title: 'Workspace',
      items: [
        { href: '/barber', icon: LayoutGrid, label: 'Today', exactMatch: true },
        { href: '/barber/scanner', icon: ScanLine, label: 'Check in a client' },
        { href: '/barber/history', icon: History, label: 'My visits' },
      ],
    },
    {
      title: 'Craft',
      items: [
        { href: '/barber/achievements', icon: Award, label: 'Milestones' },
        { href: '/barber/profile', icon: UserRound, label: 'Profile' },
      ],
    },
  ];

  return <CollapsibleSidebar title="Barbaros" subtitle="Studio" sections={sections} onCollapsedChange={onCollapsedChange} />;
}

export default BarberSidebar;
