'use client';

// app/verifier-dashboard/layout.tsx — Data Manager / Verifier Dashboard Layout

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Verification',
    items: [
      { href: '/verifier-dashboard', label: 'Pending Queue', icon: '⏳' },
      { href: '/verifier-dashboard/businesses', label: 'All Businesses', icon: '🏢' },
      { href: '/verifier-dashboard/history', label: 'Verification History', icon: '📋' },
    ],
  },
  {
    heading: 'Data Quality & Provenance',
    items: [
      { href: '/verifier-dashboard/cities', label: 'Cities & Regions', icon: '🏙️' },
      { href: '/verifier-dashboard/prices', label: 'Price Review', icon: '💰' },
      { href: '/verifier-dashboard/locations', label: 'Location Check', icon: '📍' },
      { href: '/verifier-dashboard/sources', label: 'Data Sources', icon: '🔗' },
    ],
  },
];

export default function VerifierLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AccessGuard allowedRoles={['VERIFIER', 'ADMIN']}>
      <DashboardLayout
        sections={NAV_SECTIONS}
        title="Verifier Dashboard"
        subtitle="Review and verify business listings"
        accentColor="bg-teal-600"
      >
        {children}
      </DashboardLayout>
    </AccessGuard>
  );
}
