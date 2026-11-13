'use client';

// app/verifier-dashboard/page.tsx — Data Manager / Verifier Dashboard

import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import AccessGuard from '@/components/dashboard/AccessGuard';
import type { NavSection } from '@/components/dashboard/DashboardLayout';

const NAV_SECTIONS: NavSection[] = [
  { heading: 'Verification', items: [
    { href: '/verifier-dashboard', label: 'Pending Queue', icon: '⏳' },
    { href: '/verifier-dashboard/businesses', label: 'All Businesses', icon: '🏢' },
    { href: '/verifier-dashboard/history', label: 'Verification History', icon: '📋' },
  ]},
  { heading: 'Data Quality', items: [
    { href: '/verifier-dashboard/cities', label: 'Cities & Regions', icon: '🏙️' },
    { href: '/verifier-dashboard/prices', label: 'Price Review', icon: '💰' },
    { href: '/verifier-dashboard/locations', label: 'Location Check', icon: '📍' },
    { href: '/verifier-dashboard/sources', label: 'Data Sources', icon: '🔗' },
  ]},
];

interface PendingBusiness {
  id: string;
  name: string;
  categoryName: string;
  cityName?: string;
  region?: string;
  address?: string;
  phone?: string;
  website?: string;
  googleMapsUrl?: string;
  description?: string;
  ownerId: string;
  status: string;
  createdAt: string;
  lat?: number;
  lng?: number;
}

const INITIAL_CHECKLIST = {
  nameVerified: false,
  addressVerified: false,
  phoneVerified: false,
  websiteVerified: false,
  mapsVerified: false,
  duplicateChecked: false,
};

export default function VerifierDashboardPage() {
  return <VerifierContent />;
}

