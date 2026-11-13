'use client';

// app/admin/layout.tsx — Platform Administrator Dashboard Layout

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';
import { AdminAlertProvider } from '@/context/AdminAlertContext';

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Overview',
    items: [
      { href: '/admin', label: 'Platform Overview', icon: '📊' },
      { href: '/admin/analytics', label: 'Analytics & Growth', icon: '📈' },
    ],
  },
  {
    heading: 'Users & Permissions',
    items: [
      { href: '/admin/users', label: 'User Directory', icon: '👥' },
      { href: '/admin/roles', label: 'Role Permissions', icon: '🛡️' },
    ],
  },
  {
    heading: 'Directory Content',
    items: [
      { href: '/admin/businesses', label: 'All Businesses', icon: '🏢' },
      { href: '/admin/vacancies', label: 'Corporate Vacancies', icon: '💼' },
      { href: '/admin/verifications', label: 'Verification Logs', icon: '✓' },
      { href: '/admin/categories', label: 'Categories', icon: '🏷️' },
      { href: '/admin/cities', label: 'Cities & Regions', icon: '🏙️' },
    ],
  },
  {
    heading: 'Moderation',
    items: [
      { href: '/admin/reports', label: 'Reports Queue', icon: '🚩' },
      { href: '/admin/reviews', label: 'Review Moderation', icon: '⭐' },
    ],
  },
  {
    heading: 'System & Security',
    items: [
      { href: '/admin/data-sources', label: 'Data Sources & Provenance', icon: '🔗' },
      { href: '/admin/audit-logs', label: 'Audit Trail', icon: '📜' },
      { href: '/admin/settings', label: 'Platform Settings', icon: '⚙️' },
    ],
  },
];

export default function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AccessGuard allowedRoles={['ADMIN']}>
      <AdminAlertProvider>
        <DashboardLayout
          sections={NAV_SECTIONS}
          title="Admin Control Center"
          subtitle="Around Ethiopia Platform Administration"
          accentColor="bg-red-700"
          showNotificationCenter={true}
        >
          {children}
        </DashboardLayout>
      </AdminAlertProvider>
    </AccessGuard>
  );
}
