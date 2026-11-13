'use client';

// app/dashboard/support/page.tsx — Submit and view support tickets

import { useState, useEffect, useCallback } from 'react';

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  resolved: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-gray-100 text-gray-600',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-50 text-blue-700 border border-blue-200',
  high: 'bg-amber-50 text-amber-700 border border-amber-200',
  urgent: 'bg-red-50 text-red-700 border border-red-200 font-bold',
};

interface Ticket {
  id: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  priority: string;
  createdAt: string;
  responses: Array<{ agentName: string; message: string; createdAt: string }>;
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/support/tickets');
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to fetch tickets');
      setTickets(d.tickets || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, message, category, priority }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to submit ticket');
      setSuccess('Your support ticket has been submitted. Our team will review it shortly.');
      setSubject('');
      setMessage('');
      setCategory('general');
      setShowForm(false);
      await fetchTickets();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Support Tickets</h1>
          <p className="text-sm text-gray-500 mt-1">Get assistance with your account, listings, or bookings.</p>
        </div>
        <button
          onClick={() => {
            setShowForm((v) => !v);
            setSuccess(null);
            setError(null);
          }}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          {showForm ? '✕ Cancel' : '+ Open New Ticket'}
        </button>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-4 text-xs font-semibold">
          ✓ {success}
        </div>
      )}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-xl p-4 text-xs font-semibold">
          ⚠️ {error}
        </div>
      )}

      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">
            Create Support Ticket
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="general">General Inquiry</option>
                  <option value="business">Business & Listing Support</option>
                  <option value="review">Review Content Dispute</option>
                  <option value="account">Account Access & Security</option>
                  <option value="billing">Pricing / Tariff Discrepancy</option>
                  <option value="other">Other / Feedback</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Urgency / Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="low">Low Priority (General question)</option>
                  <option value="medium">Medium Priority (Standard issue)</option>
                  <option value="high">High Priority (Listing inaccurate / problem)</option>
                  <option value="urgent">Urgent (Immediate assistance required)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                maxLength={120}
                placeholder="Brief summary of your question or issue"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                Message Details
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={4}
                minLength={15}
                placeholder="Describe your issue with relevant URLs or business details..."
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-xs text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl disabled:opacity-50 transition shadow-sm"
              >
                {submitting ? 'Submitting…' : 'Submit Ticket'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm max-w-md mx-auto">
          <div className="text-4xl mb-2">🎫</div>
          <p className="text-gray-900 font-bold text-base">No support tickets opened yet</p>
          <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
            Need help navigating places or resolving account inquiries? Reach our Ethiopian support team.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition"
          >
            Create Your First Ticket →
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <button
                onClick={() => setExpanded(expanded === ticket.id ? null : ticket.id)}
                className="w-full text-left p-5 flex items-start justify-between gap-3 hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${STATUS_COLORS[ticket.status] || 'bg-gray-100'}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${PRIORITY_COLORS[ticket.priority] || 'bg-gray-100'}`}>
                      {ticket.priority} priority
                    </span>
                    <span className="text-xs text-gray-400 capitalize">· {ticket.category}</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900 mt-1 truncate">{ticket.subject}</p>
                  <p className="text-xs text-gray-400">{new Date(ticket.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="text-gray-400 text-sm font-bold flex-shrink-0 pt-1">
                  {expanded === ticket.id ? '▲ Collapse' : '▼ View thread'}
                </span>
              </button>

              {expanded === ticket.id && (
                <div className="px-5 pb-5 pt-3 border-t border-gray-100 space-y-4">
                  <div className="p-3.5 bg-gray-50 rounded-xl text-xs text-gray-700 leading-relaxed border border-gray-100">
                    <span className="font-bold text-gray-800 block mb-1">Your Inquiry:</span>
                    {ticket.message}
                  </div>

                  {ticket.responses && ticket.responses.length > 0 ? (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Agent Responses</p>
                      {ticket.responses.map((r, i) => (
                        <div key={i} className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3.5 space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-emerald-800">Support Agent: {r.agentName}</span>
                            <span className="text-gray-400 text-[10px]">{new Date(r.createdAt).toLocaleString()}</span>
                          </div>
                          <p className="text-xs text-gray-800 leading-relaxed">{r.message}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-amber-50/50 border border-amber-200/60 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                      <span>⏳</span>
                      <span>Ticket assigned to support queue. An agent will respond shortly.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
