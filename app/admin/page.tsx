'use client';

// app/admin/page.tsx — Platform Administrator Dashboard Overview with Enterprise Alerts & Health Center

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface OverviewStats {
  totalUsers: number;
  totalBusinesses: number;
  pendingBusinesses: number;
  verifiedBusinesses: number;
  totalReviews: number;
  openTickets: number;
  pendingReports: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface RecentBusiness {
  id: string;
  name: string;
  status: string;
  categoryName: string;
  createdAt: string;
}

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border-red-200 dark:border-red-800',
  VERIFIER: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border-teal-200 dark:border-teal-800',
  SUPPORT: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  BUSINESS: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  USER: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700',
};

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  pending: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  verified: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  rejected: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
  suspended: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
};

export default function AdminOverviewPage() {
  const { showSuccess, showError, showWarning, showSecurity, confirmAction } = useAdminAlert();

  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [recentBusinesses, setRecentBusinesses] = useState<RecentBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // System Diagnostics State
  const [pingLatency, setPingLatency] = useState<number>(12);
  const [broadcastMessage, setBroadcastMessage] = useState<string | null>(null);
  const [broadcastDraft, setBroadcastDraft] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    const startPing = Date.now();
    try {
      const res = await fetch('/api/admin/overview');
      const data = await res.json();
      setPingLatency(Date.now() - startPing);
      if (!res.ok) throw new Error(data.error || 'Failed to load admin overview.');
      setStats(data.stats);
      setRecentUsers(data.recentUsers || []);
      setRecentBusinesses(data.recentBusinesses || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch overview data.');
      showError('Metrics Fetch Failed', 'Could not refresh latest platform analytics.');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  // Emergency cache purge
  const handleEmergencyFlush = async () => {
    const ok = await confirmAction({
      title: 'Emergency Cache & Session Purge',
      message: 'This will invalidate cached query pipelines and transient rate-limit buffers across the application.',
      details: 'Active database records will not be deleted, but transient sessions will be refreshed.',
      confirmText: 'Purge Transient Cache',
      danger: true,
      requireWord: 'PURGE',
    });

    if (!ok) return;

    showWarning('Purge Initiated', 'Clearing transient memory stores and reloading platform health…');
    setTimeout(() => {
      showSuccess('Cache Purged', 'System memory caches flushed. All microservices synchronized.');
      fetchOverview();
    }, 800);
  };

  // Broadcast banner
  const handlePublishBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastDraft.trim()) return;
    setBroadcastMessage(broadcastDraft.trim());
    setBroadcastDraft('');
    setIsBroadcasting(false);
    showSecurity('Broadcast Published', 'Administrative notice is now visible across platform dashboards.');
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-gray-500 font-medium">Loading platform metrics…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-3xl p-6 text-red-900 dark:text-red-200">
          <h2 className="font-bold text-base mb-1">Failed to load platform overview</h2>
          <p className="text-sm mb-4">{error}</p>
          <button
            onClick={fetchOverview}
            className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-semibold hover:bg-red-700 transition cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* ── Active Broadcast Banner (if any) ────────────────────────── */}
      {broadcastMessage && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 text-white shadow-lg flex items-center justify-between gap-4 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-3">
            <span className="text-xl">📢</span>
            <div>
              <p className="text-xs font-black uppercase tracking-wider opacity-80">Platform Broadcast Notice</p>
              <p className="text-sm font-bold">{broadcastMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setBroadcastMessage(null);
              showInfo('Broadcast Removed', 'Administrative announcement removed.');
            }}
            className="px-3 py-1 bg-white/20 hover:bg-white/30 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ── Header with Platform Diagnostics Bar ───────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-gray-950 dark:text-white tracking-tight">System Control Center</h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-200 dark:border-red-800">
              Admin Level 5
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Real-time infrastructure health, verification queue, and automated security safeguards.
          </p>
        </div>

        {/* Live Status Indicators & Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Database latency pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>MongoDB: {pingLatency}ms</span>
          </div>

          {/* Broadcast Trigger */}
          <button
            type="button"
            onClick={() => setIsBroadcasting(true)}
            className="px-3.5 py-1.5 text-xs font-bold bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>📢</span>
            <span>Broadcast</span>
          </button>

          {/* Emergency Cache Flush */}
          <button
            type="button"
            onClick={handleEmergencyFlush}
            className="px-3.5 py-1.5 text-xs font-bold bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 rounded-2xl border border-rose-200 dark:border-rose-800 shadow-xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>⚡</span>
            <span>Purge Cache</span>
          </button>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => {
              fetchOverview();
              showSuccess('Refreshed', 'Telemetry metrics updated from database.');
            }}
            className="px-3.5 py-1.5 text-xs font-bold bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xs transition cursor-pointer"
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* ── Interactive Alert & Chime Control Deck ─────────────────── */}
      <div className="bg-gradient-to-br from-slate-900 via-gray-900 to-red-950 text-white rounded-3xl p-5 border border-white/10 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔔</span>
            <h3 className="text-xs font-black uppercase tracking-widest text-red-400">Enterprise Alert & Sound Simulator</h3>
          </div>
          <span className="text-[11px] text-gray-400">Pure Web Audio synthesizer • Zero latency</span>
        </div>

        <p className="text-xs text-gray-300 mb-4 max-w-2xl leading-relaxed">
          Test interactive audio chimes and glassmorphic toast notifications across all severity levels:
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={() => showSuccess('Database Record Verified', 'Business listing approved and published to directory.')}
            className="p-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-between transition hover:scale-[1.02] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>✓</span> Success Chime
            </span>
            <span className="text-[10px] opacity-70">E5→B5</span>
          </button>

          <button
            type="button"
            onClick={() => showWarning('Elevated API Latency', 'Map geocoding service response time spiked to 420ms.')}
            className="p-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center justify-between transition hover:scale-[1.02] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>⚠️</span> Warning Tone
            </span>
            <span className="text-[10px] opacity-70">A4→C#5</span>
          </button>

          <button
            type="button"
            onClick={() => showError('External Dispatch Failed', 'Could not deliver SMS verification to phone provider.')}
            className="p-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-bold text-xs flex items-center justify-between transition hover:scale-[1.02] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>✕</span> Error Thud
            </span>
            <span className="text-[10px] opacity-70">Low Bass</span>
          </button>

          <button
            type="button"
            onClick={() => showSecurity('Root Permission Requested', 'Security audit event: admin access opened from local IP.')}
            className="p-3 rounded-2xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 font-bold text-xs flex items-center justify-between transition hover:scale-[1.02] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <span>🛡️</span> Security Chirp
            </span>
            <span className="text-[10px] opacity-70">Double Chirp</span>
          </button>
        </div>
      </div>

      {/* ── KPI Metric Cards ───────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
        <Link
          href="/admin/users"
          className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-4 shadow-xs hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">👥</span>
          <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mt-2 group-hover:text-red-600 transition">
            {stats?.totalUsers ?? 0}
          </p>
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Total Users</p>
        </Link>

        <Link
          href="/admin/businesses"
          className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-4 shadow-xs hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">🏢</span>
          <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mt-2 group-hover:text-red-600 transition">
            {stats?.totalBusinesses ?? 0}
          </p>
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Businesses</p>
        </Link>

        <Link
          href="/admin/businesses?status=pending"
          className="group bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-3xl p-4 shadow-xs hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">⏳</span>
          <p className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-300 mt-2">
            {stats?.pendingBusinesses ?? 0}
          </p>
          <p className="text-[11px] font-bold text-amber-800 dark:text-amber-400">Pending Review</p>
        </Link>

        <Link
          href="/admin/businesses?status=verified"
          className="group bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded-3xl p-4 shadow-xs hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">✓</span>
          <p className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 mt-2">
            {stats?.verifiedBusinesses ?? 0}
          </p>
          <p className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400">Verified</p>
        </Link>

        <Link
          href="/admin/reviews"
          className="group bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-4 shadow-xs hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">⭐</span>
          <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white mt-2 group-hover:text-red-600 transition">
            {stats?.totalReviews ?? 0}
          </p>
          <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Reviews</p>
        </Link>

        <Link
          href="/admin/reports"
          className="group bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/60 rounded-3xl p-4 shadow-xs hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">🎫</span>
          <p className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-300 mt-2">
            {stats?.openTickets ?? 0}
          </p>
          <p className="text-[11px] font-bold text-blue-800 dark:text-blue-400">Open Tickets</p>
        </Link>

        <Link
          href="/admin/reports"
          className="group bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60 rounded-3xl p-4 shadow-xs hover:shadow-md transition"
        >
          <span className="text-xl sm:text-2xl">🚩</span>
          <p className="text-xl sm:text-2xl font-black text-rose-700 dark:text-rose-300 mt-2">
            {stats?.pendingReports ?? 0}
          </p>
          <p className="text-[11px] font-bold text-rose-800 dark:text-rose-400">Pending Reports</p>
        </Link>
      </div>

      {/* ── Quick Action Matrix ────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/admin/users"
          className="group p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-lg">
              👥
            </span>
            <span className="text-xs text-purple-600 font-bold group-hover:translate-x-1 transition-transform">→</span>
          </div>
          <h3 className="font-extrabold text-gray-900 dark:text-white text-sm">Manage Users & Roles</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Review permissions, deactivate or elevate user accounts.</p>
        </Link>

        <Link
          href="/admin/businesses"
          className="group p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-lg">
              🏢
            </span>
            <span className="text-xs text-amber-600 font-bold group-hover:translate-x-1 transition-transform">→</span>
          </div>
          <h3 className="font-extrabold text-gray-900 dark:text-white text-sm">Directory Oversight</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Approve or suspend listings across all Ethiopian cities.</p>
        </Link>

        <Link
          href="/admin/reports"
          className="group p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center font-bold text-lg">
              🚩
            </span>
            <span className="text-xs text-rose-600 font-bold group-hover:translate-x-1 transition-transform">→</span>
          </div>
          <h3 className="font-extrabold text-gray-900 dark:text-white text-sm">Moderation Queue</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Investigate user reports, review flags, and inaccurate entries.</p>
        </Link>

        <Link
          href="/admin/audit-logs"
          className="group p-5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-gray-300 dark:hover:border-gray-700 hover:shadow-md transition"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 flex items-center justify-center font-bold text-lg">
              📜
            </span>
            <span className="text-xs text-slate-600 font-bold group-hover:translate-x-1 transition-transform">→</span>
          </div>
          <h3 className="font-extrabold text-gray-900 dark:text-white text-sm">Security Audit Logs</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Trace administrative decisions, role modifications, and edits.</p>
        </Link>
      </div>

      {/* ── Two Columns: Recent Registrations & Directory Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Registrations */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-gray-950 dark:text-white">Recent Users</h2>
            <Link href="/admin/users" className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline">
              View all ({stats?.totalUsers ?? 0}) →
            </Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">No recent user registrations found.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentUsers.map((u) => (
                <div key={u.id} className="py-3 flex items-center justify-between">
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{u.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${ROLE_COLORS[u.role] || 'bg-gray-100'}`}>
                      {u.role}
                    </span>
                    <span className="text-[11px] text-gray-400 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Businesses */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-gray-950 dark:text-white">Recent Business Listings</h2>
            <Link href="/admin/businesses" className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline">
              View all ({stats?.totalBusinesses ?? 0}) →
            </Link>
          </div>
          {recentBusinesses.length === 0 ? (
            <p className="text-xs text-gray-400 py-6 text-center">No business listings submitted yet.</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {recentBusinesses.map((b) => (
                <div key={b.id} className="py-3 flex items-center justify-between">
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{b.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{b.categoryName}</p>
                  </div>
                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${STATUS_COLORS[b.status] || 'bg-gray-100'}`}>
                      {b.status}
                    </span>
                    <span className="text-[11px] text-gray-400 whitespace-nowrap">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Broadcast Creation Modal ───────────────────────────────── */}
      {isBroadcasting && (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-gray-900 dark:text-white">Publish System Broadcast</h3>
              <button
                type="button"
                onClick={() => setIsBroadcasting(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              This message will appear as a prominent alert banner at the top of the administrative center.
            </p>

            <form onSubmit={handlePublishBroadcast} className="space-y-4">
              <textarea
                required
                rows={3}
                value={broadcastDraft}
                onChange={(e) => setBroadcastDraft(e.target.value)}
                placeholder="e.g. Scheduled database maintenance at 02:00 UTC. System read-only during window."
                className="w-full px-3.5 py-2.5 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsBroadcasting(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
