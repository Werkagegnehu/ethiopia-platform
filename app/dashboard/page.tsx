'use client';

// app/dashboard/page.tsx — Registered User Dashboard

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  {
    heading: 'Overview',
    items: [
      { href: '/dashboard', label: 'My Dashboard', icon: '🏠' },
      { href: '/dashboard/favorites', label: 'Favorites', icon: '❤️' },
      { href: '/dashboard/reviews', label: 'My Reviews', icon: '⭐' },
      { href: '/dashboard/notifications', label: 'Notifications', icon: '🔔' },
    ],
  },
  {
    heading: 'Account',
    items: [
      { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
      { href: '/dashboard/support', label: 'Support Tickets', icon: '🎫' },
    ],
  },
];

interface DashboardData {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    city?: string;
    createdAt: string;
  };
  stats: {
    favoriteCount: number;
    reviewCount: number;
    unreadNotifications: number;
    openTickets: number;
  };
  favorites: string[];
  reviews: Array<{
    id: string;
    businessId: string;
    rating: number;
    text?: string;
    createdAt: string;
    ownerResponse?: string;
  }>;
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    createdAt: string;
  }>;
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number | string; color: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-gray-200 p-5 shadow-sm`}>
      <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${color} mb-3`}>
        <span className="text-xl">{icon}</span>
      </div>
      <p className="text-2xl font-extrabold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= rating ? 'text-amber-400' : 'text-gray-200'}>★</span>
      ))}
    </span>
  );
}

function NotificationBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    info: 'bg-blue-100 text-blue-700',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    review: 'bg-purple-100 text-purple-700',
    verification: 'bg-teal-100 text-teal-700',
    inquiry: 'bg-indigo-100 text-indigo-700',
  };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${colors[type] || 'bg-gray-100 text-gray-600'}`}>
      {type}
    </span>
  );
}

export default function UserDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'notifications'>('overview');
  const [markingRead, setMarkingRead] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/user/dashboard');
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const markAllRead = async () => {
    setMarkingRead(true);
    await fetch('/api/user/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ all: true }),
    });
    await fetchData();
    setMarkingRead(false);
  };

  const memberSince = data?.user.createdAt
    ? new Date(data.user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">

        {/* Welcome */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() || '?'}
            </div>
            <div>
              <h2 className="text-xl font-extrabold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-emerald-100 text-sm mt-0.5">{user?.city || 'Ethiopia'} · Member since {memberSince}</p>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
            ⚠️ {error}
            <button onClick={fetchData} className="ml-3 text-red-800 font-bold underline">Retry</button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-100 rounded-2xl h-28 animate-pulse" />
            ))}
          </div>
        )}

        {data && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard icon="❤️" label="Favorites" value={data.stats.favoriteCount} color="bg-red-50" />
              <StatCard icon="⭐" label="Reviews" value={data.stats.reviewCount} color="bg-amber-50" />
              <StatCard icon="🔔" label="Unread Alerts" value={data.stats.unreadNotifications} color="bg-blue-50" />
              <StatCard icon="🎫" label="Open Tickets" value={data.stats.openTickets} color="bg-purple-50" />
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="border-b border-gray-100 flex">
                {(['overview', 'reviews', 'notifications'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3.5 text-sm font-semibold capitalize transition-colors ${
                      activeTab === tab
                        ? 'border-b-2 border-emerald-600 text-emerald-700 bg-emerald-50/50'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab === 'notifications' && data.stats.unreadNotifications > 0 && (
                      <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-1.5 align-middle" />
                    )}
                    {tab}
                  </button>
                ))}
              </div>

              <div className="p-5">
                {activeTab === 'overview' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Quick Actions</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Link href="/search" className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                        <span className="text-2xl">🔍</span>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Explore Businesses</p>
                          <p className="text-xs text-gray-500">Find places near you</p>
                        </div>
                      </Link>
                      <Link href="/cities" className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                        <span className="text-2xl">🏙️</span>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Browse Cities</p>
                          <p className="text-xs text-gray-500">Discover Ethiopian cities</p>
                        </div>
                      </Link>
                      <Link href="/dashboard/favorites" className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                        <span className="text-2xl">❤️</span>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">My Favorites</p>
                          <p className="text-xs text-gray-500">{data.stats.favoriteCount} saved places</p>
                        </div>
                      </Link>
                      <Link href="/dashboard/support" className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                        <span className="text-2xl">🎫</span>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">Support</p>
                          <p className="text-xs text-gray-500">Get help or report an issue</p>
                        </div>
                      </Link>
                    </div>
                  </div>
                )}

                {activeTab === 'reviews' && (
                  <div>
                    {data.reviews.length === 0 ? (
                      <div className="text-center py-10">
                        <div className="text-4xl mb-2">⭐</div>
                        <p className="text-gray-500 text-sm">You haven't written any reviews yet.</p>
                        <Link href="/search" className="mt-3 inline-block text-emerald-600 font-semibold text-sm hover:underline">
                          Find a business to review →
                        </Link>
                      </div>
                    ) : (
                      <ul className="space-y-3">
                        {data.reviews.map((review) => (
                          <li key={review.id} className="border border-gray-100 rounded-xl p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <StarRating rating={review.rating} />
                                {review.text && (
                                  <p className="text-sm text-gray-700 mt-1">{review.text}</p>
                                )}
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </p>
                                {review.ownerResponse && (
                                  <div className="mt-2 pl-3 border-l-2 border-emerald-300">
                                    <p className="text-xs font-semibold text-emerald-700">Owner response:</p>
                                    <p className="text-xs text-gray-600 mt-0.5">{review.ownerResponse}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-gray-700">
                        {data.stats.unreadNotifications > 0 && (
                          <span className="text-red-600">{data.stats.unreadNotifications} unread · </span>
                        )}
                        {data.notifications.length} notifications
                      </p>
                      {data.stats.unreadNotifications > 0 && (
                        <button
                          onClick={markAllRead}
                          disabled={markingRead}
                          className="text-xs text-emerald-600 hover:underline font-medium disabled:opacity-50"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    {data.notifications.length === 0 ? (
                      <div className="text-center py-10">
                        <div className="text-4xl mb-2">🔔</div>
                        <p className="text-gray-500 text-sm">No notifications yet.</p>
                      </div>
                    ) : (
                      <ul className="space-y-2">
                        {data.notifications.map((n) => (
                          <li key={n.id} className={`flex gap-3 p-3 rounded-xl border transition-colors ${n.isRead ? 'border-gray-100 bg-white' : 'border-blue-100 bg-blue-50'}`}>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <p className="text-sm font-semibold text-gray-900 truncate">{n.title}</p>
                                <NotificationBadge type={n.type} />
                                {!n.isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                              </div>
                              <p className="text-xs text-gray-600">{n.message}</p>
                              <p className="text-[10px] text-gray-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Settings quick link */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-gray-700 mb-3">Account</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Email</span>
                  <span className="font-medium text-gray-900">{data.user.email}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">City</span>
                  <span className="font-medium text-gray-900">{data.user.city || '—'}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Role</span>
                  <span className="font-medium text-gray-900">{data.user.role}</span>
                </div>
              </div>
              <Link href="/dashboard/settings" className="mt-4 block w-full text-center py-2 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:border-emerald-300 hover:bg-emerald-50 transition-all">
                Edit Profile & Settings
              </Link>
            </div>
          </>
        )}
      </div>
  );
}
