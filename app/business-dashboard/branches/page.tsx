'use client';

// app/business-dashboard/branches/page.tsx — Corporate Branch Network & Multi-Location Control
// Allows businesses to register branches across Ethiopian cities and link local operations.

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useAdminAlert } from '@/context/AdminAlertContext';
import { SAMPLE_CITIES } from '@/lib/sampleData';

interface Branch {
  _id: string;
  branchName: string;
  cityName: string;
  address: string;
  phone: string;
  email?: string;
  managerName?: string;
  departments: string[];
  isActive: boolean;
  createdAt: string;
}

export default function BusinessBranchesPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useAdminAlert();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [businessId, setBusinessId] = useState<string>('');
  const [businessName, setBusinessName] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [branchName, setBranchName] = useState('');
  const [cityName, setCityName] = useState(SAMPLE_CITIES[0]?.name || 'Addis Ababa');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [managerName, setManagerName] = useState('');
  const [departmentsInput, setDepartmentsInput] = useState('Operations, Guest Services, Administration');

  const loadBranchesData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const bizRes = await fetch(`/api/businesses?ownerId=${user.id}`);
      const bizData = await bizRes.json();
      const currentBiz = bizData.businesses?.[0];

      if (currentBiz) {
        setBusinessId(currentBiz._id);
        setBusinessName(currentBiz.name);
        const branchRes = await fetch(`/api/business/branches?businessId=${currentBiz._id}`);
        const branchData = await branchRes.json();
        setBranches(branchData.branches || []);
      }
    } catch {
      showError('Data Error', 'Unable to fetch company branches.');
    } finally {
      setLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    loadBranchesData();
  }, [loadBranchesData]);

  const handleAddBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim() || !businessId) {
      showError('Missing Fields', 'Branch name is required.');
      return;
    }

    const depts = departmentsInput
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const res = await fetch('/api/business/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          branchName: branchName.trim(),
          cityName,
          address: address.trim() || `${cityName}, Ethiopia`,
          phone: phone.trim() || '+251 11 000 0000',
          email: email.trim().toLowerCase() || user?.email,
          managerName: managerName.trim(),
          departments: depts.length > 0 ? depts : ['Operations', 'Guest Services'],
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register branch.');

      showSuccess('Branch Registered', `"${branchName}" in ${cityName} is now linked to your corporate network.`);
      setIsAddModalOpen(false);
      resetForm();
      loadBranchesData();
    } catch (err: unknown) {
      showError('Registration Failed', err instanceof Error ? err.message : 'Error creating branch.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setBranchName('');
    setCityName(SAMPLE_CITIES[0]?.name || 'Addis Ababa');
    setAddress('');
    setPhone('');
    setEmail('');
    setManagerName('');
    setDepartmentsInput('Operations, Guest Services, Administration');
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <span>📍</span> Branches & Multi-Location Network
          </h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">
            Register corporate offices, regional hubs, and resort branches for {businessName || 'your business'} across Ethiopia.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md text-sm transition-all cursor-pointer"
        >
          <span>➕</span> Register New Branch
        </button>
      </div>

      {/* Overview Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 via-cyan-500/10 to-emerald-500/10 border border-blue-500/25 flex items-start gap-3.5">
        <span className="text-2xl flex-shrink-0">🌐</span>
        <div className="text-xs">
          <p className="font-extrabold text-blue-950 dark:text-blue-300 uppercase tracking-wide">
            Nationwide Multi-Branch Presence
          </p>
          <p className="text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
            Registered branches appear in your official directory and allow HR managers to post vacancies localized to specific cities like Addis Ababa, Hawassa, Bahir Dar, or Dire Dawa.
          </p>
        </div>
      </div>

      {/* Branch Cards */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading branch directory...</div>
      ) : branches.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-[#161b22] rounded-2xl border border-dashed border-slate-300 dark:border-gray-800">
          <div className="text-4xl mb-3">📍</div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Branches Registered</h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-1 max-w-sm mx-auto">
            Click "Register New Branch" to add your headquarters or regional facilities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {branches.map((b) => (
            <div
              key={b._id}
              className="bg-white dark:bg-[#161b22] rounded-2xl border border-slate-200 dark:border-gray-800 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-gray-700 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
                      📍 {b.cityName}
                    </span>
                    <h2 className="text-base font-black text-slate-900 dark:text-white mt-1.5 leading-snug">
                      {b.branchName}
                    </h2>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 flex-shrink-0" title="Active"></span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-gray-300 mb-4">
                  <p className="flex items-center gap-2">
                    <span className="text-slate-400">🏢 Address:</span>
                    <span className="font-medium text-slate-800 dark:text-white">{b.address}</span>
                  </p>
                  {b.managerName && (
                    <p className="flex items-center gap-2">
                      <span className="text-slate-400">👤 Manager:</span>
                      <span className="font-semibold text-slate-800 dark:text-white">{b.managerName}</span>
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <span className="text-slate-400">📞 Phone:</span>
                    <span className="font-medium text-slate-800 dark:text-white">{b.phone}</span>
                  </p>
                  {b.email && (
                    <p className="flex items-center gap-2">
                      <span className="text-slate-400">✉️ Email:</span>
                      <span className="font-medium text-slate-800 dark:text-white truncate">{b.email}</span>
                    </p>
                  )}
                </div>

                {/* Departments Tag Cloud */}
                <div>
                  <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block mb-1.5">
                    Operating Departments
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {b.departments.map((dept, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 text-[10px] font-bold rounded-md"
                      >
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-gray-800 text-[11px] text-slate-400 flex items-center justify-between">
                <span>Registered {new Date(b.createdAt).toLocaleDateString()}</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">Verified Branch</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal: Register New Branch */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-gray-800 shadow-2xl p-6 sm:p-8 w-full max-w-lg my-8">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-gray-800">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>📍</span> Register Corporate Branch
                </h3>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Add physical venue, office, or regional branch across Ethiopia.
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 flex items-center justify-center hover:bg-slate-200 cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBranch} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  required
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="e.g. Hawassa Lakeview Branch & Resort"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    City Location *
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

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Branch Manager
                  </label>
                  <input
                    type="text"
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    placeholder="e.g. Dawit Kebede"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Physical Address
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Lakeside Boulevard, Hawassa"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Direct Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 46 220 0000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                    Branch Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hawassa@company.et"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 uppercase mb-1">
                  Operating Departments (Comma separated)
                </label>
                <input
                  type="text"
                  value={departmentsInput}
                  onChange={(e) => setDepartmentsInput(e.target.value)}
                  placeholder="Operations, Guest Services, Dining, Logistics"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs font-medium text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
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
                  {submitting ? 'Registering...' : 'Register Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
