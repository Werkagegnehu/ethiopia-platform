'use client';

// app/business-dashboard/corporate-governance/page.tsx — Internal Multi-Tier Corporate Governance Console
// Implements the Department Head -> HR Manager Sign-Off -> Around Ethiopia System Administration Pipeline.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAdminAlert } from '@/context/AdminAlertContext';
import Link from 'next/link';

interface WorkflowBusiness {
  _id: string;
  id: string;
  name: string;
  cityName: string;
  categoryName: string;
  status: string;
  internalApprovalStatus?: 'department_draft' | 'pending_manager' | 'manager_approved' | 'manager_rejected';
  internalDepartmentHeadName?: string;
  internalManagerName?: string;
  internalRejectionReason?: string;
  tinNumber?: string;
  phone?: string;
  createdAt: string;
}

interface WorkflowVacancy {
  _id: string;
  id: string;
  title: string;
  department: string;
  cityName: string;
  employmentType: string;
  salaryRange?: string;
  status: string;
  internalApprovalStatus?: 'department_draft' | 'pending_manager' | 'manager_approved' | 'manager_rejected';
  internalDepartmentHeadName?: string;
  internalManagerName?: string;
  internalRejectionReason?: string;
  createdAt: string;
}

export default function CorporateGovernancePage() {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useAdminAlert();

  // Active workspace role view: Department Head vs HR Manager
  const [activeRole, setActiveRole] = useState<'DEPARTMENT_HEAD' | 'HR_MANAGER'>('HR_MANAGER');

  const [businesses, setBusinesses] = useState<WorkflowBusiness[]>([]);
  const [vacancies, setVacancies] = useState<WorkflowVacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionInProgress, setActionInProgress] = useState(false);

  // Manager Reject Modal State
  const [rejectItem, setRejectItem] = useState<{ type: 'business' | 'vacancy'; id: string; name: string } | null>(null);
  const [managerReason, setManagerReason] = useState('');

  const loadWorkflowData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/business/workflow');
      const data = await res.json();
      setBusinesses(data.businesses || []);
      setVacancies(data.vacancies || []);
    } catch {
      showError('Data Error', 'Unable to load internal corporate workflow records.');
    } finally {
      setLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    loadWorkflowData();
  }, [loadWorkflowData]);

  // Department Head submits item to HR Manager
  const handleSubmitToManager = async (type: 'business' | 'vacancy', itemId: string) => {
    setActionInProgress(true);
    try {
      const res = await fetch('/api/business/workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          itemId,
          departmentHeadName: user?.name || 'Department Head',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit to manager.');

      showSuccess('Submitted to Manager', 'Item sent to HR Manager for internal company sign-off.');
      loadWorkflowData();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error submitting to manager.');
    } finally {
      setActionInProgress(false);
    }
  };

  // HR Manager Approves item (Forwards to Around Ethiopia System Admin)
  const handleManagerApprove = async (type: 'business' | 'vacancy', itemId: string, title: string) => {
    setActionInProgress(true);
    try {
      const res = await fetch('/api/business/workflow', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          itemId,
          action: 'approve',
          managerName: user?.name || 'HR Manager',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve item.');

      showSuccess(
        'Manager Sign-off Granted',
        `"${title}" endorsed by HR Manager. Formally submitted to Around Ethiopia System Admin for platform verification.`
      );
      loadWorkflowData();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error granting sign-off.');
    } finally {
      setActionInProgress(false);
    }
  };

  // HR Manager Rejects item with Reason (Sends feedback back to Department Head)
  const handleManagerRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectItem || !managerReason.trim()) {
      showError('Reason Required', 'Please provide feedback for the department head.');
      return;
    }

    setActionInProgress(true);
    try {
      const res = await fetch('/api/business/workflow', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: rejectItem.type,
          itemId: rejectItem.id,
          action: 'reject',
          managerName: user?.name || 'HR Manager',
          rejectionReason: managerReason.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject item.');

      showInfo(
        'Internal Rejection Dispatched',
        `Revision request and reason sent to the Department Head for "${rejectItem.name}".`
      );
      setRejectItem(null);
      setManagerReason('');
      loadWorkflowData();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error rejecting item.');
    } finally {
      setActionInProgress(false);
    }
  };

  const getInternalBadge = (status?: string) => {
    switch (status) {
      case 'pending_manager':
        return { label: '⏳ Pending Manager Review', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' };
      case 'manager_approved':
        return { label: '✓ Manager Approved ➔ Sent to System Admin', color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30' };
      case 'manager_rejected':
        return { label: '⚠️ Internal Revision Requested', color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30' };
      default:
        return { label: '📝 Department Draft', color: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30' };
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>🏛️</span> Internal Corporate Governance Pipeline
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Department Head Drafts ➔ HR Manager Approval ➔ Around Ethiopia System Administration Platform Verification.
          </p>
        </div>

        {/* Corporate Role Switcher */}
        <div className="p-1 bg-slate-100 dark:bg-gray-800 rounded-2xl flex items-center gap-1 border border-slate-200 dark:border-gray-700 self-start sm:self-center">
          <button
            onClick={() => setActiveRole('HR_MANAGER')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              activeRole === 'HR_MANAGER'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-gray-300 hover:text-slate-900'
            }`}
          >
            <span>👔</span> HR Manager Review Desk
          </button>
          <button
            onClick={() => setActiveRole('DEPARTMENT_HEAD')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              activeRole === 'DEPARTMENT_HEAD'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-gray-300 hover:text-slate-900'
            }`}
          >
            <span>👑</span> Department Head Workspace
          </button>
        </div>
      </div>

      {/* Visual Pipeline Progression Tracker */}
      <div className="p-5 bg-gradient-to-r from-emerald-500/10 via-blue-500/10 to-purple-500/10 rounded-2xl border border-emerald-500/25">
        <span className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-300 tracking-wider block mb-3">
          End-to-End Multi-Tier Approval Protocol
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-white/80 dark:bg-gray-900/80 rounded-xl border border-slate-200 dark:border-gray-800 shadow-2xs">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-[10px]">1</span>
              <span>Department Head Proposal</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-1">
              Department leaders enter hotel, resort, branch, or vacancy details and submit up to the Manager.
            </p>
          </div>

          <div className="p-3 bg-white/80 dark:bg-gray-900/80 rounded-xl border border-slate-200 dark:border-gray-800 shadow-2xs">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px]">2</span>
              <span>HR Manager Internal Review</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-1">
              Manager verifies company budget & compliance. Can <strong>Approve</strong> or <strong>Reject with Reason</strong>.
            </p>
          </div>

          <div className="p-3 bg-white/80 dark:bg-gray-900/80 rounded-xl border border-slate-200 dark:border-gray-800 shadow-2xs">
            <div className="flex items-center gap-2 font-black text-slate-900 dark:text-white">
              <span className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 flex items-center justify-center text-[10px]">3</span>
              <span>Around Ethiopia System Admin</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-1">
              Platform Admin audits full dossier, grants Verified Shield Badge 🛡️, and publishes company live.
            </p>
          </div>
        </div>
      </div>

      {/* Role-Specific Overview Banner */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#161b22] border border-slate-200 dark:border-gray-800 shadow-xs flex items-start gap-3.5">
        <span className="text-2xl">
          {activeRole === 'HR_MANAGER' ? '👔' : '👑'}
        </span>
        <div className="text-xs">
          <p className="font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            {activeRole === 'HR_MANAGER'
              ? 'HR Manager Internal Sign-off Authority'
              : 'Department Head Operational Proposals'}
          </p>
          <p className="text-slate-500 dark:text-gray-400 mt-0.5 leading-relaxed">
            {activeRole === 'HR_MANAGER'
              ? 'As HR Manager, you hold exclusive authority to endorse establishment profiles and vacancies before they leave your enterprise and enter the Around Ethiopia platform review queue.'
              : 'As Department Head, you can draft corporate proposals, enter job openings, and submit them directly to your company Manager for internal sign-off.'}
          </p>
        </div>
      </div>

      {/* Section 1: Establishment & Resort Registrations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>🏢</span> Company / Establishment Profiles
          </h2>
          <Link
            href="/business-dashboard/verification"
            className="text-xs font-bold text-emerald-600 hover:underline"
          >
            Edit Official Dossier →
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading company profiles...</div>
        ) : businesses.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-200 dark:border-gray-800 text-xs text-slate-400">
            No establishments currently in workflow.
          </div>
        ) : (
          <div className="space-y-3">
            {businesses.map((biz) => {
              const badge = getInternalBadge(biz.internalApprovalStatus);
              return (
                <div
                  key={biz._id || biz.id}
                  className="bg-white dark:bg-[#161b22] rounded-2xl border border-slate-200 dark:border-gray-800 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-black text-slate-900 dark:text-white">{biz.name}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${badge.color}`}>
                        {badge.label}
                      </span>
                      {biz.status === 'verified' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          🛡️ Around Ethiopia Verified Live
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3.5 text-xs text-slate-500 dark:text-gray-400 flex-wrap">
                      <span>📍 {biz.cityName}</span>
                      <span>🏷️ {biz.categoryName}</span>
                      {biz.tinNumber && <span>🏛️ TIN: <strong>{biz.tinNumber}</strong></span>}
                      {biz.internalDepartmentHeadName && (
                        <span>Drafted by: <strong>{biz.internalDepartmentHeadName}</strong></span>
                      )}
                      {biz.internalManagerName && (
                        <span>Manager Sign-off: <strong>{biz.internalManagerName}</strong></span>
                      )}
                    </div>

                    {biz.internalRejectionReason && (
                      <p className="text-xs text-rose-800 dark:text-rose-300 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/25 font-medium leading-relaxed">
                        <strong>⚠️ Manager Rejection Feedback:</strong> {biz.internalRejectionReason}
                      </p>
                    )}
                  </div>

                  {/* Actions depending on active role */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Department Head Actions */}
                    {activeRole === 'DEPARTMENT_HEAD' && (
                      <>
                        {(!biz.internalApprovalStatus || biz.internalApprovalStatus === 'department_draft' || biz.internalApprovalStatus === 'manager_rejected') && (
                          <button
                            onClick={() => handleSubmitToManager('business', biz._id || biz.id)}
                            disabled={actionInProgress}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer disabled:opacity-50"
                          >
                            Submit to HR Manager
                          </button>
                        )}
                      </>
                    )}

                    {/* HR Manager Actions */}
                    {activeRole === 'HR_MANAGER' && (
                      <>
                        {biz.internalApprovalStatus === 'pending_manager' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleManagerApprove('business', biz._id || biz.id, biz.name)}
                              disabled={actionInProgress}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <span>✓</span> Endorse & Send to Admin
                            </button>
                            <button
                              onClick={() => {
                                setRejectItem({ type: 'business', id: biz._id || biz.id, name: biz.name });
                                setManagerReason('');
                              }}
                              disabled={actionInProgress}
                              className="px-3 py-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-bold hover:bg-rose-50 cursor-pointer"
                            >
                              Reject with Reason
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Department Vacancies Approval Pipeline */}
      <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-gray-800">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>💼</span> Corporate Job Vacancies Pipeline
          </h2>
          <Link
            href="/business-dashboard/vacancies"
            className="text-xs font-bold text-emerald-600 hover:underline"
          >
            Post New Vacancy →
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading vacancies...</div>
        ) : vacancies.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-200 dark:border-gray-800 text-xs text-slate-400">
            No vacancies currently in workflow.
          </div>
        ) : (
          <div className="space-y-3">
            {vacancies.map((vac) => {
              const badge = getInternalBadge(vac.internalApprovalStatus);
              return (
                <div
                  key={vac._id || vac.id}
                  className="bg-white dark:bg-[#161b22] rounded-2xl border border-slate-200 dark:border-gray-800 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h3 className="text-base font-black text-slate-900 dark:text-white">{vac.title}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${badge.color}`}>
                        {badge.label}
                      </span>
                      {vac.status === 'active' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          Active on Around Ethiopia
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3.5 text-xs text-slate-500 dark:text-gray-400 flex-wrap">
                      <span>🏢 Department: <strong>{vac.department}</strong></span>
                      <span>📍 Location: <strong>{vac.cityName}</strong></span>
                      <span>⏱️ <strong>{vac.employmentType}</strong></span>
                      {vac.salaryRange && <span>💰 {vac.salaryRange}</span>}
                      {vac.internalDepartmentHeadName && (
                        <span>Drafted by: <strong>{vac.internalDepartmentHeadName}</strong></span>
                      )}
                      {vac.internalManagerName && (
                        <span>Manager Sign-off: <strong>{vac.internalManagerName}</strong></span>
                      )}
                    </div>

                    {vac.internalRejectionReason && (
                      <p className="text-xs text-rose-800 dark:text-rose-300 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/25 font-medium leading-relaxed">
                        <strong>⚠️ Manager Rejection Feedback:</strong> {vac.internalRejectionReason}
                      </p>
                    )}
                  </div>

                  {/* Actions depending on active role */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Department Head View */}
                    {activeRole === 'DEPARTMENT_HEAD' && (
                      <>
                        {(!vac.internalApprovalStatus || vac.internalApprovalStatus === 'department_draft' || vac.internalApprovalStatus === 'manager_rejected') && (
                          <button
                            onClick={() => handleSubmitToManager('vacancy', vac._id || vac.id)}
                            disabled={actionInProgress}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer disabled:opacity-50"
                          >
                            Submit to HR Manager
                          </button>
                        )}
                      </>
                    )}

                    {/* HR Manager View */}
                    {activeRole === 'HR_MANAGER' && (
                      <>
                        {vac.internalApprovalStatus === 'pending_manager' && (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleManagerApprove('vacancy', vac._id || vac.id, vac.title)}
                              disabled={actionInProgress}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <span>✓</span> Endorse & Send to Admin
                            </button>
                            <button
                              onClick={() => {
                                setRejectItem({ type: 'vacancy', id: vac._id || vac.id, name: vac.title });
                                setManagerReason('');
                              }}
                              disabled={actionInProgress}
                              className="px-3 py-2 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-xl text-xs font-bold hover:bg-rose-50 cursor-pointer"
                            >
                              Reject with Reason
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: HR Manager Rejects Item with Reason */}
      {rejectItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 w-full max-w-md">
            <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>⚠️</span> Manager Rejection: {rejectItem.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-1">
              Provide specific internal feedback for your Department Head so they can revise the proposal.
            </p>

            <form onSubmit={handleManagerRejectSubmit} className="mt-4 space-y-4">
              <textarea
                rows={4}
                required
                value={managerReason}
                onChange={(e) => setManagerReason(e.target.value)}
                placeholder="e.g. Budget ceiling exceeded for this department; please adjust the salary scale to 25k-35k ETB and update the required certifications."
                className="w-full px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500 outline-none leading-relaxed"
              />

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setRejectItem(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-gray-700 text-xs font-bold text-slate-700 dark:text-gray-300 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionInProgress}
                  className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-md cursor-pointer disabled:opacity-50"
                >
                  {actionInProgress ? 'Sending...' : 'Send Rejection with Reason'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
