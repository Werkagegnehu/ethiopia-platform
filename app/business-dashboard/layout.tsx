'use client';

// app/business-dashboard/layout.tsx — Business owner dashboard layout

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Overview',
    items: [
      { href: '/business-dashboard', label: 'Dashboard', icon: '📊' },
      { href: '/business-dashboard/listings', label: 'My Listings', icon: '🏢' },
    ],
  },
  {
    heading: 'Manage Listing',
    items: [
      { href: '/business-dashboard/profile', label: 'Business Profile', icon: '📝' },
      { href: '/business-dashboard/services', label: 'Services', icon: '⚙️' },
      { href: '/business-dashboard/prices', label: 'Prices', icon: '💰' },
      { href: '/business-dashboard/facilities', label: 'Facilities', icon: '🏊' },
      { href: '/business-dashboard/hours', label: 'Opening Hours', icon: '🕐' },
      { href: '/business-dashboard/photos', label: 'Photos', icon: '📷' },
      { href: '/business-dashboard/offers', label: 'Offers & Promotions', icon: '🎁' },
    ],
  },
  {
    heading: 'Corporate & HR Management',
    items: [
      { href: '/business-dashboard/corporate-governance', label: 'Internal Governance & Sign-off', icon: '🏛️' },
      { href: '/business-dashboard/vacancies', label: 'Job Vacancies', icon: '💼' },
      { href: '/business-dashboard/candidates', label: 'Candidates & HR Expert', icon: '🎯' },
      { href: '/business-dashboard/hr-team', label: 'HR Team & Delegation', icon: '👥' },
      { href: '/business-dashboard/branches', label: 'Branches & Locations', icon: '📍' },
      { href: '/business-dashboard/verification', label: 'Official Verification', icon: '🛡️' },
    ],
  },
  {
    heading: 'Engagement',
    items: [
      { href: '/business-dashboard/reviews', label: 'Reviews', icon: '⭐' },
      { href: '/business-dashboard/inquiries', label: 'Inquiries', icon: '💬' },
      { href: '/business-dashboard/analytics', label: 'Analytics', icon: '📈' },
    ],
  },
  {
    heading: 'Account',
    items: [
      { href: '/business-dashboard/settings', label: 'Settings', icon: '⚙️' },
    ],
  },
];

import { AdminAlertProvider } from '@/context/AdminAlertContext';

export default function BusinessDashboardLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AccessGuard allowedRoles={['BUSINESS', 'ADMIN']}>
      <AdminAlertProvider>
        <DashboardLayout
          sections={NAV_SECTIONS}
          title="Corporate & Enterprise Portal"
          subtitle="Vacancies, HR Delegation & Listings"
          accentColor="bg-emerald-600"
          showNotificationCenter={true}
        >
          {children}
        </DashboardLayout>
      </AdminAlertProvider>
    </AccessGuard>
  );
}
