'use client';

// app/business-dashboard/reviews/page.tsx — Reviews & Customer Feedback

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Review {
  id: string;
  businessId: string;
  userName: string;
  rating: number;
  text?: string;
  ownerResponse?: string;
  ownerResponseAt?: string;
  createdAt: string;
}

export default function BusinessReviewsPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportModalReview, setReportModalReview] = useState<Review | null>(null);
  const [reportReason, setReportReason] = useState('');

  const fetchBusinesses = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      const list = data.businesses || [];
      setBusinesses(list);
      if (list[0]) {
        setSelectedId(list[0].id);
        fetchReviewsForBiz(list[0].id);
      }
    } catch {} finally {
      setLoading(false);
    }
  }, [user]);

  const fetchReviewsForBiz = async (bizId: string) => {
    try {
      const res = await fetch(`/api/reviews?businessId=${bizId}`);
      const data = await res.json();
      setReviews(data.reviews || []);
    } catch {}
  };

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const handleSelectBiz = (id: string) => {
    setSelectedId(id);
    fetchReviewsForBiz(id);
  };

  const handlePostReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId,
          ownerResponse: replyText.trim(),
        }),
      });
      if (res.ok) {
        setReplyingTo(null);
        setReplyText('');
        await fetchReviewsForBiz(selectedId);
      }
    } catch {
      alert('Failed to post response.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!reportModalReview || !reportReason.trim()) return;
    try {
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: 'review',
          targetId: reportModalReview.id,
          reason: reportReason.trim(),
        }),
      });
      alert('Report submitted for moderation investigation.');
      setReportModalReview(null);
      setReportReason('');
    } catch {
      alert('Failed to submit report.');
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Customer Reviews & Ratings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Build guest trust by replying directly to traveler reviews and feedback.
          </p>
        </div>
        {businesses.length > 1 && (
          <select
            value={selectedId}
            onChange={(e) => handleSelectBiz(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs bg-white font-bold"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-slate-700 leading-relaxed">
        <strong>Integrity Policy:</strong> Business owners can respond publicly to reviews. In accordance with platform policy, authentic reviews cannot be removed simply due to critical ratings. If a review contains abusive language or spam, report it for moderator investigation.
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">
            No reviews yet for this listing. As travelers visit and review, they will appear here.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((r) => (
              <div key={r.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-900 text-sm">{r.userName}</span>
                    <span className="text-amber-400 text-sm ml-2">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => setReportModalReview(r)}
                      className="text-xs text-gray-400 hover:text-rose-600 font-semibold"
                    >
                      Report
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-700 leading-relaxed bg-gray-50 p-3 rounded-xl">
                  {r.text || <span className="italic text-gray-400">Star rating only (no written review).</span>}
                </p>

                {r.ownerResponse ? (
                  <div className="ml-4 pl-3 border-l-2 border-emerald-500 text-xs text-gray-600 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-800">Your Official Response</span>
                      <button
                        onClick={() => {
                          setReplyingTo(r.id);
                          setReplyText(r.ownerResponse || '');
                        }}
                        className="text-[11px] text-emerald-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                    <p>{r.ownerResponse}</p>
                  </div>
                ) : replyingTo === r.id ? (
                  <div className="ml-4 space-y-2">
                    <textarea
                      rows={3}
                      placeholder="Write your polite and professional response to the traveler…"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full p-3 border border-gray-200 rounded-xl text-xs focus:outline-none"
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setReplyingTo(null)}
                        className="px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 rounded-lg"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handlePostReply(r.id)}
                        disabled={submitting}
                        className="px-4 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                      >
                        {submitting ? 'Posting…' : 'Post Response'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      onClick={() => {
                        setReplyingTo(r.id);
                        setReplyText('');
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                    >
                      Reply to Review
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Modal */}
      {reportModalReview && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-gray-900">Report Inappropriate Review</h2>
            <p className="text-xs text-gray-500">
              State the policy violation (e.g. offensive profanity, false identity, extortion attempt).
            </p>
            <textarea
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Provide reason for moderation review…"
              className="w-full p-3 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setReportModalReview(null)}
                className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReport}
                className="px-4 py-1.5 text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 rounded-xl"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
