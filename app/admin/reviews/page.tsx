'use client';

// app/admin/reviews/page.tsx — Review Moderation & Oversight

import { useState, useEffect, useCallback } from 'react';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface ManagedReview {
  id: string;
  businessId: string;
  userName: string;
  rating: number;
  text?: string;
  isHidden: boolean;
  reportCount: number;
  ownerResponse?: string;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const { showSuccess, showError, confirmAction } = useAdminAlert();
  const [reviews, setReviews] = useState<ManagedReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/reviews?page=${page}&limit=20`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load reviews.');
      setReviews(data.reviews || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching reviews.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleToggleHide = async (review: ManagedReview) => {
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: review.id,
          isHidden: !review.isHidden,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed.');

      showSuccess(
        review.isHidden ? 'Review Visible' : 'Review Hidden',
        `Review by ${review.userName} is now ${review.isHidden ? 'publicly visible' : 'hidden from public view'}.`
      );
      await fetchReviews();
    } catch (err) {
      showError('Action Failed', err instanceof Error ? err.message : 'Failed to update review visibility.');
    }
  };

  const handleDelete = async (id: string, reviewerName: string = 'User') => {
    const confirmed = await confirmAction({
      title: 'Delete Review Permanently',
      message: `Are you sure you want to permanently delete this review by ${reviewerName}?`,
      details: 'This action will update the business average rating and cannot be undone.',
      confirmText: 'Delete Permanently',
      danger: true,
      requireWord: 'DELETE',
    });

    if (!confirmed) return;

    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed.');

      showSuccess('Review Deleted', 'The review was successfully deleted from the platform.');
      await fetchReviews();
    } catch (err) {
      showError('Delete Failed', err instanceof Error ? err.message : 'Failed to delete review.');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Review Moderation</h1>
          <p className="text-sm text-gray-500 mt-1">
            Monitor traveler reviews, remove abusive or fraudulent content, and maintain review integrity.
          </p>
        </div>
        <span className="text-xs bg-gray-100 text-gray-700 font-bold px-3 py-1.5 rounded-xl border border-gray-200">
          {total} total reviews
        </span>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading reviews…</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600 text-sm">{error}</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">No reviews found.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((r) => (
              <div key={r.id} className="p-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-gray-50/50 transition">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-900 text-sm">{r.userName}</span>
                    <span className="text-amber-500 text-sm font-bold">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </span>
                    <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    {r.isHidden && (
                      <span className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                        Hidden from public
                      </span>
                    )}
                    {r.reportCount > 0 && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                        ⚠️ {r.reportCount} reports
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-xl border border-gray-100">
                    {r.text || <span className="italic text-gray-400">Rating only (no written review).</span>}
                  </p>

                  {r.ownerResponse && (
                    <div className="ml-4 pl-3 border-l-2 border-emerald-500 text-xs text-gray-600">
                      <span className="font-bold text-emerald-800">Owner Response:</span> {r.ownerResponse}
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleToggleHide(r)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      r.isHidden
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                    }`}
                  >
                    {r.isHidden ? 'Unhide' : 'Hide Review'}
                  </button>
                  <button
                    onClick={() => handleDelete(r.id, r.userName)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 transition cursor-pointer"
                  >
                    Delete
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
