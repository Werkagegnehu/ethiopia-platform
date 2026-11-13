'use client';

// app/business-dashboard/page.tsx — Business Owner Overview Dashboard
// Replaces the previous single-file localStorage-only implementation.

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { MAIN_CATEGORIES, SAMPLE_CITIES } from '@/lib/sampleData';

interface OwnedBusiness {
  id: string;
  name: string;
  categoryName: string;
  cityName?: string;
  status: 'draft' | 'pending' | 'verified' | 'rejected' | 'suspended';
  viewCount: number;
  favoriteCount: number;
  reviewCount: number;
  createdAt: string;
  rejectionReason?: string;
}

const STATUS_INFO: Record<string, { label: string; color: string; icon: string }> = {
  draft:     { label: 'Draft',     color: 'bg-gray-100 text-gray-600',    icon: '📝' },
  pending:   { label: 'Pending',   color: 'bg-amber-100 text-amber-700',  icon: '⏳' },
  verified:  { label: 'Verified',  color: 'bg-emerald-100 text-emerald-700', icon: '✓' },
  rejected:  { label: 'Rejected',  color: 'bg-red-100 text-red-700',      icon: '✕' },
  suspended: { label: 'Suspended', color: 'bg-orange-100 text-orange-700', icon: '⚠️' },
};

