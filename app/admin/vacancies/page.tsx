'use client';

// app/admin/vacancies/page.tsx — System Admin Vacancy Approval & Moderation Console
// Allows System Administrators to inspect complete corporate job postings, verify labor compliance,
// approve vacancies for live publication, or request revisions with detailed reasons.

import { useState, useEffect, useCallback } from 'react';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface AdminVacancy {
  _id: string;
  businessId: string;
  businessName?: string;
  branchName?: string;
  title: string;
  department: string;
  cityName: string;
  employmentType: string;
  experienceLevel: string;
  salaryRange?: string;
  deadline?: string;
  responsibilities: string[];
  requirements: string[];
  description?: string;
  status: 'pending' | 'active' | 'closed' | 'rejected';
  rejectionReason?: string;
  adminNotes?: string;
  createdAt: string;
}

export default function AdminVacanciesPage() {
  const { showSuccess, showError, showInfo, confirmAction } = useAdminAlert();

  const [vacancies, setVacancies] = useState<AdminVacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('pending');

  // Inspection Modal
  const [inspectVacancy, setInspectVacancy] = useState<AdminVacancy | null>(null);

  // Reject / Revision Modal
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState('');
  const [actionInProgress, setActionInProgress] = useState(false);

  // Checklist states
  const [complianceChecklist, setComplianceChecklist] = useState({
    salaryCompliant: true,
    nonDiscriminatory: true,
    branchVerified: true,
  });

  const fetchVacancies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/business/vacancies');
      const data = await res.json();
      setVacancies(data.vacancies || []);
    } catch {
      showError('Error', 'Unable to fetch vacancies.');
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchVacancies();
  }, [fetchVacancies]);

  const handleApprove = async (vacancy: AdminVacancy) => {
    const confirmed = await confirmAction({
      title: 'Approve Job Vacancy?',
      message: `Approve "${vacancy.title}" for ${vacancy.branchName || vacancy.cityName}? This will immediately publish the position to job seekers and notify the enterprise department head.`,
      confirmText: 'Approve & Publish',
      danger: false,
    });
    if (!confirmed) return;

    setActionInProgress(true);
    try {
      const res = await fetch('/api/business/vacancies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vacancyId: vacancy._id,
          status: 'active',
          adminNotes: 'Approved by System Admin. Verified compliant with platform standards.',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve vacancy.');

      showSuccess(
        'Vacancy Approved & Published Live',
        `"${vacancy.title}" is now active. Real-time notifications dispatched to both System Admin and Department Head.`
      );

      setInspectVacancy(null);
      fetchVacancies();
    } catch (err: unknown) {
      showError('Approval Failed', err instanceof Error ? err.message : 'Error approving vacancy.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inspectVacancy || !revisionNotes.trim()) {
      showError('Reason Required', 'Please provide specific feedback for the business department head.');
      return;
    }

    setActionInProgress(true);
    try {
      const res = await fetch('/api/business/vacancies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vacancyId: inspectVacancy._id,
          status: 'rejected',
          rejectionReason: revisionNotes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to request revision.');

      showInfo(
        'Revision Notice Dispatched',
        `Revision request with reason dispatched to "${inspectVacancy.businessName}" owner & department head.`
      );

      setIsRevisionModalOpen(false);
      setRevisionNotes('');
      setInspectVacancy(null);
      fetchVacancies();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error updating vacancy.');
    } finally {
      setActionInProgress(false);
    }
  };

  const filtered = vacancies.filter((v) => filterStatus === 'all' || v.status === filterStatus);
  const pendingCount = vacancies.filter((v) => v.status === 'pending').length;
  const activeCount = vacancies.filter((v) => v.status === 'active').length;
  const rejectedCount = vacancies.filter((v) => v.status === 'rejected').length;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>💼</span> Corporate Vacancies Approval Queue
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Inspect all vacancy details, salary scales, and requirements before approving positions for live search across Ethiopia.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchVacancies()}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-gray-800 text-xs font-bold text-slate-700 dark:text-gray-300 hover:bg-slate-200 cursor-pointer flex items-center gap-1.5"
          >
            🔄 Refresh Queue
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Pending Review</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{pendingCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Live / Approved</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{activeCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase">Revisions Requested</span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{rejectedCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Total Submissions</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{vacancies.length}</div>
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-gray-800 pb-3">
        {[
          { id: 'pending', label: `Pending Approval (${pendingCount})` },
          { id: 'active', label: `Live & Active (${activeCount})` },
          { id: 'rejected', label: `Revisions (${rejectedCount})` },
          { id: 'all', label: `All (${vacancies.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterStatus === tab.id
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Vacancies List */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading approval queue...</div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-300 dark:border-gray-800">
          <div className="text-4xl mb-3">✅</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Queue Clear</h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
            No vacancies currently in "{filterStatus}" status.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((v) => (
            <div
              key={v._id}
              className="bg-white dark:bg-[#161b22] rounded-2xl border border-slate-200 dark:border-gray-800 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-black text-slate-900 dark:text-white">{v.title}</h2>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                    🏢 {v.branchName || v.cityName}
                  </span>
                  {v.status === 'pending' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      Pending Review
                    </span>
                  )}
                  {v.status === 'active' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                      Live
                    </span>
                  )}
                  {v.status === 'rejected' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      Revision Requested
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-gray-400 flex-wrap">
                  <span>Department: <strong>{v.department}</strong></span>
                  <span>Location: <strong>{v.cityName}</strong></span>
                  <span>Type: <strong>{v.employmentType}</strong></span>
                  <span>Level: <strong>{v.experienceLevel}</strong></span>
                  {v.salaryRange && <span>Salary: <strong>{v.salaryRange}</strong></span>}
                  {v.deadline && <span>Deadline: <strong>{new Date(v.deadline).toLocaleDateString()}</strong></span>}
                </div>

                {(v.rejectionReason || v.adminNotes) && (
                  <p className="text-xs text-rose-800 dark:text-rose-300 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20 font-medium">
                    <strong>Admin Rejection Note / Revision Request:</strong> {v.rejectionReason || v.adminNotes}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0 self-start md:self-center">
                <button
                  onClick={() => {
                    setInspectVacancy(v);
                    setIsRevisionModalOpen(false);
                    setRevisionNotes('');
                  }}
                  className="px-3.5 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>🔍</span> View & Verify
                </button>

                {v.status !== 'active' && (
                  <button
                    onClick={() => handleApprove(v)}
                    disabled={actionInProgress}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>✓</span> Approve
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full Vacancy Dossier Inspection Modal */}
      {inspectVacancy && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 w-full max-w-3xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
              <div>
                <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                  Corporate Vacancy Dossier
                </span>
                <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                  <span>💼</span> {inspectVacancy.title}
                </h3>
              </div>
              <button
                onClick={() => setInspectVacancy(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 flex items-center justify-center hover:bg-slate-200 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            {/* Content Breakdown */}
            <div className="mt-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Enterprise & Assignment
                  </span>
                  <p><strong className="text-slate-500">Employer:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectVacancy.businessName || 'Registered Enterprise'}</span></p>
                  <p><strong className="text-slate-500">Department:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectVacancy.department}</span></p>
                  <p><strong className="text-slate-500">Branch Location:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectVacancy.branchName || inspectVacancy.cityName} ({inspectVacancy.cityName})</span></p>
                  <p><strong className="text-slate-500">Submitted:</strong> <span className="text-slate-700 dark:text-gray-300">{new Date(inspectVacancy.createdAt).toLocaleDateString()}</span></p>
                </div>

                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800 space-y-2">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">
                    Terms & Compensation
                  </span>
                  <p><strong className="text-slate-500">Type:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectVacancy.employmentType}</span></p>
                  <p><strong className="text-slate-500">Experience:</strong> <span className="font-bold text-slate-900 dark:text-white">{inspectVacancy.experienceLevel}</span></p>
                  <p><strong className="text-slate-500">Salary Range:</strong> <span className="font-bold text-emerald-600 dark:text-emerald-400">{inspectVacancy.salaryRange || 'Negotiable'}</span></p>
                  {inspectVacancy.deadline && (
                    <p><strong className="text-slate-500">Application Deadline:</strong> <span className="font-bold text-amber-600">{new Date(inspectVacancy.deadline).toLocaleDateString()}</span></p>
                  )}
                </div>
              </div>

              {/* Responsibilities & Requirements */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-2">
                    Key Responsibilities ({inspectVacancy.responsibilities?.length || 0})
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-gray-300">
                    {inspectVacancy.responsibilities?.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-slate-200 dark:border-gray-800">
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-2">
                    Candidate Qualifications ({inspectVacancy.requirements?.length || 0})
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-gray-300">
                    {inspectVacancy.requirements?.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Labor Compliance Checklist */}
              <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-2xl">
                <span className="text-[11px] font-black uppercase text-emerald-900 dark:text-emerald-300 tracking-wider block mb-2">
                  Labor Compliance & Standards Verification Checklist
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={complianceChecklist.salaryCompliant}
                      onChange={(e) => setComplianceChecklist({ ...complianceChecklist, salaryCompliant: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Salary scale complies with standards</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={complianceChecklist.nonDiscriminatory}
                      onChange={(e) => setComplianceChecklist({ ...complianceChecklist, nonDiscriminatory: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Non-discriminatory job criteria</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-slate-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={complianceChecklist.branchVerified}
                      onChange={(e) => setComplianceChecklist({ ...complianceChecklist, branchVerified: e.target.checked })}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                    />
                    <span>Valid branch location in Ethiopia</span>
                  </label>
                </div>
              </div>

              {/* Revision Box if opened */}
              {isRevisionModalOpen && (
                <form onSubmit={handleRequestRevision} className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-rose-900 dark:text-rose-300 uppercase">
                      ⚠️ Rejection Reason & Revision Feedback
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsRevisionModalOpen(false)}
                      className="text-xs text-rose-600 hover:underline font-bold"
                    >
                      Cancel
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={revisionNotes}
                    onChange={(e) => setRevisionNotes(e.target.value)}
                    placeholder="Provide specific feedback for the corporate department head (e.g. Please clarify the minimum experience level and specify whether food/accommodation is provided for resort staff)."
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

            {/* Modal Actions */}
            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 dark:text-gray-400">
                🔔 Decisions dispatch real-time notifications to both the System Admin and Department Head.
              </span>

              <div className="flex items-center gap-2.5">
                {!isRevisionModalOpen && inspectVacancy.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => setIsRevisionModalOpen(true)}
                    className="px-4 py-2.5 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    ⚠️ Reject / Request Revision
                  </button>
                )}

                {inspectVacancy.status !== 'active' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(inspectVacancy)}
                    disabled={actionInProgress}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                  >
                    <span>✓</span> Approve & Publish Live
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
