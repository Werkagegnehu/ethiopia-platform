'use client';

// app/business-dashboard/vacancies/page.tsx — Corporate Job Vacancies Management
// Enterprise dashboard to create, manage, and monitor company vacancies.
// Features Admin Approval Workflow, Branch linking, and Notification triggers.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAdminAlert } from '@/context/AdminAlertContext';
import { SAMPLE_CITIES } from '@/lib/sampleData';

interface Vacancy {
  _id: string;
  title: string;
  department: string;
  cityName: string;
  branchName?: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Seasonal';
  experienceLevel: string;
  salaryRange?: string;
  deadline?: string;
  responsibilities: string[];
  requirements: string[];
  status: 'pending' | 'active' | 'closed' | 'rejected';
  adminNotes?: string;
  applicantCount: number;
  createdAt: string;
}

interface Branch {
  _id: string;
  branchName: string;
  cityName: string;
}

export default function BusinessVacanciesPage() {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo, confirmAction } = useAdminAlert();

  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [businessId, setBusinessId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Operations');
  const [branchId, setBranchId] = useState('');
  const [cityName, setCityName] = useState(SAMPLE_CITIES[0]?.name || 'Addis Ababa');
  const [employmentType, setEmploymentType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Seasonal'>('Full-time');
  const [experienceLevel, setExperienceLevel] = useState('Mid Level (2-4 yrs)');
  const [salaryRange, setSalaryRange] = useState('20,000 - 35,000 ETB / month');
  const [deadline, setDeadline] = useState('');
  const [responsibilitiesText, setResponsibilitiesText] = useState('');
  const [requirementsText, setRequirementsText] = useState('');

  // 1. Fetch user's business & branches
  const loadBusinessData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const bizRes = await fetch(`/api/businesses?ownerId=${user.id}`);
      const bizData = await bizRes.json();
      const currentBiz = bizData.businesses?.[0];

      if (currentBiz) {
        setBusinessId(currentBiz._id);
        // Load branches
        const branchRes = await fetch(`/api/business/branches?businessId=${currentBiz._id}`);
        const branchData = await branchRes.json();
        setBranches(branchData.branches || []);
        if (branchData.branches?.length > 0) {
          setBranchId(branchData.branches[0]._id);
          setCityName(branchData.branches[0].cityName);
        }

        // Load vacancies
        const vacRes = await fetch(`/api/business/vacancies?businessId=${currentBiz._id}`);
        const vacData = await vacRes.json();
        setVacancies(vacData.vacancies || []);
      }
    } catch {
      showError('Data Error', 'Unable to load company vacancies or branches.');
    } finally {
      setLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    loadBusinessData();
  }, [loadBusinessData]);

  // Handle Create Vacancy
  const handleCreateVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !businessId) {
      showError('Validation Error', 'Job title and business profile are required.');
      return;
    }

    const selectedBranch = branches.find((b) => b._id === branchId);

    const payload = {
      businessId,
      branchId: branchId || undefined,
      branchName: selectedBranch?.branchName || `${cityName} Branch`,
      title: title.trim(),
      department: department.trim(),
      cityName: selectedBranch ? selectedBranch.cityName : cityName,
      employmentType,
      experienceLevel,
      salaryRange: salaryRange.trim() || 'Negotiable',
      deadline: deadline || undefined,
      responsibilities: responsibilitiesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: requirementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    setSubmitting(true);
    try {
      const res = await fetch('/api/business/vacancies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit vacancy.');
      }

      showSuccess(
        'Vacancy Submitted for Review',
        'Your job post was created and sent to the System Administrator for verification. Notifications were sent to Admin & HR.'
      );

      setIsModalOpen(false);
      resetForm();
      loadBusinessData();
    } catch (err: unknown) {
      showError('Submission Failed', err instanceof Error ? err.message : 'Error creating vacancy.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseVacancy = async (vacancy: Vacancy) => {
    const confirmed = await confirmAction({
      title: 'Close Job Vacancy?',
      message: `Are you sure you want to close "${vacancy.title}"? Candidates will no longer be able to submit applications.`,
      confirmText: 'Close Vacancy',
      danger: true,
    });
    if (!confirmed) return;

    try {
      const res = await fetch('/api/business/vacancies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vacancyId: vacancy._id, status: 'closed' }),
      });
      if (!res.ok) throw new Error('Failed to close vacancy');
      showInfo('Vacancy Closed', `"${vacancy.title}" has been moved to closed status.`);
      loadBusinessData();
    } catch {
      showError('Action Failed', 'Could not close the vacancy.');
    }
  };

  const resetForm = () => {
    setTitle('');
    setDepartment('Operations');
    setEmploymentType('Full-time');
    setExperienceLevel('Mid Level (2-4 yrs)');
    setSalaryRange('20,000 - 35,000 ETB / month');
    setDeadline('');
    setResponsibilitiesText('');
    setRequirementsText('');
  };

  // Filtered Vacancies
  const filteredVacancies = vacancies.filter((v) => {
    const matchesStatus = filterStatus === 'all' || v.status === filterStatus;
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.cityName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const pendingCount = vacancies.filter((v) => v.status === 'pending').length;
  const activeCount = vacancies.filter((v) => v.status === 'active').length;
  const closedCount = vacancies.filter((v) => v.status === 'closed').length;

  return (
    <div className="space-y-6">

      {/* Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>💼</span> Corporate Job Vacancies
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Recruit top talent across Ethiopia, assign openings to specific branch locations, and track System Admin approvals.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md text-sm transition-all cursor-pointer"
        >
          <span>➕</span> Post New Vacancy
        </button>
      </div>

      {/* Workflow Information Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-sky-500/10 to-indigo-500/10 border border-emerald-500/25 flex items-start gap-3.5">
        <span className="text-2xl flex-shrink-0">🛡️</span>
        <div className="text-xs">
          <p className="font-extrabold text-emerald-900 dark:text-emerald-300 uppercase tracking-wide">
            Enterprise Verification & Multi-Party Approval Workflow
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            Every submitted vacancy automatically enters the <strong className="text-slate-900 dark:text-white">Admin Approval Queue</strong>. Simultaneous notifications are dispatched to both the <strong>System Administrator</strong> and your <strong>Department Head / HR Expert</strong>. Once approved, the position is published live across the Around Ethiopia portal.
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Total Vacancies</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{vacancies.length}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">Pending Review</span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{pendingCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">Active / Live</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{activeCount}</div>
        </div>
        <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs">
          <span className="text-xs font-bold text-slate-500 dark:text-gray-400 uppercase">Closed / Archived</span>
          <div className="text-2xl font-black text-slate-600 dark:text-gray-400 mt-1">{closedCount}</div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white dark:bg-[#161b22] p-4 rounded-2xl border border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, department, city..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          />
          <span className="absolute left-3 top-2.5 text-xs text-slate-400">🔍</span>
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'all', label: 'All' },
            { id: 'pending', label: `Pending (${pendingCount})` },
            { id: 'active', label: `Active (${activeCount})` },
            { id: 'rejected', label: `Revisions (${vacancies.filter((v) => v.status === 'rejected').length})` },
            { id: 'closed', label: `Closed (${closedCount})` },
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

      {/* Vacancies List */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading corporate vacancies...</div>
      ) : filteredVacancies.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-300 dark:border-gray-800">
          <div className="text-4xl mb-3">📁</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Vacancies Found</h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
            {searchQuery
              ? 'No listings match your search criteria.'
              : 'You have not created any job vacancies yet. Click "Post New Vacancy" above to start hiring.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredVacancies.map((v) => (
            <div
              key={v._id}
              className="bg-white dark:bg-[#161b22] p-5 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-xs hover:border-slate-300 dark:hover:border-gray-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-black text-slate-900 dark:text-white truncate">{v.title}</h2>
                  {/* Status Badge */}
                  {v.status === 'pending' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                      Pending Admin Approval
                    </span>
                  )}
                  {v.status === 'active' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Active & Live
                    </span>
                  )}
                  {v.status === 'closed' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-500/15 text-slate-600 dark:text-slate-400 border border-slate-500/30">
                      Closed
                    </span>
                  )}
                  {v.status === 'rejected' && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                      Revision Requested
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-gray-400 flex-wrap">
                  <span className="font-semibold text-slate-700 dark:text-gray-200">🏢 {v.department}</span>
                  <span>📍 {v.branchName || v.cityName} ({v.cityName})</span>
                  <span>⏱️ {v.employmentType}</span>
                  <span>💼 {v.experienceLevel}</span>
                  {v.salaryRange && <span>💰 {v.salaryRange}</span>}
                  {v.deadline && <span>📅 Deadline: {new Date(v.deadline).toLocaleDateString()}</span>}
                </div>

                {(v.adminNotes || (v as any).rejectionReason) && (
                  <p className="text-xs text-rose-800 dark:text-rose-300 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/25 font-medium leading-relaxed">
                    <strong>⚠️ System Admin Feedback / Revisions Required:</strong> {v.adminNotes || (v as any).rejectionReason}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {v.status === 'active' && (
                  <button
                    onClick={() => handleCloseVacancy(v)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-gray-700 text-xs font-bold text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                  >
                    Close Position
                  </button>
                )}
                <span className="text-[11px] text-slate-400">
                  Posted {new Date(v.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Post New Job Vacancy */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 w-full max-w-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>💼</span> Post New Job Vacancy
                </h3>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Submission will trigger notifications and enter the System Admin verification queue.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 flex items-center justify-center hover:bg-slate-200 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateVacancy} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Operations Manager"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Department *
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="Operations">Operations & Hotel Management</option>
                    <option value="Human Resources">Human Resources & Recruitment</option>
                    <option value="Guest Services">Guest Services & Front Desk</option>
                    <option value="Food & Beverage">Food & Beverage / Culinary</option>
                    <option value="Sales & Marketing">Sales & Marketing</option>
                    <option value="Tour & Excursions">Tour & Excursions</option>
                    <option value="Finance & Accounting">Finance & Accounting</option>
                    <option value="IT & Security">IT, Facilities & Security</option>
                  </select>
                </div>
              </div>

              {/* Branch / City Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Assigned Branch / Facility
                  </label>
                  {branches.length > 0 ? (
                    <select
                      value={branchId}
                      onChange={(e) => {
                        setBranchId(e.target.value);
                        const b = branches.find((item) => item._id === e.target.value);
                        if (b) setCityName(b.cityName);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                    >
                      {branches.map((b) => (
                        <option key={b._id} value={b._id}>
                          🏢 {b.branchName} ({b.cityName})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      disabled
                      value="Headquarters Branch"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-gray-800 bg-slate-100 dark:bg-gray-800 text-xs text-slate-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Location City
                  </label>
                  <select
                    value={cityName}
                    onChange={(e) => setCityName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                  >
                    {SAMPLE_CITIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} ({c.region})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Employment Type & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Employment Type
                  </label>
                  <select
                    value={employmentType}
                    onChange={(e) => setEmploymentType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Seasonal">Seasonal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Experience Level
                  </label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="Entry Level (0-1 yr)">Entry Level (0-1 yr)</option>
                    <option value="Mid Level (2-4 yrs)">Mid Level (2-4 yrs)</option>
                    <option value="Senior Level (5+ yrs)">Senior Level (5+ yrs)</option>
                    <option value="Executive / Director">Executive / Director</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Salary Range (ETB)
                  </label>
                  <input
                    type="text"
                    value={salaryRange}
                    onChange={(e) => setSalaryRange(e.target.value)}
                    placeholder="e.g. 25,000 - 35,000 ETB"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Application Deadline
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                />
              </div>

              {/* Key Responsibilities */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Key Responsibilities (One per line)
                </label>
                <textarea
                  rows={3}
                  value={responsibilitiesText}
                  onChange={(e) => setResponsibilitiesText(e.target.value)}
                  placeholder="Manage daily guest operations&#10;Lead shift team of 10 staff&#10;Coordinate with central logistics"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none leading-relaxed"
                />
              </div>

              {/* Requirements & Qualifications */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Requirements & Qualifications (One per line)
                </label>
                <textarea
                  rows={3}
                  value={requirementsText}
                  onChange={(e) => setRequirementsText(e.target.value)}
                  placeholder="BA in Hotel Management or related field&#10;Fluent in English & Amharic&#10;Strong communication skills"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none leading-relaxed"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-gray-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-gray-700 text-xs font-bold text-slate-700 dark:text-gray-300 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Submitting for Admin Review...' : 'Submit for Admin Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
