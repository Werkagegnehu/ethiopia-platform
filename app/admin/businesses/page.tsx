'use client';

// app/admin/businesses/page.tsx — Platform-wide Business Listing Management

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { MAIN_CATEGORIES } from '@/lib/sampleData';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface AdminBusiness {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  cityName?: string;
  region?: string;
  status: 'draft' | 'pending' | 'verified' | 'rejected' | 'suspended';
  isFeatured: boolean;
  isActive: boolean;
  rating?: number;
  reviewCount: number;
  viewCount: number;
  createdAt: string;
  phone?: string;
}

const STATUS_BADGES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending: 'bg-amber-100 text-amber-800',
  verified: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  suspended: 'bg-red-100 text-red-800 font-bold',
};

export default function AdminBusinessesPage() {
  const { showSuccess, showError, confirmAction } = useAdminAlert();
  const [businesses, setBusinesses] = useState<AdminBusiness[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchBusinesses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ all: 'true', page: page.toString(), limit: '20' });
      if (filterStatus) params.set('status', filterStatus);
      if (filterCategory) params.set('category', filterCategory);
      if (search.trim()) params.set('q', search.trim());

      const res = await fetch(`/api/businesses?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch businesses.');
      setBusinesses(data.businesses || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading businesses.');
    } finally {
      setLoading(false);
    }
  }, [page, filterStatus, filterCategory, search]);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    const isDangerous = newStatus === 'rejected' || newStatus === 'suspended';
    const confirmed = await confirmAction({
      title: `${newStatus.toUpperCase()} Business Listing`,
      message: `Are you sure you want to change the status of this listing to "${newStatus}"?`,
      details: isDangerous ? 'This action impacts public search results and business access.' : undefined,
      confirmText: `Set to ${newStatus}`,
      danger: isDangerous,
      requireWord: isDangerous ? newStatus.toUpperCase() : undefined,
    });

    if (!confirmed) return;

    try {
      const res = await fetch(`/api/businesses/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Status update failed.');

      showSuccess('Listing Updated', `Business listing status set to "${newStatus}".`);
      await fetchBusinesses();
    } catch (err) {
      showError('Update Failed', err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleToggleFeatured = async (biz: AdminBusiness) => {
    try {
      const res = await fetch(`/api/businesses/${biz.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !biz.isFeatured }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed.');

      showSuccess(
        biz.isFeatured ? 'Standard Listing' : 'Featured Listing',
        `Listing "${biz.name}" is now ${!biz.isFeatured ? 'featured on the homepage' : 'set to standard rank'}.`
      );
      await fetchBusinesses();
    } catch (err) {
      showError('Action Failed', err instanceof Error ? err.message : 'Failed to update featured flag.');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Platform Directory & Businesses</h1>
          <p className="text-sm text-gray-500 mt-1">
            Global business oversight, promotion controls, and suspension actions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-gray-100 text-gray-700 font-bold px-3 py-1.5 rounded-xl border border-gray-200">
            {total} registered listings
          </span>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-semibold flex items-center justify-between">
          <span>✓ {actionSuccess}</span>
          <button onClick={() => setActionSuccess(null)} className="text-emerald-600 hover:underline text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <span className="absolute left-3.5 top-2.5 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="Search listings by title or keywords…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 focus:outline-none"
          >
            <option value="">All Categories</option>
            {MAIN_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearch('');
              setFilterStatus('');
              setFilterCategory('');
              setPage(1);
            }}
            className="px-3 py-2 text-xs font-semibold text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading business entries…</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600 text-sm">{error}</div>
        ) : businesses.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">No businesses found matching filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/75 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5">Business</th>
                  <th className="px-5 py-3.5">Category & Location</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Engagement</th>
                  <th className="px-5 py-3.5">Featured</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {businesses.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-gray-900 text-sm">{b.name}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">Phone: {b.phone || 'None'}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-gray-800">{b.categoryName}</div>
                      <div className="text-[11px] text-gray-500">{b.cityName || 'Ethiopia'}{b.region ? `, ${b.region}` : ''}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_BADGES[b.status] || 'bg-gray-100'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="text-gray-700">👁️ {b.viewCount} views</div>
                      <div className="text-gray-500">⭐ {b.rating ? `${b.rating} (${b.reviewCount})` : 'No reviews'}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleToggleFeatured(b)}
                        className={`text-base transition ${b.isFeatured ? 'opacity-100 hover:opacity-80' : 'opacity-25 hover:opacity-75'}`}
                        title={b.isFeatured ? 'Click to unfeature' : 'Click to feature'}
                      >
                        ⭐
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      {b.status !== 'verified' && (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'verified')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                        >
                          Approve
                        </button>
                      )}
                      {b.status !== 'suspended' ? (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'suspended')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateStatus(b.id, 'verified')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-lg transition"
                        >
                          Restore
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-xs text-gray-500">
          <span>Showing page {page} of {Math.max(1, Math.ceil(total / 20))}</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              disabled={page * 20 >= total}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
