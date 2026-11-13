'use client';

// app/business-dashboard/facilities/page.tsx — Facilities & Amenities

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

const DEFAULT_FACILITIES = [
  { id: 'wifi', label: 'High-Speed Wi-Fi', icon: '📶' },
  { id: 'generator', label: 'Standby Power Generator (24/7)', icon: '⚡' },
  { id: 'parking', label: 'Secure On-Site Parking', icon: '🅿️' },
  { id: 'shuttle', label: 'Airport Shuttle Transport', icon: '🚐' },
  { id: 'ac', label: 'Air Conditioning / Climate Control', icon: '❄️' },
  { id: 'restaurant', label: 'Full-Service Restaurant', icon: '🍽️' },
  { id: 'bar', label: 'Bar & Lounge', icon: '🍸' },
  { id: 'pool', label: 'Swimming Pool', icon: '🏊' },
  { id: 'gym', label: 'Fitness Center / Gym', icon: '💪' },
  { id: 'spa', label: 'Traditional Spa & Steam Room', icon: '🧖' },
  { id: 'conference', label: 'Meeting & Conference Rooms', icon: '📽️' },
  { id: 'accessible', label: 'Wheelchair Accessible', icon: '♿' },
];

export default function BusinessFacilitiesPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [facilities, setFacilities] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchBusinesses = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      const list = data.businesses || [];
      setBusinesses(list);
      if (list[0]) {
        setSelectedId(list[0].id);
        const existing = list[0].facilities || [];
        const merged = DEFAULT_FACILITIES.map((df) => {
          const match = existing.find((e: any) => e.id === df.id);
          return { ...df, available: match ? Boolean(match.available) : false };
        });
        setFacilities(merged);
      }
    } catch {}
  }, [user]);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const handleSelectBiz = (id: string) => {
    setSelectedId(id);
    const b = businesses.find((biz) => biz.id === id);
    if (b) {
      const existing = b.facilities || [];
      const merged = DEFAULT_FACILITIES.map((df) => {
        const match = existing.find((e: any) => e.id === df.id);
        return { ...df, available: match ? Boolean(match.available) : false };
      });
      setFacilities(merged);
    }
  };

  const toggleFacility = (id: string) => {
    setFacilities(
      facilities.map((f) => (f.id === id ? { ...f, available: !f.available } : f))
    );
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`/api/businesses/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ facilities }),
      });
      if (res.ok) setSavedSuccess(true);
    } catch {} finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Facilities & Amenities Checklist</h1>
          <p className="text-sm text-gray-500 mt-1">Specify verified amenities provided at your establishment.</p>
        </div>
        {businesses.length > 1 && (
          <select
            value={selectedId}
            onChange={(e) => handleSelectBiz(e.target.value)}
            className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs bg-white font-bold"
          >
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
          ✓ Facilities updated successfully.
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {facilities.map((f) => (
            <label
              key={f.id}
              onClick={() => toggleFacility(f.id)}
              className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                f.available
                  ? 'border-emerald-500 bg-emerald-50/40 text-emerald-950 font-bold'
                  : 'border-gray-200 hover:bg-gray-50 text-gray-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{f.icon}</span>
                <span className="text-xs">{f.label}</span>
              </div>
              <span className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-bold ${f.available ? 'bg-emerald-600 text-white' : 'border border-gray-300'}`}>
                {f.available ? '✓' : ''}
              </span>
            </label>
          ))}
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            {saving ? 'Saving…' : 'Save Facilities'}
          </button>
        </div>
      </div>
    </div>
  );
}
