'use client';

// components/dashboard/AccessGuard.tsx
// Client-side access guard. Blocks rendering if user lacks required role.
// Server-side RBAC is enforced separately in API routes.

import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/context/AuthContext';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Props {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  redirectTo?: string;
}

export default function AccessGuard({ allowedRoles, children, redirectTo }: Props) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user && redirectTo) {
      router.replace(redirectTo);
    }
  }, [isLoading, user, redirectTo, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-gray-500 text-sm">Verifying session…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-sm w-full shadow-sm">
          <div className="text-4xl mb-3">🔒</div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">Authentication Required</h2>
          <p className="text-sm text-gray-500 mb-5">You must be logged in to access this page.</p>
          <Link href={`/login?next=${encodeURIComponent(typeof window !== 'undefined' ? window.location.pathname : '/')}`}
            className="inline-block px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold text-sm hover:bg-emerald-700">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center max-w-sm w-full shadow-sm">
          <div className="text-4xl mb-3">🚫</div>
          <h2 className="text-lg font-bold text-gray-900 mb-1">Access Denied</h2>
          <p className="text-sm text-gray-500 mb-1">
            Your account role (<strong>{user.role}</strong>) does not have access to this dashboard.
          </p>
          <p className="text-xs text-gray-400 mb-5">Required: {allowedRoles.join(', ')}</p>
          <Link href="/" className="inline-block px-5 py-2.5 bg-gray-800 text-white rounded-xl font-semibold text-sm hover:bg-gray-900">
            Back to site
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
