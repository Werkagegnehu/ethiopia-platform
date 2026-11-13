'use client';

// app/business-dashboard/services/page.tsx — Services Management

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

const COMMON_SERVICES = [
  'Airport Shuttle Service',
  'Guided City Tours',
  'Luggage Storage',
  '24-Hour Front Desk',
  'Laundry & Dry Cleaning',
  'Currency Exchange',
  'Car Rental Arrangements',
  'Event & Conference Hosting',
  'Traditional Coffee Ceremony',
  'Vegetarian & Fasting Food Menu',
  'Room Service',
  'Wake-up Service',
];

export default function BusinessServicesPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [services, setServices] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState('');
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
        setServices(list[0].services || []);
      }
    } catch {}
  }, [user]);

  useEffect(() => {
    fetchBusinesses();
  }, [fetchBusinesses]);

  const handleSelectBiz = (id: string) => {
    setSelectedId(id);
    const b = businesses.find((biz) => biz.id === id);
    if (b) setServices(b.services || []);
  };

  const toggleService = (s: string) => {
    if (services.includes(s)) {
      setServices(services.filter((item) => item !== s));
    } else {
      setServices([...services, s]);
    }
  };

  const addCustomService = () => {
    if (!customInput.trim()) return;
    if (!services.includes(customInput.trim())) {
      setServices([...services, customInput.trim()]);
    }
    setCustomInput('');
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`/api/businesses/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services }),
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
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Services & Offerings</h1>
          <p className="text-sm text-gray-500 mt-1">Select standard travel services or define custom guest experiences.</p>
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
          ✓ Services updated successfully.
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Popular Services</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {COMMON_SERVICES.map((s) => {
              const checked = services.includes(s);
              return (
                <label
                  key={s}
                  onClick={() => toggleService(s)}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer text-xs font-medium transition ${
                    checked ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className={`w-4 h-4 rounded flex items-center justify-center border text-[10px] ${checked ? 'bg-emerald-600 text-white border-emerald-600' : 'border-gray-300'}`}>
                    {checked && '✓'}
                  </span>
                  <span>{s}</span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="border-t border-gray-100 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Add Custom Service</h2>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Traditional Honey Wine Tasting, Habesha Coffee Ceremony"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomService}
              className="px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-800"
            >
              Add
            </button>
          </div>
        </div>

        {services.length > 0 && (
          <div className="border-t border-gray-100 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Selected Services ({services.length})</h2>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => (
                <span key={s} className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-semibold rounded-lg border border-emerald-200">
                  {s}
                  <button onClick={() => toggleService(s)} className="text-emerald-500 hover:text-emerald-800">✕</button>
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            {saving ? 'Saving…' : 'Save Services'}
          </button>
        </div>
      </div>
    </div>
  );
}
