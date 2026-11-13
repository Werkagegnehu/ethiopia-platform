'use client';

// app/verifier-dashboard/businesses/page.tsx — All Businesses Verification Status

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Biz {
  id: string;
  name: string;
  categoryName: string;
  cityName?: string;
  status: string;
  address?: string;
  phone?: string;
  website?: string;
  googleMapsUrl?: string;
  rejectionReason?: string;
  createdAt: string;
}

const STATUS_BADGES: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending: 'bg-amber-100 text-amber-800',
  verified: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-rose-800',
  suspended: 'bg-red-100 text-red-800',
};

export default function VerifierBusinessesPage() {
  const [businesses, setBusinesses] = useState<Biz[]>([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBusinesses = useCallback(async () => {
    setLoading(true);
    try {
      const url = status ? `/api/verifier/businesses?status=${status}` : '/api/verifier/businesses?status=verified';
      const res = await fetch(url);
      const data = await res.json();
      setBusinesses(data.businesses || []);
    } catch {} finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const filtered = businesses.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    (b.cityName && b.cityName.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Business Verification Directory</h1>
          <p className="text-sm text-gray-500 mt-1">Audit verification statuses, review rejected items, and inspect provenance.</p>
        </div>
        <Link
          href="/verifier-dashboard"
          className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          Open Pending Queue →
        </Link>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Filter by business name or Ethiopian city…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-xl text-xs bg-white focus:outline-none"
        >
          <option value="">Verified</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
          <option value="draft">Draft</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-gray-500">Loading directory…</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-gray-400">No businesses found matching filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/75 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3.5">Business</th>
                  <th className="px-5 py-3.5">Category & City</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Phone & Map</th>
                  <th className="px-5 py-3.5">Date Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-5 py-3.5 font-bold text-gray-900 text-sm">
                      {b.name}
                      {b.rejectionReason && (
                        <p className="text-[11px] text-rose-600 font-normal mt-0.5">Note: {b.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-gray-800">{b.categoryName}</p>
                      <p className="text-[11px] text-gray-500">{b.cityName || 'Ethiopia'}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_BADGES[b.status] || 'bg-gray-100'}`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">
                      <div>{b.phone || 'No phone'}</div>
                      {b.googleMapsUrl && (
                        <a href={b.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="text-teal-600 hover:underline text-[10px] font-semibold">
                          Maps Link ↗
                        </a>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap">
                      {new Date(b.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
