'use client';

// app/business-dashboard/hours/page.tsx — Opening Hours Management

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

interface DayHour {
  open: string;
  close: string;
  isClosed: boolean;
}

export default function BusinessHoursPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [hours, setHours] = useState<Record<string, DayHour>>({});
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
        const existing = list[0].openingHours || {};
        const populated: Record<string, DayHour> = {};
        for (const day of DAYS) {
          populated[day] = existing[day] || { open: '08:00', close: '22:00', isClosed: false };
        }
        setHours(populated);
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
      const existing = b.openingHours || {};
      const populated: Record<string, DayHour> = {};
      for (const day of DAYS) {
        populated[day] = existing[day] || { open: '08:00', close: '22:00', isClosed: false };
      }
      setHours(populated);
    }
  };

  const updateDay = (day: string, field: keyof DayHour, val: any) => {
    setHours({
      ...hours,
      [day]: { ...hours[day], [field]: val },
    });
  };

  const setAll24Hours = () => {
    const updated: Record<string, DayHour> = {};
    for (const day of DAYS) {
      updated[day] = { open: '00:00', close: '23:59', isClosed: false };
    }
    setHours(updated);
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`/api/businesses/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ openingHours: hours }),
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
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Operating Hours & Schedule</h1>
          <p className="text-sm text-gray-500 mt-1">Configure your daily hours so travelers know when your venue is welcoming guests.</p>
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
          ✓ Operating hours saved successfully.
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={setAll24Hours}
            className="px-3 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition"
          >
            Set All to 24/7 Service (Hotels / Lodges)
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {DAYS.map((day) => {
            const h = hours[day] || { open: '08:00', close: '22:00', isClosed: false };
            return (
              <div key={day} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <span className="font-bold text-gray-900 w-28">{day}</span>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-gray-600 font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={h.isClosed}
                      onChange={(e) => updateDay(day, 'isClosed', e.target.checked)}
                      className="rounded text-red-600"
                    />
                    <span>Closed</span>
                  </label>

                  {!h.isClosed && (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={h.open}
                        onChange={(e) => updateDay(day, 'open', e.target.value)}
                        className="px-2.5 py-1 border border-gray-200 rounded-lg text-xs"
                      />
                      <span className="text-gray-400">to</span>
                      <input
                        type="time"
                        value={h.close}
                        onChange={(e) => updateDay(day, 'close', e.target.value)}
                        className="px-2.5 py-1 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            {saving ? 'Saving…' : 'Save Operating Hours'}
          </button>
        </div>
      </div>
    </div>
  );
}
