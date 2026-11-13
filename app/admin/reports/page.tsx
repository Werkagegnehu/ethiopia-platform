'use client';

// app/admin/reports/page.tsx — User Reports & Platform Moderation

import { useState, useEffect, useCallback } from 'react';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface Report {
  id: string;
  reporterId: string;
  reporterEmail: string;
  targetType: 'business' | 'review' | 'user';
  targetId: string;
  reason: string;
  details?: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  resolvedBy?: string;
  resolutionNote?: string;
  createdAt: string;
}

const STATUS_BADGES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  investigating: 'bg-blue-100 text-blue-800 border-blue-200',
  resolved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  dismissed: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function AdminReportsPage() {
  const { showSuccess, showError } = useAdminAlert();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set('status', filterStatus);
      if (filterType) params.set('targetType', filterType);

      const res = await fetch(`/api/reports?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load reports.');
      setReports(data.reports || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching reports.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterType]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleUpdateStatus = async (status: 'resolved' | 'dismissed' | 'investigating') => {
    if (!selectedReport) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: selectedReport.id,
          status,
          resolutionNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update report.');

      showSuccess('Report Updated', `Report status changed to "${status}".`);
      setSelectedReport(null);
      setResolutionNote('');
      await fetchReports();
    } catch (err) {
      showError('Update Failed', err instanceof Error ? err.message : 'Update error.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Reports & Disputed Content</h1>
          <p className="text-sm text-gray-500 mt-1">
            Investigate flagged businesses, incorrect locations, and inappropriate user reviews.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-wrap gap-3">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </select>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white"
        >
          <option value="">All Target Types</option>
          <option value="business">Businesses</option>
          <option value="review">Reviews</option>
          <option value="user">Users</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading reports queue…</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600 text-sm">{error}</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">No reports currently in queue.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/75 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5">Target</th>
                  <th className="px-5 py-3.5">Reason & Details</th>
                  <th className="px-5 py-3.5">Reporter</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-5 py-3.5 font-bold text-gray-900 uppercase text-[11px]">
                      {r.targetType} <span className="text-gray-400 font-mono text-[10px] block">ID: {r.targetId.slice(-6)}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-gray-900">{r.reason}</div>
                      {r.details && <div className="text-gray-500 text-[11px] mt-0.5 line-clamp-1">{r.details}</div>}
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{r.reporterEmail}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${STATUS_BADGES[r.status] || 'bg-gray-100'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => {
                          setSelectedReport(r);
                          setResolutionNote(r.resolutionNote || '');
                        }}
                        className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition"
                      >
                        Investigate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Investigation Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">Resolve Content Report</h2>
              <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl space-y-1 text-xs">
              <p><strong>Target Type:</strong> {selectedReport.targetType.toUpperCase()}</p>
              <p><strong>Target ID:</strong> <span className="font-mono">{selectedReport.targetId}</span></p>
              <p><strong>Reason:</strong> {selectedReport.reason}</p>
              {selectedReport.details && <p><strong>Details:</strong> {selectedReport.details}</p>}
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Resolution Note</label>
              <textarea
                rows={3}
                placeholder="Explain the finding or corrective action taken…"
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleUpdateStatus('dismissed')}
                className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Dismiss Report
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleUpdateStatus('investigating')}
                  className="px-3 py-1.5 text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-xl"
                >
                  Mark In Progress
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleUpdateStatus('resolved')}
                  className="px-4 py-1.5 text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 rounded-xl"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
