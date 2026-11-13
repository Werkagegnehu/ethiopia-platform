'use client';

// app/dashboard/reviews/page.tsx — My Reviews and Ratings

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { SAMPLE_BUSINESSES } from '@/lib/sampleData';

interface MyReview {
  id: string;
  businessId: string;
  rating: number;
  text?: string;
  ownerResponse?: string;
  createdAt: string;
}

export default function MyReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<MyReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<MyReview | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editText, setEditText] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews?userId=${user.id}`);
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch {} finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSaveEdit = async () => {
    if (!editingReview) return;
    setSaving(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: editingReview.id,
          rating: editRating,
          text: editText.trim(),
        }),
      });
      if (res.ok) {
        setEditingReview(null);
        await fetchReviews();
      }
    } catch {
      alert('Failed to update review.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete your review?')) return;
    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      if (res.ok) await fetchReviews();
    } catch {
      alert('Failed to delete review.');
    }
  };

  const getBusinessName = (bizId: string) => {
    const found = SAMPLE_BUSINESSES.find((b) => b.id === bizId || b.slug === bizId);
    return found ? found.name : `Listing (${bizId.slice(0, 10)})`;
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Reviews & Ratings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Ratings, reviews, and feedback you contributed to Ethiopian local businesses.
          </p>
        </div>
        <span className="text-xs bg-amber-50 text-amber-800 font-bold px-3 py-1.5 rounded-xl border border-amber-200">
          {reviews.length} Total Reviews
        </span>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading your reviews…</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">
            <span className="text-3xl block mb-2">⭐</span>
            You haven't written any reviews yet. Visit Ethiopian listings to share your feedback!
            <div className="mt-4">
              <Link href="/search" className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold inline-block">
                Find Places to Review
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((r) => {
              const bizName = getBusinessName(r.businessId);
              return (
                <div key={r.id} className="p-6 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/business/${r.businessId}`}
                        className="font-bold text-gray-900 text-base hover:text-emerald-700 transition"
                      >
                        {bizName} ↗
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-amber-400 text-sm font-bold tracking-tight">
                          {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="space-x-3 text-xs font-semibold">
                      <button
                        onClick={() => {
                          setEditingReview(r);
                          setEditRating(r.rating);
                          setEditText(r.text || '');
                        }}
                        className="text-emerald-600 hover:underline"
                      >
                        Edit Review
                      </button>
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-700 bg-gray-50/80 p-3.5 rounded-xl border border-gray-100 leading-relaxed">
                    {r.text || <span className="italic text-gray-400">Star rating only without written text.</span>}
                  </p>

                  {r.ownerResponse && (
                    <div className="ml-4 pl-3.5 border-l-2 border-emerald-500 text-xs text-gray-600 space-y-0.5 bg-emerald-50/40 p-2.5 rounded-r-xl">
                      <span className="font-bold text-emerald-800">Business Response:</span>
                      <p>{r.ownerResponse}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editingReview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">Edit Your Review</h2>
              <button onClick={() => setEditingReview(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setEditRating(star)}
                    className={`text-2xl transition hover:scale-110 ${star <= editRating ? 'text-amber-400' : 'text-gray-200'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Your Review</label>
              <textarea
                rows={4}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setEditingReview(null)}
                className="px-3.5 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="px-4 py-2 text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl disabled:opacity-50 shadow-sm"
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
