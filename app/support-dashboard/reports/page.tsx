'use client';

// app/support-dashboard/reports/page.tsx — Support Reports Investigation

import { useState, useEffect, useCallback } from 'react';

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

export default function SupportReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports');
      const data = await res.json();
      setReports(data.reports || []);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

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
      if (res.ok) {
        setSelectedReport(null);
        setResolutionNote('');
        await fetchReports();
      }
    } catch {
      alert('Failed to update report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Traveler Reports & Inaccurate Information</h1>
        <p className="text-sm text-gray-500 mt-1">
          Investigate reports about closed venues, incorrect phone numbers, wrong coordinates, and offensive content.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading reports queue…</div>
        ) : reports.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">No pending reports to investigate.</div>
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
                    <td className="px-5 py-3.5 font-bold text-gray-900 uppercase">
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

      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">Report Case Details</h2>
              <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl space-y-1 text-xs">
              <p><strong>Target:</strong> {selectedReport.targetType.toUpperCase()} ({selectedReport.targetId})</p>
              <p><strong>Reason:</strong> {selectedReport.reason}</p>
              {selectedReport.details && <p><strong>Details:</strong> {selectedReport.details}</p>}
              <p><strong>Reporter:</strong> {selectedReport.reporterEmail}</p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">Resolution Case Notes</label>
              <textarea
                rows={3}
                placeholder="Document your findings or outreach to the business owner…"
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleUpdateStatus('dismissed')}
                className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Dismiss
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
