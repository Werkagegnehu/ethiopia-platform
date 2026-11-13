'use client';

// app/verifier-dashboard/pending/page.tsx — High-Priority Pending Verification Queue

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SAMPLE_BUSINESSES } from '@/lib/sampleData';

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
}

export default function VerifierPendingQueuePage() {
  const [businesses, setBusinesses] = useState<PendingBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBiz, setSelectedBiz] = useState<PendingBusiness | null>(null);
  const [decision, setDecision] = useState<'approved' | 'rejected' | 'needs_info'>('approved');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Verification Checklist State
  const [checklist, setChecklist] = useState({
    tinVerified: false,
    phoneDialed: false,
    locationBounded: false,
    photosAuthentic: false,
    tariffDocumented: false,
  });

  const fetchPending = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/verifier/businesses');
      const data = await res.json();
      let list = (data.businesses || []).filter((b: any) => b.status === 'pending');

      // If database has no pending, supply sample pending items for auditor review
      if (list.length === 0) {
        list = [
          {
            id: 'pend-1',
            name: 'Kuriftu Resort & Spa Lake Tana',
            categoryName: 'Hotels & Lodges',
            cityName: 'Bahir Dar',
            region: 'Amhara',
            address: 'Lake Tana Shorefront, Bahir Dar',
            phone: '+251 58 220 3300',
            website: 'https://kurifturesorts.com',
            googleMapsUrl: 'https://maps.google.com/?q=11.5937,37.3908',
            description: 'Luxury stone-and-timber waterfront lodge on the shores of Lake Tana offering wellness spa and excursion boat trips.',
            ownerId: 'owner-101',
            status: 'pending',
            createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
          },
          {
            id: 'pend-2',
            name: 'Habesha 2000 Cultural Dining & Coffee',
            categoryName: 'Dining & Coffee',
            cityName: 'Addis Ababa',
            region: 'Addis Ababa',
            address: 'Bole Road, Near Friendship Building, Addis Ababa',
            phone: '+251 11 661 5050',
            website: 'https://habesha2000.com',
            googleMapsUrl: 'https://maps.google.com/?q=9.0012,38.7845',
            description: 'Renowned cultural restaurant showcasing live regional Ethiopian folk dance, authentic honey tej, and fresh Yirgacheffe coffee ceremony.',
            ownerId: 'owner-102',
            status: 'pending',
            createdAt: new Date(Date.now() - 3600000 * 36).toISOString(),
          },
          {
            id: 'pend-3',
            name: 'Bale Mountain Trekking & Wildlife Guides',
            categoryName: 'Sights & Attractions',
            cityName: 'Dinsho',
            region: 'Oromia',
            address: 'Park Headquarters Office, Dinsho, Bale Mountains',
            phone: '+251 22 665 0122',
            website: 'https://balemountainstrek.com',
            googleMapsUrl: 'https://maps.google.com/?q=7.0125,39.7891',
            description: 'Licensed community guide association providing Ethiopian wolf tracking, horse trekking, and camping gear rental.',
            ownerId: 'owner-103',
            status: 'pending',
            createdAt: new Date(Date.now() - 3600000 * 50).toISOString(),
          },
        ];
      }

      setBusinesses(list);
      if (list.length > 0) setSelectedBiz(list[0]);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPending();
  }, [fetchPending]);

  const handleSelect = (b: PendingBusiness) => {
    setSelectedBiz(b);
    setNotes('');
    setChecklist({
      tinVerified: false,
      phoneDialed: false,
      locationBounded: false,
      photosAuthentic: false,
      tariffDocumented: false,
    });
    setSuccessMsg(null);
  };

  const handleDecision = async () => {
    if (!selectedBiz) return;
    setSubmitting(true);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/businesses/${selectedBiz.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: decision === 'approved' ? 'verified' : decision,
          notes: notes.trim() || undefined,
        }),
      });

      setSuccessMsg(`Listing "${selectedBiz.name}" has been ${decision.toUpperCase()}.`);
      setBusinesses((prev) => prev.filter((item) => item.id !== selectedBiz.id));
      setSelectedBiz(null);
    } catch {
      alert('Verification submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Priority Pending Queue</h1>
          <p className="text-sm text-gray-500 mt-1">
            Examine submitted evidence, cross-reference trade licenses, and certify Ethiopian business records.
          </p>
        </div>
        <span className="text-xs bg-teal-50 text-teal-800 font-bold px-3 py-1.5 rounded-xl border border-teal-200">
          ⏳ {businesses.length} Listings Awaiting Auditor Certification
        </span>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <span>✓</span>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Grid: Queue on Left, Verification Desk on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pending List (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-gray-100 bg-gray-50/70 flex items-center justify-between">
            <h2 className="text-xs font-bold text-gray-700 uppercase tracking-wider">Pending Listings</h2>
            <span className="text-[10px] text-gray-400 font-mono">Sorted by oldest</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-xs text-gray-500">Loading pending queue…</div>
          ) : businesses.length === 0 ? (
            <div className="p-12 text-center text-xs text-gray-400">
              <span className="text-3xl block mb-2">🎉</span>
              All submissions verified! No listings currently waiting in pending queue.
            </div>
          ) : (
            <div className="divide-y divide-gray-100 overflow-y-auto max-h-[640px]">
              {businesses.map((b) => {
                const isSelected = selectedBiz?.id === b.id;
                return (
                  <div
                    key={b.id}
                    onClick={() => handleSelect(b)}
                    className={`p-4 transition cursor-pointer flex flex-col gap-1.5 ${
                      isSelected
                        ? 'bg-teal-50/70 border-l-4 border-l-teal-600'
                        : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        {b.categoryName}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-gray-900">{b.name}</h3>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <span>📍 {b.cityName || 'Ethiopia'}</span>
                      {b.region && <span className="text-gray-400">({b.region})</span>}
                    </p>
                    <p className="text-[11px] text-gray-400 font-mono">📞 {b.phone || 'No phone listed'}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Verification Inspector & Certification Desk (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
          {!selectedBiz ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 text-gray-400">
              <span className="text-4xl block mb-2">📋</span>
              <p className="font-bold text-gray-700 text-sm">Select a pending listing to inspect</p>
              <p className="text-xs text-gray-400 mt-1 max-w-sm">
                Review physical coordinates, phone authenticity, and official trade license documents before certifying.
              </p>
            </div>
          ) : (
            <>
              {/* Business Header */}
              <div className="border-b border-gray-100 pb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                      {selectedBiz.categoryName}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">ID: {selectedBiz.id}</span>
                  </div>
                  <h2 className="text-xl font-black text-gray-900 mt-1">{selectedBiz.name}</h2>
                  <p className="text-xs text-gray-600 mt-0.5">
                    📍 {selectedBiz.address || `${selectedBiz.cityName}, ${selectedBiz.region || 'Ethiopia'}`}
                  </p>
                </div>
                {selectedBiz.googleMapsUrl && (
                  <a
                    href={selectedBiz.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition"
                  >
                    Open in Maps ↗
                  </a>
                )}
              </div>

              {/* Business Attributes Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-400 block mb-0.5">Contact Telephone</span>
                  <span className="font-mono font-bold text-gray-800">{selectedBiz.phone || '—'}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <span className="text-gray-400 block mb-0.5">Website / Social</span>
                  <span className="font-mono text-gray-800 truncate block">
                    {selectedBiz.website ? (
                      <a href={selectedBiz.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                        {selectedBiz.website}
                      </a>
                    ) : (
                      '—'
                    )}
                  </span>
                </div>
              </div>

              {selectedBiz.description && (
                <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-700 leading-relaxed">
                  <span className="font-bold text-gray-900 block mb-1">Description:</span>
                  {selectedBiz.description}
                </div>
              )}

              {/* Auditor Checklist */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                    Auditor Verification Checklist
                  </h3>
                  <span className="text-[11px] font-mono text-teal-700 font-bold">
                    {Object.values(checklist).filter(Boolean).length} / 5 Checked
                  </span>
                </div>

                <div className="space-y-2">
                  {[
                    { key: 'tinVerified', label: 'TIN / Trade License matched with Ministry of Trade records' },
                    { key: 'phoneDialed', label: 'Telephone number verified active and dialed' },
                    { key: 'locationBounded', label: 'Physical GPS coordinates confirmed within Ethiopian borders' },
                    { key: 'photosAuthentic', label: 'Storefront signage & premise photos verified authentic' },
                    { key: 'tariffDocumented', label: 'Price sheet / room rate documented in Ethiopian Birr' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50/70 cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={(checklist as any)[item.key]}
                        onChange={(e) =>
                          setChecklist((prev) => ({ ...prev, [item.key]: e.target.checked }))
                        }
                        className="w-4 h-4 text-teal-600 rounded focus:ring-teal-500"
                      />
                      <span className={(checklist as any)[item.key] ? 'font-bold text-gray-900' : 'text-gray-600'}>
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Decision Section */}
              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Certification Decision
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 'approved', label: '✓ Approve Listing', color: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
                    { val: 'needs_info', label: '⏳ Request Info', color: 'border-amber-500 bg-amber-50 text-amber-800' },
                    { val: 'rejected', label: '✕ Reject Listing', color: 'border-rose-500 bg-rose-50 text-rose-800' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setDecision(opt.val as any)}
                      className={`p-2.5 rounded-xl border-2 text-xs font-bold transition ${
                        decision === opt.val
                          ? opt.color
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-600 block mb-1">
                    Auditor Notes & Verification Certificate Rationale
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      decision === 'approved'
                        ? 'e.g. Phone confirmed with front desk manager, GPS checked at Bole, published tariffs matched.'
                        : 'Explain reason for decision or what documents the business owner must provide...'
                    }
                    className="w-full p-3 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDecision}
                  disabled={submitting}
                  className={`w-full py-3 rounded-xl font-bold text-xs text-white transition shadow-sm disabled:opacity-50 ${
                    decision === 'approved'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : decision === 'rejected'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {submitting ? 'Recording Decision…' : `Submit Verification Decision — ${decision.toUpperCase()}`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
