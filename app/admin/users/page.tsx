'use client';

// app/admin/users/page.tsx — Admin User and Role Management

import { useState, useEffect, useCallback } from 'react';
import type { UserRole } from '@/lib/auth';
import { useAdminAlert } from '@/context/AdminAlertContext';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  city?: string;
  isSuspended: boolean;
  isActive: boolean;
  createdAt: string;
}

const ROLES: UserRole[] = ['USER', 'BUSINESS', 'VERIFIER', 'SUPPORT', 'ADMIN'];

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  USER: 'Registered traveler / customer',
  BUSINESS: 'Business owner / service provider',
  VERIFIER: 'Data verifier / proof auditor',
  SUPPORT: 'Support agent & moderator',
  ADMIN: 'Platform administrator with full control',
};

const ROLE_BADGES: Record<UserRole, string> = {
  ADMIN: 'bg-red-100 text-red-800 border-red-200',
  VERIFIER: 'bg-teal-100 text-teal-800 border-teal-200',
  SUPPORT: 'bg-blue-100 text-blue-800 border-blue-200',
  BUSINESS: 'bg-amber-100 text-amber-800 border-amber-200',
  USER: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function AdminUsersPage() {
  const { showSuccess, showError, confirmAction } = useAdminAlert();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Edit role modal state
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>('USER');
  const [updating, setUpdating] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: page.toString() });
      if (search.trim()) params.set('q', search.trim());
      if (filterRole) params.set('role', filterRole);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to fetch users.');
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error loading users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, filterRole]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleUpdateRole = async () => {
    if (!editingUser) return;

    if (selectedRole === 'ADMIN') {
      const ok = await confirmAction({
        title: 'Grant Administrator Role',
        message: `Granting full administrative privileges gives ${editingUser.name} unrestricted access to platform configurations, user credentials, and database records.`,
        details: `Target: ${editingUser.email}`,
        confirmText: 'Elevate to ADMIN',
        danger: true,
        requireWord: 'ADMIN',
      });
      if (!ok) return;
    }

    setUpdating(true);
    setActionSuccess(null);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: editingUser.id,
          role: selectedRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update role.');

      showSuccess('Role Updated', `${editingUser.name}'s role was updated to ${selectedRole}.`);
      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      showError('Role Update Failed', err instanceof Error ? err.message : 'Failed to update user role.');
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleSuspend = async (user: ManagedUser) => {
    const action = user.isSuspended ? 'reactivate' : 'suspend';
    const confirmed = await confirmAction({
      title: `${user.isSuspended ? 'Reactivate' : 'Suspend'} Account`,
      message: `Are you sure you want to ${action} ${user.name}? ${!user.isSuspended ? 'They will be immediately blocked from signing in.' : 'They will regain access to their account.'}`,
      details: `Account: ${user.email} (Role: ${user.role})`,
      confirmText: `${user.isSuspended ? 'Reactivate' : 'Suspend'} User`,
      danger: !user.isSuspended,
      requireWord: !user.isSuspended ? 'SUSPEND' : undefined,
    });

    if (!confirmed) return;

    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          isSuspended: !user.isSuspended,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `Failed to ${action} user.`);

      showSuccess(
        user.isSuspended ? 'Account Reactivated' : 'Account Suspended',
        `${user.name}'s account has been ${action}ed.`
      );
      await fetchUsers();
    } catch (err) {
      showError('Action Failed', err instanceof Error ? err.message : `Failed to toggle account status.`);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">User & Role Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Search users, adjust permission roles, and control account activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-gray-100 text-gray-700 font-bold px-3 py-1.5 rounded-xl border border-gray-200">
            {total} registered accounts
          </span>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-semibold flex items-center justify-between">
          <span>✓ {actionSuccess}</span>
          <button onClick={() => setActionSuccess(null)} className="text-emerald-600 hover:underline text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <span className="absolute left-3.5 top-2.5 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="Search by user name or email…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterRole}
            onChange={(e) => {
              setFilterRole(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-gray-200 rounded-xl text-sm bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setSearch('');
              setFilterRole('');
              setPage(1);
            }}
            className="px-3 py-2 text-xs font-semibold text-gray-500 hover:text-gray-900 border border-gray-200 rounded-xl hover:bg-gray-50"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-gray-500">Loading user records…</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600 text-sm">{error}</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm">No users matched your query.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/75 text-[11px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">City</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-gray-900">{u.name}</div>
                      <div className="text-xs text-gray-500">{u.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${ROLE_BADGES[u.role] || 'bg-gray-100'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">{u.city || '—'}</td>
                    <td className="px-5 py-3.5">
                      {u.isSuspended ? (
                        <span className="text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                          Suspended
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-gray-500 whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditingUser(u);
                          setSelectedRole(u.role);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition"
                      >
                        Change Role
                      </button>
                      <button
                        onClick={() => handleToggleSuspend(u)}
                        className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition ${
                          u.isSuspended
                            ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                            : 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                        }`}
                      >
                        {u.isSuspended ? 'Reactivate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-5 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-xs text-gray-500">
          <span>Showing page {page} of {Math.max(1, Math.ceil(total / 25))}</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              disabled={page * 25 >= total}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Role Change Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">Change User Role</h2>
              <button onClick={() => setEditingUser(null)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div>
              <p className="text-xs text-gray-500">Selected User:</p>
              <p className="text-sm font-bold text-gray-900">{editingUser.name}</p>
              <p className="text-xs text-gray-500">{editingUser.email}</p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 block">Select Role</label>
              {ROLES.map((r) => (
                <label
                  key={r}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition ${
                    selectedRole === r ? 'border-red-500 bg-red-50/30' : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={selectedRole === r}
                    onChange={() => setSelectedRole(r)}
                    className="mt-0.5 text-red-600 focus:ring-red-500"
                  />
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">{r}</span>
                    <span className="text-[11px] text-gray-500 leading-tight block">{ROLE_DESCRIPTIONS[r]}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={handleUpdateRole}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition disabled:opacity-50"
              >
                {updating ? 'Updating…' : 'Save Role'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
