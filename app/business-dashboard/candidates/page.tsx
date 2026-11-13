'use client';

// app/business-dashboard/candidates/page.tsx — HR Expert Candidate & Job Seeker Screening Portal
// Enables HR Experts and Managers to review applicants, shortlist, extend offers,
// or reject candidates with constructive, mandatory feedback reasons.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAdminAlert } from '@/context/AdminAlertContext';
import Link from 'next/link';

interface CandidateApplication {
  _id: string;
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  businessId: string;
  businessName: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  candidateCity?: string;
  experienceYears?: number;
  coverLetter?: string;
  resumeUrl?: string;
  status: 'applied' | 'under_review' | 'shortlisted' | 'hired' | 'rejected';
  rejectionReason?: string;
  reviewedByExpertName?: string;
  hiredByManagerName?: string;
  createdAt: string;
}

export default function BusinessCandidatesPage() {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useAdminAlert();

  const [applications, setApplications] = useState<CandidateApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionInProgress, setActionInProgress] = useState(false);

  // Inspection modal state
  const [selectedApp, setSelectedApp] = useState<CandidateApplication | null>(null);

  // Rejection modal state
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [candidateRejectReason, setCandidateRejectReason] = useState('');

  const loadApplications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/business/applications');
      const data = await res.json();
      setApplications(data.applications || []);
    } catch {
      showError('Error', 'Unable to load candidate applications.');
    } finally {
      setLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleUpdateStatus = async (
    app: CandidateApplication,
    newStatus: 'shortlisted' | 'hired' | 'rejected',
    reason?: string
  ) => {
    setActionInProgress(true);
    try {
      const res = await fetch('/api/business/applications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app._id || app.id,
          status: newStatus,
          rejectionReason: reason,
          reviewerName: user?.name || 'HR Expert',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update candidate status.');

      if (newStatus === 'shortlisted') {
        showSuccess(
          'Candidate Shortlisted',
          `${app.candidateName} has been shortlisted for "${app.vacancyTitle}". Notification dispatched to candidate.`
        );
      } else if (newStatus === 'hired') {
        showSuccess(
          'Job Offer Extended',
          `Offer extended to ${app.candidateName} for "${app.vacancyTitle}". Notification dispatched to candidate.`
        );
      } else if (newStatus === 'rejected') {
        showInfo(
          'Rejection Feedback Sent',
          `Constructive feedback dispatched to ${app.candidateName}: "${reason}".`
        );
      }

      setIsRejectOpen(false);
      setCandidateRejectReason('');
      setSelectedApp(null);
      loadApplications();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error updating candidate.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !candidateRejectReason.trim()) {
      showError('Reason Required', 'Please provide constructive feedback for the candidate.');
      return;
    }
    handleUpdateStatus(selectedApp, 'rejected', candidateRejectReason.trim());
  };

  const filtered = applications.filter((a) => {
    const matchesStatus = filterStatus === 'all' || a.status === filterStatus;
    const matchesSearch =
      a.candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.vacancyTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.candidateEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.candidateCity && a.candidateCity.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const appliedCount = applications.filter((a) => a.status === 'applied').length;
  const shortlistedCount = applications.filter((a) => a.status === 'shortlisted').length;
  const hiredCount = applications.filter((a) => a.status === 'hired').length;
  const rejectedCount = applications.filter((a) => a.status === 'rejected').length;

  const getStatusBadge = (status: CandidateApplication['status']) => {
    switch (status) {
      case 'applied':
        return { label: 'New Applicant', color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30' };
      case 'shortlisted':
        return { label: '⭐ Shortlisted', color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' };
      case 'hired':
        return { label: '🎊 Offer Extended', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30' };
      case 'rejected':
        return { label: '⚠️ Rejected with Feedback', color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' };
      default:
        return { label: 'Under Review', color: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30' };
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>🎯</span> HR Expert Candidate Screening Portal
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Review job applicants, inspect candidate CVs, shortlist talent, or provide constructive rejection reasons.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/business-dashboard/vacancies"
            className="px-4 py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 text-slate-700 dark:text-gray-300 rounded-xl text-xs font-bold transition cursor-pointer"
          >
            💼 Manage Vacancies →
          </Link>
          <button
            onClick={() => loadApplications()}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">New Applicants</span>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400 mt-1">{appliedCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Shortlisted</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{shortlistedCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase">Offers Extended</span>
          <div className="text-2xl font-black text-purple-600 dark:text-purple-400 mt-1">{hiredCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase">Rejections Sent</span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{rejectedCount}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search candidate name, vacancy, city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          />
          <span className="absolute left-3 top-2.5 text-xs text-slate-400">🔍</span>
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: `All (${applications.length})` },
            { id: 'applied', label: `New (${appliedCount})` },
            { id: 'shortlisted', label: `Shortlisted (${shortlistedCount})` },
            { id: 'hired', label: `Hired (${hiredCount})` },
            { id: 'rejected', label: `Rejected (${rejectedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                filterStatus === tab.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Candidate Applications List */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading candidate applications...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-300 dark:border-gray-800">
          <div className="text-4xl mb-3">📁</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Applications Found</h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
            {searchQuery ? 'No candidates match your search.' : 'No candidates have applied to your vacancies in this category yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => {
            const badge = getStatusBadge(app.status);
            return (
              <div
                key={app._id || app.id}
                className="bg-white dark:bg-[#161b22] p-5 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs hover:border-slate-300 dark:hover:border-gray-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-base font-black text-slate-900 dark:text-white">{app.candidateName}</h2>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                      Applied for: {app.vacancyTitle}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3.5 text-xs text-slate-500 dark:text-gray-400 flex-wrap">
                    <span>✉️ {app.candidateEmail}</span>
                    {app.candidatePhone && <span>📞 {app.candidatePhone}</span>}
                    {app.candidateCity && <span>📍 {app.candidateCity}</span>}
                    {app.experienceYears !== undefined && (
                      <span>💼 Experience: <strong>{app.experienceYears} yrs</strong></span>
                    )}
                    <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                  </div>

                  {app.rejectionReason && (
                    <p className="text-xs text-rose-800 dark:text-rose-300 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/25 font-medium leading-relaxed">
                      <strong>⚠️ Rejection Feedback Dispatched to Candidate:</strong> {app.rejectionReason}
                    </p>
                  )}
                </div>

                {/* HR Expert Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 self-start md:self-center">
                  <button
                    onClick={() => {
                      setSelectedApp(app);
                      setIsRejectOpen(false);
                      setCandidateRejectReason('');
                    }}
                    className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <span>🔍</span> Review Dossier
                  </button>

                  {app.status !== 'shortlisted' && app.status !== 'hired' && (
                    <button
                      onClick={() => handleUpdateStatus(app, 'shortlisted')}
                      disabled={actionInProgress}
                      className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                    >
                      <span>⭐</span> Shortlist
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate Dossier Inspection & Action Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                  Candidate Evaluation Dossier
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                  <span>👤</span> {selectedApp.candidateName}
                </h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 flex items-center justify-center hover:bg-slate-200 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Candidate Profile
                  </span>
                  <p><strong className="text-slate-500">Target Vacancy:</strong> <span className="font-bold text-slate-900 dark:text-white">{selectedApp.vacancyTitle}</span></p>
                  <p><strong className="text-slate-500">Employer:</strong> <span className="font-bold text-slate-900 dark:text-white">{selectedApp.businessName}</span></p>
                  <p><strong className="text-slate-500">Location:</strong> <span className="font-bold text-slate-900 dark:text-white">{selectedApp.candidateCity}</span></p>
                  <p><strong className="text-slate-500">Experience:</strong> <span className="font-bold text-slate-900 dark:text-white">{selectedApp.experienceYears || '1+'} years</span></p>
                </div>

                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Contact & Documentation
                  </span>
                  <p><strong className="text-slate-500">Email:</strong> <span className="font-bold text-slate-900 dark:text-white">{selectedApp.candidateEmail}</span></p>
                  <p><strong className="text-slate-500">Phone:</strong> <span className="font-bold text-slate-900 dark:text-white">{selectedApp.candidatePhone || 'Not provided'}</span></p>
                  {selectedApp.resumeUrl && (
                    <p>
                      <strong className="text-slate-500">Resume / CV Link:</strong>{' '}
                      <a href={selectedApp.resumeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-bold">
                        Open Candidate CV Document ↗
                      </a>
                    </p>
                  )}
                  <p><strong className="text-slate-500">Applied Date:</strong> <span className="text-slate-700 dark:text-gray-300">{new Date(selectedApp.createdAt).toLocaleDateString()}</span></p>
                </div>
              </div>

              {/* Cover Letter */}
              {selectedApp.coverLetter && (
                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1">
                    Candidate Statement & Cover Letter
                  </span>
                  <p className="text-slate-700 dark:text-gray-300 leading-relaxed font-medium">
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

              {/* Rejection Form Box if open */}
              {isRejectOpen && (
                <form onSubmit={handleRejectSubmit} className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase">
                      ⚠️ Constructive Rejection Reason for Candidate
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsRejectOpen(false)}
                      className="text-xs text-rose-600 hover:underline font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={candidateRejectReason}
                    onChange={(e) => setCandidateRejectReason(e.target.value)}
                    placeholder="Provide constructive feedback for the job seeker (e.g. While your hospitality background is impressive, this leadership role requires a minimum of 3 years luxury resort management experience in Ethiopia)."
                    className="w-full px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-gray-900 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none leading-relaxed"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={actionInProgress}
                      className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md cursor-pointer disabled:opacity-50"
                    >
                      {actionInProgress ? 'Sending...' : 'Confirm Rejection & Send Feedback to Candidate'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Modal Actions */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-gray-400">
                🔔 Decisions dispatch real-time notifications to the candidate job seeker.
              </span>

              <div className="flex items-center gap-2">
                {!isRejectOpen && selectedApp.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => setIsRejectOpen(true)}
                    className="px-3.5 py-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    ⚠️ Reject with Reason
                  </button>
                )}

                {selectedApp.status !== 'shortlisted' && selectedApp.status !== 'hired' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedApp, 'shortlisted')}
                    disabled={actionInProgress}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <span>⭐</span> Shortlist
                  </button>
                )}

                {selectedApp.status !== 'hired' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedApp, 'hired')}
                    disabled={actionInProgress}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <span>🤝</span> Extend Offer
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
