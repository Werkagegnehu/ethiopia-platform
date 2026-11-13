'use client';

// app/admin/verifications/page.tsx — Enterprise Corporate Verification & Certification Command Center
// Allows System Administrators to inspect submitted corporate dossiers (TIN, Department Head,
// official websites, branch network) before granting certified verified status or requesting revisions.

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface VerifierBusiness {
  id: string;
  name: string;
  categoryName: string;
  cityName?: string;
  address?: string;
  status: string;
  verificationStatus?: string;
  tinNumber?: string;
  departmentHead?: string;
  phone?: string;
  website?: string;
  description?: string;
  officialDocumentsUrl?: string;
  rejectionReason?: string;
  createdAt: string;
}

export default function AdminVerificationsPage() {
  const { showSuccess, showError, showInfo, confirmAction } = useAdminAlert();

  const [businesses, setBusinesses] = useState<VerifierBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'verified' | 'all'>('pending');
  const [actionInProgress, setActionInProgress] = useState(false);

  // Full Inspection Modal state
  const [inspectBiz, setInspectBiz] = useState<VerifierBusiness | null>(null);

  // Revision modal state
  const [isRevisionOpen, setIsRevisionOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState('');

  // Checklist states inside inspection
  const [checklist, setChecklist] = useState({
    tinVerified: true,
    deptHeadVerified: true,
    telecomActive: true,
    addressConfirmed: true,
  });

  const fetchVerifications = useCallback(async () => {
    setLoading(true);
    try {
      const statusParam = filter === 'all' ? '' : `&status=${filter}`;
      const res = await fetch(`/api/businesses?all=true${statusParam}&limit=50`);
      const data = await res.json();
      setBusinesses(data.businesses || []);
    } catch {
      showError('Queue Error', 'Unable to load verification records.');
    } finally {
      setLoading(false);
    }
  }, [filter, showError]);

  useEffect(() => {
    fetchVerifications();
  }, [fetchVerifications]);

  const handleApproveBusiness = async (biz: VerifierBusiness) => {
    const confirmed = await confirmAction({
      title: 'Certify & Verify Enterprise',
      message: `Approve "${biz.name}" and grant official certified status? This will publish the full verified company profile, display the certified shield badge, and notify the owner & department head.`,
      confirmText: 'Approve & Certify',
      danger: false,
    });
    if (!confirmed) return;

    setActionInProgress(true);
    try {
      const res = await fetch(`/api/businesses/${biz.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'verified',
          verificationStatus: 'verified',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to verify business.');

      showSuccess(
        'Enterprise Officially Verified',
        `"${biz.name}" is now certified. Real-time notifications dispatched to both System Admin and Department Head.`
      );

      setInspectBiz(null);
      fetchVerifications();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error approving business.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleSendRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectBiz || !revisionNotes.trim()) {
      showError('Reason Required', 'Please detail the specific reason for requesting revisions.');
      return;
    }

    setActionInProgress(true);
    try {
      const res = await fetch(`/api/businesses/${inspectBiz.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'rejected',
          verificationStatus: 'rejected',
          rejectionReason: revisionNotes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status.');

      showInfo(
        'Revision Request Dispatched',
        `Feedback with detailed reason sent to "${inspectBiz.name}" owner & department head.`
      );

      setIsRevisionOpen(false);
      setRevisionNotes('');
      setInspectBiz(null);
      fetchVerifications();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error updating business.');
    } finally {
      setActionInProgress(false);
    }
  };

  const pendingCount = businesses.filter((b) => b.status === 'pending').length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <span>🛡️</span> Corporate Verification & Certification Command
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Inspect all real commercial credentials, TIN records, Department Head sign-offs, and official websites before granting certification.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/vacancies"
            className="px-4 py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 text-slate-700 dark:text-gray-300 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            💼 Vacancies Queue →
          </Link>
          <button
            onClick={() => fetchVerifications()}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Mandatory Standards Card */}
      <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-gray-800 rounded-2xl p-5 shadow-xs">
        <h2 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider mb-2.5">
          Enterprise Verification Protocols
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-gray-900/60 rounded-xl border border-slate-100 dark:border-gray-800 flex items-center gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-slate-700 dark:text-gray-300">TIN & Legal Trade Entity Match</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-gray-900/60 rounded-xl border border-slate-100 dark:border-gray-800 flex items-center gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-slate-700 dark:text-gray-300">Department Head Sign-off</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-gray-900/60 rounded-xl border border-slate-100 dark:border-gray-800 flex items-center gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-slate-700 dark:text-gray-300">Official Telecom Line Active</span>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-gray-900/60 rounded-xl border border-slate-100 dark:border-gray-800 flex items-center gap-2">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-slate-700 dark:text-gray-300">Multi-Party Notifications Sent</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-gray-800 pb-3">
        {[
          { id: 'pending' as const, label: `Pending Verification (${pendingCount})` },
          { id: 'verified' as const, label: 'Officially Verified' },
          { id: 'all' as const, label: 'All Dossiers' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Verification Queue Table */}
      <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-gray-800 rounded-3xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading verification dossier queue…</div>
        ) : businesses.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No enterprises match this status filter.</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-gray-800">
            {businesses.map((b) => (
              <div
                key={b.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-gray-900/50 transition-colors"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-base font-black text-slate-900 dark:text-white">{b.name}</h2>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                      {b.categoryName}
                    </span>
                    {b.status === 'pending' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                        Pending Review
                      </span>
                    )}
                    {b.status === 'verified' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        Officially Verified
                      </span>
                    )}
                    {b.status === 'rejected' && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                        Revision Requested
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3.5 text-xs text-slate-500 dark:text-gray-400 flex-wrap">
                    <span>📍 {b.cityName || 'Ethiopia'}</span>
                    {b.departmentHead && <span>👤 Dept Head: <strong className="text-slate-800 dark:text-gray-200">{b.departmentHead}</strong></span>}
                    {b.tinNumber && <span>🏛️ TIN: <strong className="text-slate-800 dark:text-gray-200">{b.tinNumber}</strong></span>}
                    {b.phone && <span>📞 {b.phone}</span>}
                    {b.website && (
                      <a href={b.website} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline flex items-center gap-1">
                        🌐 Official Web ↗
                      </a>
                    )}
                  </div>

                  {b.rejectionReason && (
                    <p className="text-xs text-rose-800 dark:text-rose-300 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20 font-medium">
                      <strong>Rejection Reason / Required Revisions:</strong> {b.rejectionReason}
                    </p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 self-start md:self-center">
                  <button
                    onClick={() => {
                      setInspectBiz(b);
                      setIsRevisionOpen(false);
                      setRevisionNotes('');
                    }}
                    className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🔍</span> View & Verify Dossier
                  </button>

                  {b.status !== 'verified' && (
                    <button
                      onClick={() => handleApproveBusiness(b)}
                      disabled={actionInProgress}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <span>🛡️</span> Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Dossier Inspection & Verification Modal */}
      {inspectBiz && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 w-full max-w-3xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                  Official Corporate Dossier
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                  <span>🏢</span> {inspectBiz.name}
                </h3>
              </div>
              <button
                onClick={() => setInspectBiz(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 flex items-center justify-center hover:bg-slate-200 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            {/* Dossier Details Grid */}
            <div className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Commercial & Tax Identity
                  </span>
                  <p><strong className="text-slate-500">Legal Name:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectBiz.name}</span></p>
                  <p><strong className="text-slate-500">Industry:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectBiz.categoryName}</span></p>
                  <p><strong className="text-slate-500">Tax ID (TIN):</strong> <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">{inspectBiz.tinNumber || 'Pending Submission'}</span></p>
                  {inspectBiz.officialDocumentsUrl && (
                    <p>
                      <strong className="text-slate-500">License Document:</strong>{' '}
                      <a href={inspectBiz.officialDocumentsUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-bold">
                        View License Document ↗
                      </a>
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Department Head & Contact
                  </span>
                  <p><strong className="text-slate-500">Department Head:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectBiz.departmentHead || 'Not specified'}</span></p>
                  <p><strong className="text-slate-500">Official Phone:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectBiz.phone || 'None provided'}</span></p>
                  <p><strong className="text-slate-500">Headquarters:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectBiz.address || inspectBiz.cityName}</span></p>
                  {inspectBiz.website && (
                    <p>
                      <strong className="text-slate-500">Official Website:</strong>{' '}
                      <a href={inspectBiz.website} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline font-bold">
                        {inspectBiz.website} ↗
                      </a>
                    </p>
                  )}
                </div>
              </div>

              {/* Description */}
              {inspectBiz.description && (
                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                    Corporate Overview & Standards
                  </span>
                  <p className="text-slate-700 dark:text-gray-300 leading-relaxed font-medium">
                    {inspectBiz.description}
                  </p>
                </div>
              )}

              {/* Real Verification Checklist */}
              <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-2xl">
                <span className="text-[11px] font-black uppercase text-emerald-900 dark:text-emerald-300 tracking-wider block mb-2">
                  Mandatory Verification Checklist (Check all that apply)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={checklist.tinVerified}
                      onChange={(e) => setChecklist({ ...checklist, tinVerified: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>TIN validated against Ministry of Revenue records</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={checklist.deptHeadVerified}
                      onChange={(e) => setChecklist({ ...checklist, deptHeadVerified: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Department Head identity & authorization confirmed</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={checklist.telecomActive}
                      onChange={(e) => setChecklist({ ...checklist, telecomActive: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Ethio Telecom active corporate phone line tested</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={checklist.addressConfirmed}
                      onChange={(e) => setChecklist({ ...checklist, addressConfirmed: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Physical headquarters & city branch mapped</span>
                  </label>
                </div>
              </div>

              {/* Revision Box if opened */}
              {isRevisionOpen && (
                <form onSubmit={handleSendRevision} className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase">
                      ⚠️ Rejection Reason & Instructions for Department Head
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsRevisionOpen(false)}
                      className="text-xs text-rose-600 hover:underline font-bold"
                    >
                      Cancel Rejection
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={revisionNotes}
                    onChange={(e) => setRevisionNotes(e.target.value)}
                    placeholder="Clearly specify the required corrections (e.g. Please upload an official scanned copy of your commercial registration certificate and provide a valid 10-digit TIN)."
                    className="w-full px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-gray-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none leading-relaxed"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={actionInProgress}
                      className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md cursor-pointer disabled:opacity-50"
                    >
                      {actionInProgress ? 'Sending...' : 'Confirm Rejection & Send Reason Notification'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-gray-400">
                🔔 Actions dispatch real-time notifications to both the System Admin and Department Head.
              </span>

              <div className="flex items-center gap-2.5">
                {!isRevisionOpen && inspectBiz.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => setIsRevisionOpen(true)}
                    className="px-4 py-2.5 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    ⚠️ Reject / Request Revision
                  </button>
                )}

                {inspectBiz.status !== 'verified' && (
                  <button
                    type="button"
                    onClick={() => handleApproveBusiness(inspectBiz)}
                    disabled={actionInProgress}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    <span>🛡️</span> Approve & Certify Enterprise
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
