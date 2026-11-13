'use client';

// app/support-dashboard/layout.tsx — Support Agent & Moderator Dashboard Layout

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Customer Support',
    items: [
      { href: '/support-dashboard', label: 'Support Tickets', icon: '🎫' },
      { href: '/support-dashboard/tickets', label: 'All Tickets Queue', icon: '📋' },
    ],
  },
  {
    heading: 'Moderation',
    items: [
      { href: '/support-dashboard/reports', label: 'User Reports', icon: '🚩' },
      { href: '/support-dashboard/reviews', label: 'Flagged Reviews', icon: '⭐' },
    ],
  },
];

export default function SupportLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AccessGuard allowedRoles={['SUPPORT', 'ADMIN']}>
      <DashboardLayout
        sections={NAV_SECTIONS}
        title="Support & Moderation"
        subtitle="Manage tickets, traveler complaints, and moderation queues"
        accentColor="bg-blue-600"
      >
        {children}
      </DashboardLayout>
    </AccessGuard>
  );
}
