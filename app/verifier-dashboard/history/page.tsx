'use client';

// app/verifier-dashboard/history/page.tsx — Verification Decision History

import { useState } from 'react';

interface HistoryItem {
  id: string;
  businessName: string;
  category: string;
  decision: 'approved' | 'rejected' | 'needs_info';
  verifierName: string;
  notes: string;
  date: string;
}

export default function VerifierHistoryPage() {
  const [history] = useState<HistoryItem[]>([
    {
      id: 'h-1',
      businessName: 'Skylight Hotel Addis Ababa',
      category: 'Hotels & Lodges',
      decision: 'approved',
      verifierName: 'Verifier Team',
      notes: 'Confirmed trade license, verified active front desk line, verified coordinates at Bole.',
      date: '2026-10-18',
    },
    {
      id: 'h-2',
      businessName: 'Simien Mountains Trekking Expeditions',
      category: 'Tour Operators & Guides',
      decision: 'approved',
      verifierName: 'Verifier Team',
      notes: 'Checked Debark guide association membership and park liaison license.',
      date: '2026-10-17',
    },
    {
      id: 'h-3',
      businessName: 'Unverified Quick Cafe',
      category: 'Restaurants & Cafes',
      decision: 'rejected',
      verifierName: 'Verifier Team',
      notes: 'Invalid telephone number and missing building number on street address.',
      date: '2026-10-16',
    },
  ]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Verification Decision History</h1>
        <p className="text-sm text-gray-500 mt-1">
          Historical log of approval reviews, rejection rationales, and verifier certifications.
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/75 text-[10px] font-bold uppercase tracking-wider text-gray-500">
                <th className="px-5 py-3.5">Business</th>
                <th className="px-5 py-3.5">Decision</th>
                <th className="px-5 py-3.5">Verifier Notes</th>
                <th className="px-5 py-3.5">Auditor</th>
                <th className="px-5 py-3.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.map((h) => (
                <tr key={h.id} className="hover:bg-gray-50/50 transition">
                  <td className="px-5 py-3.5 font-bold text-gray-900 text-sm">
                    {h.businessName}
                    <span className="block text-[11px] font-normal text-gray-500">{h.category}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        h.decision === 'approved'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : h.decision === 'rejected'
                          ? 'bg-rose-50 text-rose-800 border border-rose-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {h.decision.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-700 max-w-md">{h.notes}</td>
                  <td className="px-5 py-3.5 text-gray-600 font-semibold">{h.verifierName}</td>
                  <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap">{h.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
