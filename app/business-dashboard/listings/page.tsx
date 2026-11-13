'use client';

// app/business-dashboard/listings/page.tsx — My Business Listings

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

interface Business {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  cityName?: string;
  status: 'draft' | 'pending' | 'verified' | 'rejected' | 'suspended';
  rating?: number;
  reviewCount: number;
  viewCount: number;
  rejectionReason?: string;
  createdAt: string;
}

const STATUS_INFO: Record<string, { label: string; color: string; icon: string }> = {
  draft:     { label: 'Draft',     color: 'bg-gray-100 text-gray-700', icon: '📝' },
  pending:   { label: 'Pending Verification', color: 'bg-amber-100 text-amber-800', icon: '⏳' },
  verified:  { label: 'Verified',  color: 'bg-emerald-100 text-emerald-800', icon: '✓' },
  rejected:  { label: 'Rejected',  color: 'bg-rose-100 text-rose-800', icon: '✕' },
  suspended: { label: 'Suspended', color: 'bg-red-100 text-red-800', icon: '⚠️' },
};

export default function BusinessListingsPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchListings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load listings.');
      setListings(data.businesses || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching listings.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Business Listings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your registered venues, track verification progress, and update details.
          </p>
        </div>
        <Link
          href="/business-dashboard"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          + Add New Business
        </Link>
      </div>

      {loading ? (
        <div className="p-12 text-center text-xs text-gray-500">Loading your business properties…</div>
      ) : error ? (
        <div className="p-6 bg-red-50 text-red-700 rounded-xl text-xs">{error}</div>
      ) : listings.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
          <span className="text-4xl block mb-2">🏢</span>
          <h2 className="font-bold text-gray-900 text-base">No registered businesses yet</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Get your hotel, tour company, restaurant, or transport agency discovered by thousands of travelers exploring Ethiopia.
          </p>
          <Link
            href="/business-dashboard"
            className="inline-block mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((b) => {
            const st = STATUS_INFO[b.status] || STATUS_INFO.draft;
            return (
              <div key={b.id} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h2 className="font-bold text-gray-900 text-base">{b.name}</h2>
                      <p className="text-xs text-gray-500">{b.categoryName} • {b.cityName || 'Ethiopia'}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${st.color}`}>
                      <span>{st.icon}</span> {st.label}
                    </span>
                  </div>

                  {b.status === 'rejected' && b.rejectionReason && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 mb-4">
                      <strong>Rejection Note:</strong> {b.rejectionReason}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 my-4 p-3 bg-gray-50 rounded-xl text-xs text-gray-600">
                    <div>👁️ {b.viewCount} Views</div>
                    <div>⭐ {b.rating ? `${b.rating} (${b.reviewCount})` : '0 Reviews'}</div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-xs font-semibold">
                  <Link
                    href={`/business-dashboard/profile?id=${b.id}`}
                    className="text-emerald-600 hover:text-emerald-700 font-bold"
                  >
                    Edit Details →
                  </Link>
                  {b.status === 'verified' && (
                    <Link
                      href={`/business/${b.slug}`}
                      target="_blank"
                      className="text-gray-400 hover:text-gray-600"
                    >
                      Public Page ↗
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
