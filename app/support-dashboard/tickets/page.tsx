'use client';

// app/support-dashboard/tickets/page.tsx — Support Tickets Full Queue Management

import { useState, useEffect, useCallback } from 'react';

interface TicketResponse {
  agentName: string;
  message: string;
  createdAt: string;
}

interface Ticket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  category: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  updatedAt: string;
  responses: TicketResponse[];
}

const STATUS_BADGES: Record<string, { label: string; color: string }> = {
  open: { label: 'Open', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  in_progress: { label: 'In Progress', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  resolved: { label: 'Resolved', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  closed: { label: 'Closed', color: 'bg-gray-100 text-gray-700 border-gray-200' },
};

const PRIORITY_BADGES: Record<string, { label: string; color: string }> = {
  low: { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  medium: { label: 'Medium', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  high: { label: 'High', color: 'bg-amber-50 text-amber-700 border-amber-200' },
  urgent: { label: 'Urgent', color: 'bg-rose-100 text-rose-800 border-rose-300 font-extrabold' },
};

const MACROS = [
  { label: 'Verification Update', text: 'Thank you for reaching out. Our local field verification team is reviewing this listing and will update the public record within 24 hours.' },
  { label: 'Tariff Cross-Check', text: 'We have initiated a price audit with the property reception desk to verify Ethiopian Birr and USD room rates.' },
  { label: 'Account Resolved', text: 'Your account credentials have been verified and updated. You can now access your dashboard without restrictions.' },
  { label: 'Request Documents', text: 'To proceed with this verification request, please upload a scanned copy of your valid Ministry of Tourism trade license.' },
];

export default function SupportTicketsQueuePage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Reply state
  const [replyText, setReplyText] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');
  const [newPriority, setNewPriority] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/support/tickets');
      const data = await res.json();
      setTickets(data.tickets || []);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const handleSelectTicket = (t: Ticket) => {
    setSelectedTicket(t);
    setReplyText('');
    setNewStatus(t.status);
    setNewPriority(t.priority);
    setActionSuccess(null);
  };

  const handleSendResponse = async () => {
    if (!selectedTicket) return;
    setSubmitting(true);
    setActionSuccess(null);

    try {
      const res = await fetch('/api/support/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedTicket.id,
          response: replyText.trim() || undefined,
          status: newStatus || undefined,
          priority: newPriority || undefined,
        }),
      });

      if (!res.ok) throw new Error('Failed to update ticket');

      setActionSuccess('Ticket response saved and status updated.');
      setReplyText('');
      await fetchTickets();

      // Update currently selected ticket in view
      setSelectedTicket((prev) =>
        prev
          ? {
              ...prev,
              status: (newStatus as any) || prev.status,
              priority: (newPriority as any) || prev.priority,
              responses: replyText.trim()
                ? [
                    ...prev.responses,
                    {
                      agentName: 'Support Agent',
                      message: replyText.trim(),
                      createdAt: new Date().toISOString(),
                    },
                  ]
                : prev.responses,
            }
          : null
      );
    } catch {
      alert('Error updating support ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter tickets
  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.subject.toLowerCase().includes(search.toLowerCase()) ||
      t.userName.toLowerCase().includes(search.toLowerCase()) ||
      t.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      t.id.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const openCount = tickets.filter((t) => t.status === 'open').length;
  const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
  const urgentCount = tickets.filter((t) => t.priority === 'urgent' && t.status !== 'resolved' && t.status !== 'closed').length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Support Tickets Queue</h1>
          <p className="text-sm text-gray-500 mt-1">
            Triage traveler inquiries, listing disputes, and priority customer escalations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {urgentCount > 0 && (
            <span className="text-xs bg-rose-50 text-rose-700 border border-rose-200 font-extrabold px-3 py-1.5 rounded-xl animate-pulse">
              🚨 {urgentCount} Urgent Tickets
            </span>
          )}
          <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 font-bold px-3 py-1.5 rounded-xl">
            {openCount} Open · {inProgressCount} In Progress
          </span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex-1 flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200">
          <span className="text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search tickets by subject, user name, email, or ticket ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold bg-white focus:outline-none"
          >
            <option value="all">All Statuses ({tickets.length})</option>
            <option value="open">Open ({openCount})</option>
            <option value="in_progress">In Progress ({inProgressCount})</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            <option value="general">General</option>
            <option value="business">Business & Listing</option>
            <option value="review">Review Dispute</option>
            <option value="account">Account & Security</option>
            <option value="billing">Tariffs / Billing</option>
          </select>
        </div>
      </div>

      {/* Main Grid: List & Detail Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Ticket List (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          {loading ? (
            <div className="p-12 text-center text-xs text-gray-500">Loading tickets queue…</div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-12 text-center text-xs text-gray-400">
              No tickets found matching your search and filter criteria.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 overflow-y-auto max-h-[640px]">
              {filteredTickets.map((t) => {
                const isSelected = selectedTicket?.id === t.id;
                const statusBadge = STATUS_BADGES[t.status] || STATUS_BADGES.open;
                const priorityBadge = PRIORITY_BADGES[t.priority] || PRIORITY_BADGES.medium;

                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTicket(t)}
                    className={`p-4 transition cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? 'bg-blue-50/60 border-l-4 border-l-blue-600'
                        : 'hover:bg-gray-50/70 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge.color}`}>
                          {statusBadge.label}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${priorityBadge.color}`}>
                          {priorityBadge.label}
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                          {t.category}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-gray-900 line-clamp-1">{t.subject}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mt-0.5">{t.message}</p>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-gray-400 border-t border-gray-50">
                      <span>👤 {t.userName || 'User'} ({t.userEmail})</span>
                      <span>💬 {t.responses?.length || 0} replies</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Ticket Details & Action Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          {!selectedTicket ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-gray-400">
              <span className="text-4xl block mb-2">🎫</span>
              <p className="font-bold text-gray-700 text-sm">Select a ticket from the queue</p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs">
                Click any ticket on the left to read user messages, post replies, and update ticket resolution status.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Ticket Header */}
              <div className="border-b border-gray-100 pb-3 flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-gray-400">#{selectedTicket.id.slice(-6)}</span>
                    <span className="text-xs font-bold text-gray-500 uppercase">· {selectedTicket.category}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-gray-900 mt-0.5">{selectedTicket.subject}</h2>
                  <p className="text-xs text-gray-500">
                    From <strong>{selectedTicket.userName}</strong> ({selectedTicket.userEmail})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-bold p-1"
                >
                  ✕
                </button>
              </div>

              {actionSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
                  ✓ {actionSuccess}
                </div>
              )}

              {/* Message thread */}
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    Original Message
                  </span>
                  <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap">{selectedTicket.message}</p>
                </div>

                {selectedTicket.responses && selectedTicket.responses.map((r, i) => (
                  <div key={i} className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-xl space-y-1">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-blue-900">{r.agentName}</span>
                      <span className="text-gray-400">{new Date(r.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-blue-950 leading-relaxed whitespace-pre-wrap">{r.message}</p>
                  </div>
                ))}
              </div>

              {/* Status and Priority Controls */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                    Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold bg-white"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                    Priority
                  </label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              {/* Quick response macros */}
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                  Quick Reply Macros
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {MACROS.map((m) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => setReplyText(m.text)}
                      className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-semibold rounded-lg transition"
                    >
                      + {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reply textarea */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                  Write Reply
                </label>
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type official support response to customer..."
                  className="w-full p-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSendResponse}
                  disabled={submitting}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {submitting ? 'Saving Updates…' : 'Submit Response & Update Status'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
