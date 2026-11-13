'use client';

// app/dashboard/layout.tsx — Traveler / User Dashboard Unified Shell

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Overview',
    items: [
      { href: '/dashboard', label: 'My Dashboard', icon: '🏠' },
      { href: '/dashboard/favorites', label: 'Saved Favorites', icon: '❤️' },
      { href: '/dashboard/reviews', label: 'My Reviews', icon: '⭐' },
      { href: '/dashboard/notifications', label: 'Notifications', icon: '🔔' },
    ],
  },
  {
    heading: 'Account & Support',
    items: [
      { href: '/dashboard/settings', label: 'Profile & Settings', icon: '⚙️' },
      { href: '/dashboard/support', label: 'Support Tickets', icon: '🎫' },
    ],
  },
];

export default function UserDashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AccessGuard allowedRoles={['USER', 'BUSINESS', 'VERIFIER', 'SUPPORT', 'ADMIN']}>
      <DashboardLayout
        sections={NAV_SECTIONS}
        title="Traveler Dashboard"
        subtitle="Manage your saved places, reviews, and account"
        accentColor="bg-emerald-600"
      >
        {children}
      </DashboardLayout>
    </AccessGuard>
  );
}
