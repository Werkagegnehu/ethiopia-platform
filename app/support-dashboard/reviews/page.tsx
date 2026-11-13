'use client';

// app/support-dashboard/reviews/page.tsx — Flagged Review Moderation

import { useState, useEffect, useCallback } from 'react';

interface Review {
  id: string;
  businessId: string;
  userName: string;
  rating: number;
  text?: string;
  isHidden: boolean;
  reportCount: number;
  createdAt: string;
}

export default function SupportReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reviews?limit=30');
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleHide = async (r: Review) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: r.id,
          isHidden: !r.isHidden,
        }),
      });
      if (res.ok) await fetchReviews();
    } catch {
      alert('Failed to update review visibility.');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Review Content Moderation</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review reported feedback, hide profanity or fraudulent reviews, and escalate policy violations.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">No reviews found.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((r) => (
              <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 text-sm">{r.userName}</span>
                    <span className="text-amber-400 text-xs font-bold">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </span>
                    <span className="text-gray-400 text-xs">{new Date(r.createdAt).toLocaleDateString()}</span>
                    {r.isHidden && (
                      <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                        Hidden
                      </span>
                    )}
                    {r.reportCount > 0 && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                        ⚠️ {r.reportCount} flags
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-700 bg-gray-50 p-3 rounded-xl mt-1">
                    {r.text || <span className="italic text-gray-400">Rating only.</span>}
                  </p>
                </div>

                <div className="flex-shrink-0">
                  <button
                    onClick={() => handleToggleHide(r)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      r.isHidden
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    {r.isHidden ? 'Restore Review' : 'Hide from Public'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
