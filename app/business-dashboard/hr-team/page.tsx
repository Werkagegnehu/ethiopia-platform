'use client';

// app/business-dashboard/hr-team/page.tsx — HR Team & Delegation Matrix
// Allows business owners and department heads to manage HR Managers, HR Experts,
// and assign granular delegation permissions.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface DelegatedPermissions {
  canPostJobs: boolean;
  canScreenCandidates: boolean;
  canApproveHires: boolean;
  canManageBranches: boolean;
  canEditProfile: boolean;
}

interface TeamMember {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'HR_MANAGER' | 'HR_EXPERT' | 'DEPARTMENT_HEAD' | 'BRANCH_MANAGER';
  department: string;
  delegatedPermissions: DelegatedPermissions;
  isActive: boolean;
  createdAt: string;
}

export default function BusinessHRTeamPage() {
  const { user } = useAuth();
  const { showSuccess, showError, showInfo } = useAdminAlert();

  const [team, setTeam] = useState<TeamMember[]>([]);
  const [businessId, setBusinessId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Member Form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'HR_MANAGER' | 'HR_EXPERT' | 'DEPARTMENT_HEAD' | 'BRANCH_MANAGER'>('HR_MANAGER');
  const [department, setDepartment] = useState('Human Resources & Talent');
  const [permissions, setPermissions] = useState<DelegatedPermissions>({
    canPostJobs: true,
    canScreenCandidates: true,
    canApproveHires: false,
    canManageBranches: false,
    canEditProfile: false,
  });

  const loadTeamData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const bizRes = await fetch(`/api/businesses?ownerId=${user.id}`);
      const bizData = await bizRes.json();
      const currentBiz = bizData.businesses?.[0];

      if (currentBiz) {
        setBusinessId(currentBiz._id);
        const teamRes = await fetch(`/api/business/team?businessId=${currentBiz._id}`);
        const teamData = await teamRes.json();
        setTeam(teamData.team || []);
      }
    } catch {
      showError('Data Error', 'Unable to fetch company team members.');
    } finally {
      setLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    loadTeamData();
  }, [loadTeamData]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !businessId) {
      showError('Missing Fields', 'Please complete the team member details.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/business/team', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          role,
          department: department.trim(),
          delegatedPermissions: permissions,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add team member.');

      showSuccess('Team Member Added', `${name} has been enrolled with delegated authority.`);
      setIsAddModalOpen(false);
      resetForm();
      loadTeamData();
    } catch (err: unknown) {
      showError('Action Failed', err instanceof Error ? err.message : 'Error adding member.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePermission = async (
    member: TeamMember,
    permKey: keyof DelegatedPermissions
  ) => {
    const updatedPermissions = {
      ...member.delegatedPermissions,
      [permKey]: !member.delegatedPermissions[permKey],
    };

    // Optimistic UI update
    setTeam((prev) =>
      prev.map((m) =>
        m._id === member._id ? { ...m, delegatedPermissions: updatedPermissions } : m
      )
    );

    try {
      const res = await fetch('/api/business/team', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: member._id,
          delegatedPermissions: updatedPermissions,
        }),
      });
      if (!res.ok) throw new Error('Failed to update permission');
      showInfo('Permissions Updated', `Updated authority for ${member.name}.`);
    } catch {
      showError('Update Error', 'Could not save permission change.');
      loadTeamData(); // revert
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setRole('HR_MANAGER');
    setDepartment('Human Resources & Talent');
    setPermissions({
      canPostJobs: true,
      canScreenCandidates: true,
      canApproveHires: false,
      canManageBranches: false,
      canEditProfile: false,
    });
  };

  const getRoleBadge = (r: TeamMember['role']) => {
    switch (r) {
      case 'DEPARTMENT_HEAD':
        return { label: 'Department Head', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30' };
      case 'HR_MANAGER':
        return { label: 'HR Manager', color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30' };
      case 'HR_EXPERT':
        return { label: 'HR Expert', color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30' };
      case 'BRANCH_MANAGER':
        return { label: 'Branch Manager', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30' };
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>👥</span> HR Team & Delegation Control
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Empower your HR Managers and HR Experts with granular delegation rights across your company network.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md text-sm transition-all cursor-pointer"
        >
          <span>➕</span> Add HR / Team Member
        </button>
      </div>

      {/* Delegation Explanatory Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-purple-500/10 to-blue-500/10 border border-emerald-500/25 flex items-start gap-3.5">
        <span className="text-2xl flex-shrink-0">🔑</span>
        <div className="text-xs">
          <p className="font-extrabold text-emerald-900 dark:text-emerald-300 uppercase tracking-wide">
            Granular Authority Matrix & Governance
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            Assign precise responsibilities to HR staff. Delegated staff can draft vacancies, review candidate CVs, or manage branches on behalf of the Department Head. All job postings remain subject to final verification by the platform System Admin.
          </p>
        </div>
      </div>

      {/* Team Members List & Delegation Grid */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading team directory...</div>
      ) : team.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-300 dark:border-gray-800">
          <div className="text-4xl mb-3">👥</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Team Members Registered</h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
            Add HR Managers, HR Experts, or Department Heads to begin delegating recruitment and location management.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {team.map((member) => {
            const badge = getRoleBadge(member.role);
            return (
              <div
                key={member._id}
                className="bg-white dark:bg-[#161b22] rounded-2xl border border-slate-200 dark:border-gray-800 p-5 shadow-xs transition-all hover:border-slate-300 dark:hover:border-gray-700"
              >
                {/* Member Top Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-gray-800 flex items-center justify-center text-lg font-black text-slate-700 dark:text-gray-200 border border-slate-200 dark:border-gray-700">
                      {member.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-black text-slate-900 dark:text-white">{member.name}</h2>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border ${badge.color}`}>
                          {badge.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                        <span>✉️ {member.email}</span>
                        {member.phone && <span>📞 {member.phone}</span>}
                        <span>🏢 {member.department}</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[11px] text-slate-400 dark:text-gray-500 self-start sm:self-center">
                    Enrolled {new Date(member.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Delegation Matrix Toggles */}
                <div className="pt-4">
                  <span className="text-[11px] font-black uppercase text-slate-500 dark:text-gray-400 tracking-wider block mb-2.5">
                    Delegated Operational Permissions
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {[
                      { key: 'canPostJobs' as const, label: 'Post Vacancies', icon: '📝' },
                      { key: 'canScreenCandidates' as const, label: 'Screen Candidates', icon: '🔍' },
                      { key: 'canApproveHires' as const, label: 'Approve Hires', icon: '🤝' },
                      { key: 'canManageBranches' as const, label: 'Manage Branches', icon: '📍' },
                      { key: 'canEditProfile' as const, label: 'Edit Profile', icon: '🏢' },
                    ].map((perm) => {
                      const isEnabled = !!member.delegatedPermissions?.[perm.key];
                      return (
                        <button
                          key={perm.key}
                          type="button"
                          onClick={() => handleTogglePermission(member, perm.key)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                            isEnabled
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-900 dark:text-emerald-200 shadow-2xs'
                              : 'bg-slate-50 dark:bg-gray-900/50 border-slate-200 dark:border-gray-800 text-slate-400 dark:text-gray-500 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-1">
                            <span className="text-sm">{perm.icon}</span>
                            <span className={`w-2 h-2 rounded-full ${isEnabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-gray-700'}`}></span>
                          </div>
                          <span className="text-[11px] font-bold leading-tight">{perm.label}</span>
                          <span className="text-[9px] font-semibold mt-1 opacity-70">
                            {isEnabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Add Team Member */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 w-full max-w-lg my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>👥</span> Enroll HR / Executive Member
                </h3>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Assign administrative title and configure delegation rights.
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 flex items-center justify-center hover:bg-slate-200 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddMember} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Almaz Tadesse"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="almaz@company.et"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Direct Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 91 123 4567"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Role Title *
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                  >
                    <option value="HR_MANAGER">HR Manager</option>
                    <option value="HR_EXPERT">HR Expert / Specialist</option>
                    <option value="DEPARTMENT_HEAD">Department Head</option>
                    <option value="BRANCH_MANAGER">Branch Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="Human Resources & Talent"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Initial Permissions Checklist */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-2">
                  Initial Delegated Permissions
                </label>
                <div className="space-y-2">
                  {[
                    { key: 'canPostJobs' as const, label: 'Can draft and post job vacancies' },
                    { key: 'canScreenCandidates' as const, label: 'Can view candidate profiles and CVs' },
                    { key: 'canApproveHires' as const, label: 'Can make hiring decisions and extend offers' },
                    { key: 'canManageBranches' as const, label: 'Can register and manage company branch offices' },
                    { key: 'canEditProfile' as const, label: 'Can edit company information and official page' },
                  ].map((perm) => (
                    <label key={perm.key} className="flex items-center gap-2.5 text-xs text-slate-700 dark:text-gray-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={permissions[perm.key]}
                        onChange={(e) =>
                          setPermissions((prev) => ({ ...prev, [perm.key]: e.target.checked }))
                        }
                        className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                      />
                      <span>{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-gray-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-gray-700 text-xs font-bold text-slate-700 dark:text-gray-300 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {submitting ? 'Enrolling...' : 'Enroll & Delegate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
