'use client';

// app/support-dashboard/page.tsx — Support Agent / Moderator Dashboard

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  { heading: 'Support', items: [
    { href: '/support-dashboard', label: 'All Tickets', icon: '🎫' },
    { href: '/support-dashboard/reports', label: 'Reports', icon: '🚩' },
    { href: '/support-dashboard/reviews', label: 'Flagged Reviews', icon: '⭐' },
  ]},
];

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  resolved: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-gray-100 text-gray-600',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-gray-500',
  medium: 'text-amber-600',
  high: 'text-orange-600',
  urgent: 'text-red-600 font-bold',
};

interface Ticket {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  category: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  responses: Array<{ agentName: string; message: string; createdAt: string }>;
}

export default function SupportDashboardPage() {
  return <SupportContent />;
}

function SupportContent() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [response, setResponse] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');
  const [newPriority, setNewPriority] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = filterStatus ? `/api/support/tickets?status=${filterStatus}` : '/api/support/tickets';
      const res = await fetch(url);
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setTickets(d.tickets || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tickets.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchTickets(); }, [fetchTickets]);

  const handleUpdate = async () => {
    if (!selected) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/support/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selected.id,
          status: newStatus || undefined,
          priority: newPriority || undefined,
          response: response.trim() || undefined,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setSuccessMsg('Ticket updated successfully.');
      setResponse('');
      setNewStatus('');
      setNewPriority('');
      await fetchTickets();
      // Refresh selected
      const updated = await fetch('/api/support/tickets').then((r) => r.json());
      const t = (updated.tickets || []).find((t: Ticket) => t.id === selected.id);
      if (t) setSelected(t);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const openCount = tickets.filter((t) => t.status === 'open').length;
  const urgentCount = tickets.filter((t) => t.priority === 'urgent').length;

  return (
    <div className="flex h-full">
      {/* Left panel */}
      <div className="w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-gray-900">Support Tickets</h2>
              <p className="text-xs text-gray-500">
                {openCount} open · {urgentCount > 0 && <span className="text-red-600">{urgentCount} urgent</span>}
              </p>
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {successMsg && (
          <div className="mx-3 mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 font-medium">
            ✓ {successMsg}
            <button onClick={() => setSuccessMsg(null)} className="ml-1">✕</button>
          </div>
        )}
        {error && (
          <div className="mx-3 mt-3 bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : tickets.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-2">🎫</div>
            <p className="text-gray-500 text-sm">No tickets match your filter.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <button
                  onClick={() => { setSelected(ticket); setNewStatus(ticket.status); setNewPriority(ticket.priority); }}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${selected?.id === ticket.id ? 'bg-blue-50' : ''}`}
                >
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[ticket.status] || ''}`}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                    <span className={`text-[11px] font-medium ${PRIORITY_COLORS[ticket.priority] || ''}`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900 truncate">{ticket.subject}</p>
                  <p className="text-xs text-gray-500 truncate">{ticket.userName} · {ticket.category}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">{new Date(ticket.createdAt).toLocaleDateString()}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right: Ticket detail */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {!selected ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="text-5xl mb-3">💬</div>
            <p className="text-gray-600 font-medium">Select a ticket to view and respond.</p>
          </div>
        ) : (
          <div className="p-5 space-y-5 max-w-2xl">
            {/* Ticket info */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900">{selected.subject}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    From: <span className="font-medium text-gray-700">{selected.userName}</span> ({selected.userEmail}) · {selected.category}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[selected.status] || ''}`}>
                    {selected.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700">
                {selected.message}
              </div>
              <p className="text-xs text-gray-400 mt-2">Submitted {new Date(selected.createdAt).toLocaleString()}</p>
            </div>

            {/* Previous responses */}
            {selected.responses.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
                <h4 className="text-sm font-bold text-gray-900 mb-3">Conversation</h4>
                <div className="space-y-3">
                  {selected.responses.map((r, i) => (
                    <div key={i} className="bg-blue-50 border border-blue-100 rounded-xl p-3">
                      <p className="text-xs font-bold text-blue-700">{r.agentName} · {new Date(r.createdAt).toLocaleString()}</p>
                      <p className="text-sm text-gray-700 mt-1">{r.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Update form */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h4 className="text-sm font-bold text-gray-900 mb-4">Update Ticket</h4>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">Response (optional)</label>
                <textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  rows={4}
                  placeholder="Type your response to the user…"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              <button
                onClick={handleUpdate}
                disabled={submitting}
                className="mt-4 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
