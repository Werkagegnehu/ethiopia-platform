'use client';

// app/business-dashboard/inquiries/page.tsx — Customer Inquiries & Messages

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Inquiry {
  id: string;
  businessId: string;
  senderName: string;
  senderEmail: string;
  message: string;
  ownerResponse?: string;
  isRead: boolean;
  createdAt: string;
}

export default function BusinessInquiriesPage() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchInquiries = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/inquiries');
      const data = await res.json();
      setInquiries(data.inquiries || []);
    } catch {} finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  const handleSendResponse = async (inquiryId: string) => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryId,
          ownerResponse: replyText.trim(),
        }),
      });
      if (res.ok) {
        setReplyingTo(null);
        setReplyText('');
        await fetchInquiries();
      }
    } catch {
      alert('Failed to send reply.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Customer Inquiries</h1>
          <p className="text-sm text-gray-500 mt-1">Direct inquiries, reservations, and questions from travelers.</p>
        </div>
        <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-3 py-1.5 rounded-xl border border-emerald-200">
          {inquiries.filter((i) => !i.ownerResponse).length} Awaiting Response
        </span>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading inquiries…</div>
        ) : inquiries.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">
            No customer inquiries yet. Inquiries sent from your public business page will appear here.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {inquiries.map((inq) => (
              <div key={inq.id} className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-gray-900 text-sm">{inq.senderName}</span>
                    <span className="text-xs text-gray-500 ml-2">({inq.senderEmail})</span>
                  </div>
                  <span className="text-xs text-gray-400">{new Date(inq.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-700 leading-relaxed">
                  {inq.message}
                </div>

                {inq.ownerResponse ? (
                  <div className="ml-4 pl-3 border-l-2 border-emerald-500 text-xs text-gray-600 space-y-1">
                    <span className="font-bold text-emerald-800">Your Response:</span>
                    <p>{inq.ownerResponse}</p>
                  </div>
                ) : replyingTo === inq.id ? (
                  <div className="ml-4 space-y-2">
                    <textarea
                      rows={3}
                      placeholder="Write your response to the traveler…"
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
                        onClick={() => handleSendResponse(inq.id)}
                        disabled={submitting}
                        className="px-4 py-1.5 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                      >
                        {submitting ? 'Sending…' : 'Send Response'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      onClick={() => {
                        setReplyingTo(inq.id);
                        setReplyText('');
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                    >
                      Answer Customer
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
