'use client';

// app/business-dashboard/prices/page.tsx — Pricing & Rates Management

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

interface PriceItem {
  amount?: number;
  currency: string;
  unit: string;
  source?: string;
  lastUpdated?: string;
  isVerified: boolean;
}

export default function BusinessPricesPage() {
  const { user } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [prices, setPrices] = useState<PriceItem[]>([]);
  const [indicator, setIndicator] = useState<'budget' | 'mid' | 'premium'>('mid');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // New item inputs
  const [newAmount, setNewAmount] = useState('');
  const [newCurrency, setNewCurrency] = useState('ETB');
  const [newUnit, setNewUnit] = useState('per night');
  const [newSource, setNewSource] = useState('Official Reception / Direct Tariff');

  const fetchBusinesses = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/businesses?ownerId=${user.id}`);
      const data = await res.json();
      const list = data.businesses || [];
      setBusinesses(list);
      if (list[0]) {
        setSelectedId(list[0].id);
        setPrices(list[0].prices || []);
        setIndicator(list[0].priceIndicator || 'mid');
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
      setPrices(b.prices || []);
      setIndicator(b.priceIndicator || 'mid');
    }
  };

  const addPriceItem = () => {
    if (!newAmount || isNaN(parseFloat(newAmount))) return;
    const item: PriceItem = {
      amount: parseFloat(newAmount),
      currency: newCurrency,
      unit: newUnit,
      source: newSource,
      lastUpdated: new Date().toISOString(),
      isVerified: false,
    };
    setPrices([...prices, item]);
    setNewAmount('');
  };

  const removePriceItem = (index: number) => {
    setPrices(prices.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!selectedId) return;
    setSaving(true);
    setSavedSuccess(false);
    try {
      const res = await fetch(`/api/businesses/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prices,
          priceIndicator: indicator,
        }),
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
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Tariffs, Prices & Availability</h1>
          <p className="text-sm text-gray-500 mt-1">Publish verified rates for accommodations, menus, tours, or transport.</p>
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

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 leading-relaxed">
        <strong>Price Policy:</strong> State current prices transparently. The platform strictly records currency, source, and last-updated date. Fictitious promotional prices or unconfirmed live availability are prohibited.
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold">
          ✓ Pricing information saved successfully.
        </div>
      )}

      {/* Price Category Indicator */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">Price Tier Classification</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'budget', label: 'Budget ($)', desc: 'Affordable, backpacker / standard' },
            { id: 'mid', label: 'Mid-range ($$)', desc: 'Comfortable, standard amenities' },
            { id: 'premium', label: 'Premium ($$$)', desc: 'Luxury, high-end hospitality' },
          ].map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => setIndicator(tier.id as any)}
              className={`p-3 rounded-xl border text-left transition ${
                indicator === tier.id ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-bold' : 'border-gray-200 hover:bg-gray-50 text-gray-700'
              }`}
            >
              <p className="text-xs">{tier.label}</p>
              <p className="text-[10px] text-gray-500 mt-0.5">{tier.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Add New Rate */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">Add Rate Item</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="font-bold text-gray-700 block mb-1">Amount</label>
            <input
              type="number"
              placeholder="e.g. 2500"
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 block mb-1">Currency</label>
            <select
              value={newCurrency}
              onChange={(e) => setNewCurrency(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none"
            >
              <option value="ETB">ETB (Ethiopian Birr)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-gray-700 block mb-1">Unit / Billing</label>
            <select
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl bg-white focus:outline-none"
            >
              <option value="per night">per night</option>
              <option value="per person">per person</option>
              <option value="per day">per day</option>
              <option value="per tour">per tour</option>
              <option value="per meal">per meal</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-gray-700 block mb-1">Source Provenance</label>
            <input
              type="text"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={addPriceItem}
          className="px-4 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-gray-800"
        >
          + Add Rate Item
        </button>
      </div>

      {/* Price items list */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">Current Rate List ({prices.length})</h2>
        {prices.length === 0 ? (
          <p className="text-xs text-gray-400 py-4">No specific price lines defined. Travelers will see general price indicator.</p>
        ) : (
          <div className="divide-y divide-gray-100 text-xs">
            {prices.map((p, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-gray-900 text-sm">
                    {p.amount} {p.currency}
                  </span>{' '}
                  <span className="text-gray-500 font-medium">/ {p.unit}</span>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    Source: {p.source || 'Direct Tariff'} • Updated {p.lastUpdated ? new Date(p.lastUpdated).toLocaleDateString() : 'Today'}
                  </div>
                </div>
                <button
                  onClick={() => removePriceItem(idx)}
                  className="text-xs text-rose-600 hover:text-rose-800 font-semibold"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="pt-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            {saving ? 'Saving…' : 'Save Price Settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
