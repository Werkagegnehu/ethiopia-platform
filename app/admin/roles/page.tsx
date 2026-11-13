'use client';

// app/admin/roles/page.tsx — RBAC Permissions Matrix

import Link from 'next/link';

interface PermissionRow {
  capability: string;
  category: string;
  guest: boolean;
  user: boolean;
  business: boolean;
  verifier: boolean;
  support: boolean;
  admin: boolean;
}

const PERMISSIONS: PermissionRow[] = [
  { capability: 'Browse public cities & listings', category: 'Public', guest: true, user: true, business: true, verifier: true, support: true, admin: true },
  { capability: 'Search & filter Ethiopian directory', category: 'Public', guest: true, user: true, business: true, verifier: true, support: true, admin: true },
  { capability: 'Save favorite businesses', category: 'User', guest: false, user: true, business: true, verifier: true, support: true, admin: true },
  { capability: 'Submit ratings & reviews', category: 'User', guest: false, user: true, business: true, verifier: true, support: true, admin: true },
  { capability: 'Submit customer support requests', category: 'User', guest: false, user: true, business: true, verifier: true, support: true, admin: true },
  { capability: 'Create & manage owned businesses', category: 'Business', guest: false, user: false, business: true, verifier: false, support: false, admin: true },
  { capability: 'Update prices, hours, & facilities', category: 'Business', guest: false, user: false, business: true, verifier: false, support: false, admin: true },
  { capability: 'Respond to reviews & customer inquiries', category: 'Business', guest: false, user: false, business: true, verifier: false, support: false, admin: true },
  { capability: 'Review pending business submissions', category: 'Verification', guest: false, user: false, business: false, verifier: true, support: false, admin: true },
  { capability: 'Audit locations, Google Maps & proof', category: 'Verification', guest: false, user: false, business: false, verifier: true, support: false, admin: true },
  { capability: 'Approve, reject, or request corrections', category: 'Verification', guest: false, user: false, business: false, verifier: true, support: false, admin: true },
  { capability: 'Answer support tickets & complaints', category: 'Support', guest: false, user: false, business: false, verifier: false, support: true, admin: true },
  { capability: 'Investigate reports on reviews & listings', category: 'Support', guest: false, user: false, business: false, verifier: false, support: true, admin: true },
  { capability: 'Hide inappropriate reviews', category: 'Support', guest: false, user: false, business: false, verifier: false, support: true, admin: true },
  { capability: 'Assign roles & suspend accounts', category: 'Administration', guest: false, user: false, business: false, verifier: false, support: false, admin: true },
  { capability: 'Feature or suspend businesses platform-wide', category: 'Administration', guest: false, user: false, business: false, verifier: false, support: false, admin: true },
  { capability: 'Inspect security audit logs', category: 'Administration', guest: false, user: false, business: false, verifier: false, support: false, admin: true },
  { capability: 'Configure system settings & feature flags', category: 'Administration', guest: false, user: false, business: false, verifier: false, support: false, admin: true },
];

export default function AdminRolesPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Role-Based Access Control (RBAC)</h1>
          <p className="text-sm text-gray-500 mt-1">
            Authoritative matrix of platform capabilities per authenticated role.
          </p>
        </div>
        <Link
          href="/admin/users"
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          Manage User Assignments →
        </Link>
      </div>

      {/* Security Principles Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="text-xl mb-1">🔒</div>
          <h2 className="font-bold text-sm text-slate-100">Server-Side Enforcement</h2>
          <p className="text-xs text-slate-400 mt-1">
            Every API endpoint enforces `requireRole()` on the server. Client UI controls are strictly visual convenience.
          </p>
        </div>
        <div>
          <div className="text-xl mb-1">🛡️</div>
          <h2 className="font-bold text-sm text-slate-100">Least Privilege</h2>
          <p className="text-xs text-slate-400 mt-1">
            Verifiers cannot access user secrets or delete logs. Support agents only review reports and manage tickets.
          </p>
        </div>
        <div>
          <div className="text-xl mb-1">⚡</div>
          <h2 className="font-bold text-sm text-slate-100">Admin Lockout Protection</h2>
          <p className="text-xs text-slate-400 mt-1">
            The platform automatically prohibits demoting or suspending the final active administrator account.
          </p>
        </div>
      </div>

      {/* Permissions Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100 bg-gray-50/50">
          <h2 className="font-bold text-gray-900 text-sm">Role Capability Matrix</h2>
          <p className="text-xs text-gray-500 mt-0.5">Summary of enabled features per actor.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-100/75 font-bold uppercase tracking-wider text-gray-600 text-[10px]">
                <th className="px-5 py-3 w-1/3">Capability</th>
                <th className="px-3 py-3 text-center">Guest</th>
                <th className="px-3 py-3 text-center">User</th>
                <th className="px-3 py-3 text-center">Business</th>
                <th className="px-3 py-3 text-center">Verifier</th>
                <th className="px-3 py-3 text-center">Support</th>
                <th className="px-3 py-3 text-center bg-red-50 text-red-900">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {PERMISSIONS.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50/75 transition">
                  <td className="px-5 py-3">
                    <span className="font-semibold text-gray-900 block">{row.capability}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">{row.category}</span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    {row.guest ? <span className="text-emerald-600 font-bold text-sm">✓</span> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {row.user ? <span className="text-emerald-600 font-bold text-sm">✓</span> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {row.business ? <span className="text-emerald-600 font-bold text-sm">✓</span> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {row.verifier ? <span className="text-emerald-600 font-bold text-sm">✓</span> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-3 py-3 text-center">
                    {row.support ? <span className="text-emerald-600 font-bold text-sm">✓</span> : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-3 py-3 text-center bg-red-50/50">
                    {row.admin ? <span className="text-red-700 font-bold text-sm">✓</span> : <span className="text-gray-300">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