function VerifierContent() {
  const [businesses, setBusinesses] = useState<PendingBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<PendingBusiness | null>(null);
  const [decision, setDecision] = useState<'approved' | 'rejected' | 'needs_info'>('approved');
  const [notes, setNotes] = useState('');
  const [checklist, setChecklist] = useState({ ...INITIAL_CHECKLIST });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchPending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/verifier/businesses?status=pending');
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to load pending businesses.');
      setBusinesses(d.businesses || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPending(); }, [fetchPending]);

  const handleDecision = async () => {
    if (!selected) return;
    if (decision === 'rejected' && !notes.trim()) {
      alert('Please provide a reason for rejection.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/verifier/businesses', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: selected.id,
          decision,
          notes: notes.trim(),
          checklist,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setSuccessMsg(`Decision recorded: "${selected.name}" → ${decision}`);
      setSelected(null);
      setNotes('');
      setChecklist({ ...INITIAL_CHECKLIST });
      await fetchPending();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit decision.');
    } finally {
      setSubmitting(false);
    }
  };

  const checklistItems: Array<{ key: keyof typeof INITIAL_CHECKLIST; label: string }> = [
    { key: 'nameVerified', label: 'Business name verified' },
    { key: 'addressVerified', label: 'Address & location verified' },
    { key: 'phoneVerified', label: 'Phone number verified' },
    { key: 'websiteVerified', label: 'Website/social links verified' },
    { key: 'mapsVerified', label: 'Google Maps link / coordinates verified' },
    { key: 'duplicateChecked', label: 'Checked for duplicate listings' },
  ];

  return (
    <div className="flex h-full">
      {/* Left: Queue */}
      <div className="w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-gray-200 bg-white overflow-y-auto">
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-900">Pending Verification</h2>
          <p className="text-xs text-gray-500 mt-0.5">{loading ? '…' : `${businesses.length} listings awaiting review`}</p>
        </div>

        {successMsg && (
          <div className="mx-3 mt-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 font-medium">
            ✓ {successMsg}
            <button onClick={() => setSuccessMsg(null)} className="ml-1 text-emerald-600">✕</button>
          </div>
        )}
        {error && (
          <div className="mx-3 mt-3 bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-700">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />)}
          </div>
        ) : businesses.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-2">✓</div>
            <p className="text-gray-500 text-sm">Queue is empty! All listings have been reviewed.</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {businesses.map((biz) => (
              <li key={biz.id}>
                <button
                  onClick={() => { setSelected(biz); setNotes(''); setChecklist({ ...INITIAL_CHECKLIST }); setDecision('approved'); }}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${selected?.id === biz.id ? 'bg-teal-50' : ''}`}
                >
                  <p className="text-sm font-semibold text-gray-900 truncate">{biz.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{biz.categoryName} · {biz.cityName || '—'}</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Submitted {new Date(biz.createdAt).toLocaleDateString()}</p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Right: Detail + Decision */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        {!selected ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <div className="text-5xl mb-3">🔍</div>
            <p className="text-gray-600 font-medium">Select a listing from the queue to review it.</p>
          </div>
        ) : (
          <div className="p-5 space-y-5 max-w-2xl">
            {/* Business details */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h3 className="text-base font-bold text-gray-900 mb-4">📋 Business Details</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Name', value: selected.name },
                  { label: 'Category', value: selected.categoryName },
                  { label: 'City', value: selected.cityName || '—' },
                  { label: 'Region', value: selected.region || '—' },
                  { label: 'Address', value: selected.address || '—' },
                  { label: 'Phone', value: selected.phone || '—' },
                  { label: 'Website', value: selected.website || '—' },
                  { label: 'Coordinates', value: selected.lat ? `${selected.lat}, ${selected.lng}` : '—' },
                ].map(({ label, value }) => (
                  <div key={label} className="flex flex-col">
                    <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</dt>
                    <dd className="text-gray-900 mt-0.5 truncate">
                      {value === '—' ? <span className="text-gray-400">—</span> : value}
                    </dd>
                  </div>
                ))}
              </dl>
              {selected.description && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <dt className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Description</dt>
                  <p className="text-sm text-gray-700">{selected.description}</p>
                </div>
              )}
              {selected.googleMapsUrl && (
                <a
                  href={selected.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                >
                  📍 Open in Maps
                </a>
              )}
            </div>

            {/* Verification checklist */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h3 className="text-base font-bold text-gray-900 mb-4">✅ Verification Checklist</h3>
              <div className="space-y-2">
                {checklistItems.map(({ key, label }) => (
                  <label key={key} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checklist[key]}
                      onChange={(e) => setChecklist((prev) => ({ ...prev, [key]: e.target.checked }))}
                      className="w-4 h-4 accent-teal-600"
                    />
                    <span className={`text-sm ${checklist[key] ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>{label}</span>
                    {checklist[key] && <span className="ml-auto text-teal-600 text-sm">✓</span>}
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {Object.values(checklist).filter(Boolean).length} / {checklistItems.length} checks completed
              </p>
            </div>

            {/* Decision */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <h3 className="text-base font-bold text-gray-900 mb-4">🏛️ Decision</h3>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {([
                  { value: 'approved', label: 'Approve', color: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
                  { value: 'needs_info', label: 'Needs Info', color: 'border-amber-500 bg-amber-50 text-amber-800' },
                  { value: 'rejected', label: 'Reject', color: 'border-red-500 bg-red-50 text-red-800' },
                ] as const).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setDecision(opt.value)}
                    className={`p-2.5 rounded-xl border-2 text-sm font-bold transition-all ${
                      decision === opt.value ? opt.color : 'border-gray-200 text-gray-500 hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                  Notes {decision === 'rejected' ? '(required)' : '(optional)'}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  required={decision === 'rejected'}
                  placeholder={
                    decision === 'rejected'
                      ? 'Explain why this listing is rejected…'
                      : decision === 'needs_info'
                        ? 'What information is missing?'
                        : 'Optional verification notes…'
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm outline-none focus:ring-2 focus:ring-teal-500 resize-none"
                />
              </div>

              <button
                onClick={handleDecision}
                disabled={submitting}
                className={`mt-4 w-full py-3 rounded-xl font-bold text-sm text-white transition-colors disabled:opacity-50 ${
                  decision === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' :
                  decision === 'rejected' ? 'bg-red-600 hover:bg-red-700' :
                  'bg-amber-500 hover:bg-amber-600'
                }`}
              >
                {submitting ? 'Submitting…' : `Submit Decision — ${decision.charAt(0).toUpperCase() + decision.slice(1)}`}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