export default function BusinessDashboardPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<OwnedBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createSuccess, setCreateSuccess] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  // Create form state
  const [formName, setFormName] = useState('');
  const [formCategoryId, setFormCategoryId] = useState(MAIN_CATEGORIES[0]?.id || '');
  const [formCity, setFormCity] = useState(SAMPLE_CITIES[0]?.name || '');
  const [formAddress, setFormAddress] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formPriceUnit, setFormPriceUnit] = useState('per night');

  const fetchBusinesses = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to load businesses.');
      setBusinesses(d.businesses || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load your listings.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchBusinesses(); }, [fetchBusinesses]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setCreateError(null);
    try {
      const cat = MAIN_CATEGORIES.find((c) => c.id === formCategoryId);
      const city = SAMPLE_CITIES.find((c) => c.name === formCity);
      const res = await fetch('/api/businesses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          categoryId: formCategoryId,
          categoryName: cat?.name || '',
          cityName: formCity,
          region: city?.region || '',
          address: formAddress,
          phone: formPhone,
          description: formDesc,
          priceAmount: formPrice,
          priceUnit: formPriceUnit,
          priceCurrency: 'ETB',
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to create listing.');
      setCreateSuccess(`"${formName}" submitted for verification. You'll be notified once reviewed.`);
      setShowCreateForm(false);
      setFormName(''); setFormAddress(''); setFormPhone(''); setFormDesc(''); setFormPrice('');
      await fetchBusinesses();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create listing.');
    } finally {
      setSubmitting(false);
    }
  };

  const totalViews = businesses.reduce((s, b) => s + (b.viewCount || 0), 0);
  const totalFavs = businesses.reduce((s, b) => s + (b.favoriteCount || 0), 0);
  const totalReviews = businesses.reduce((s, b) => s + (b.reviewCount || 0), 0);
  const pendingCount = businesses.filter((b) => b.status === 'pending').length;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-6 text-white">
        <h2 className="text-xl font-extrabold">Business Dashboard</h2>
        <p className="text-emerald-100 text-sm mt-1">
          Welcome, {user?.name?.split(' ')[0]}. Manage your listings and track your performance.
        </p>
      </div>

      {/* Alerts */}
      {createSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800 font-medium flex items-start gap-2">
          <span>✓</span>
          <span>{createSuccess}</span>
          <button onClick={() => setCreateSuccess(null)} className="ml-auto text-emerald-600">✕</button>
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 flex items-start gap-2">
          <span>⚠️</span>
          <span>{error}</span>
          <button onClick={fetchBusinesses} className="ml-auto text-red-700 font-bold underline">Retry</button>
        </div>
      )}

      {/* KPI stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: '🏢', label: 'Total Listings', value: businesses.length, color: 'bg-blue-50' },
          { icon: '👁️', label: 'Total Views', value: totalViews, color: 'bg-purple-50' },
          { icon: '❤️', label: 'Favorites', value: totalFavs, color: 'bg-red-50' },
          { icon: '⭐', label: 'Reviews', value: totalReviews, color: 'bg-amber-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${stat.color} mb-3`}>
              <span className="text-xl">{stat.icon}</span>
            </div>
            <p className="text-2xl font-extrabold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Listings */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900">My Listings</h3>
            {pendingCount > 0 && (
              <p className="text-xs text-amber-600 mt-0.5">⏳ {pendingCount} listing{pendingCount > 1 ? 's' : ''} pending verification</p>
            )}
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors"
          >
            {showCreateForm ? '✕ Cancel' : '+ Add Listing'}
          </button>
        </div>

        {/* Create Form */}
        {showCreateForm && (
          <div className="border-b border-gray-100 p-5 bg-gray-50">
            <h4 className="text-sm font-bold text-gray-800 mb-4">New Business Listing</h4>
            {createError && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700 mb-4">⚠️ {createError}</div>
            )}
            <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Business Name *</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  placeholder="e.g. Haile Grand Hotel"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Category *</label>
                <select
                  value={formCategoryId}
                  onChange={(e) => setFormCategoryId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  {MAIN_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">City *</label>
                <select
                  value={formCity}
                  onChange={(e) => setFormCity(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  {SAMPLE_CITIES.map((c) => (
                    <option key={c.id} value={c.name}>{c.name} ({c.region})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Address</label>
                <input
                  type="text"
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Street / area"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Phone</label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="+251 ..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Starting Price (ETB)</label>
                <input
                  type="number"
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="e.g. 3500"
                  min="0"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Price Unit</label>
                <select
                  value={formPriceUnit}
                  onChange={(e) => setFormPriceUnit(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option>per night</option>
                  <option>per person</option>
                  <option>per session</option>
                  <option>per visit</option>
                  <option>per month</option>
                  <option>per service</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  rows={3}
                  placeholder="Describe your business..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>
              <div className="sm:col-span-2 flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl disabled:opacity-50 transition-colors"
                >
                  {submitting ? 'Submitting…' : 'Submit for Verification'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-5 py-2.5 border border-gray-300 text-sm font-medium rounded-xl hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Listings table */}
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : businesses.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-4xl mb-2">🏢</div>
            <p className="text-gray-500 text-sm">No listings yet.</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="mt-3 text-emerald-600 font-semibold text-sm hover:underline"
            >
              Add your first business listing →
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {businesses.map((biz) => {
              const status = STATUS_INFO[biz.status] || STATUS_INFO.pending;
              return (
                <div key={biz.id} className="p-4 flex items-start sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-gray-900 truncate">{biz.name}</p>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${status.color}`}>
                        {status.icon} {status.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {biz.categoryName} · {biz.cityName || '—'} · {biz.viewCount} views · {biz.reviewCount} reviews
                    </p>
                    {biz.status === 'rejected' && biz.rejectionReason && (
                      <p className="text-xs text-red-600 mt-1 bg-red-50 px-2 py-1 rounded-lg">
                        Rejected: {biz.rejectionReason}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Link
                      href={`/business-dashboard/profile?id=${biz.id}`}
                      className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/business-dashboard/analytics?id=${biz.id}`}
                      className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      Analytics
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick tips */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
        <p className="text-sm font-bold text-blue-900 mb-2">📋 Verification Process</p>
        <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
          <li>New listings are reviewed by our verification team within 1–3 business days.</li>
          <li>Edits to verified listings (name, address, phone, website) trigger a re-review.</li>
          <li>Rejected listings show the reason — fix and resubmit from the Edit page.</li>
          <li>You'll receive a notification when your listing status changes.</li>
        </ul>
      </div>
    </div>
  );
}
