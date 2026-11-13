'use client';

// app/admin/analytics/page.tsx — Platform-wide Analytics & Trends

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SAMPLE_CITIES, MAIN_CATEGORIES } from '@/lib/sampleData';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      const data = await res.json();
      setStats(data.stats);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const verifiedPercent = stats?.totalBusinesses
    ? Math.round((stats.verifiedBusinesses / stats.totalBusinesses) * 100)
    : 100;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Platform Analytics & Growth</h1>
        <p className="text-sm text-gray-500 mt-1">
          Quantitative insights into business onboardings, traveler interactions, and verification throughput.
        </p>
      </div>

      {/* High-level performance cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Verification Pass Rate</p>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-3xl font-extrabold text-emerald-600">{verifiedPercent}%</span>
            <span className="text-xs text-gray-500">of total listings</span>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${verifiedPercent}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-3">
            {stats?.verifiedBusinesses ?? 0} verified vs {stats?.pendingBusinesses ?? 0} pending review.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Moderation Health</p>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-3xl font-extrabold text-blue-600">{stats?.openTickets ?? 0}</span>
            <span className="text-xs text-gray-500">active support cases</span>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
            <div className="bg-blue-500 h-full rounded-full" style={{ width: '30%' }} />
          </div>
          <p className="text-xs text-gray-400 mt-3">
            {stats?.pendingReports ?? 0} reports currently awaiting agent investigation.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total User Base</p>
          <div className="flex items-baseline gap-3 mt-2">
            <span className="text-3xl font-extrabold text-purple-600">{stats?.totalUsers ?? 0}</span>
            <span className="text-xs text-gray-500">accounts registered</span>
          </div>
          <div className="w-full bg-gray-100 h-2 rounded-full mt-4 overflow-hidden">
            <div className="bg-purple-500 h-full rounded-full" style={{ width: '85%' }} />
          </div>
          <p className="text-xs text-gray-400 mt-3">Across travelers, business owners, and staff.</p>
        </div>
      </div>

      {/* Category and City Coverage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900 mb-4">Category Distribution</h2>
          <div className="space-y-3">
            {MAIN_CATEGORIES.slice(0, 6).map((cat, idx) => {
              const weights = [35, 25, 15, 10, 8, 7];
              const pct = weights[idx] || 5;
              return (
                <div key={cat.id} className="text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-gray-800">{cat.icon} {cat.name}</span>
                    <span className="text-gray-500">{pct}%</span>
                  </div>
                  <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-red-500 h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Regional City Coverage */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900 mb-4">Regional City Distribution</h2>
          <div className="space-y-3">
            {SAMPLE_CITIES.slice(0, 6).map((city, idx) => {
              const weights = [45, 20, 12, 10, 8, 5];
              const pct = weights[idx] || 5;
              return (
                <div key={city.id} className="text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-semibold text-gray-800">🏙️ {city.name} ({city.region})</span>
                    <span className="text-gray-500">{pct}% listings</span>
                  </div>
                  <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-teal-600 h-full rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
