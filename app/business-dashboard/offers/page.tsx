'use client';

// app/business-dashboard/offers/page.tsx — Special Offers & Holiday Promotions

import { useState } from 'react';

interface PromoOffer {
  id: string;
  title: string;
  discount: string;
  validUntil: string;
  description: string;
  isActive: boolean;
}

export default function BusinessOffersPage() {
  const [offers, setOffers] = useState<PromoOffer[]>([
    {
      id: 'timkat-special',
      title: 'Timkat Festival Pilgrim & Traveler Special',
      discount: '15% OFF',
      validUntil: '2027-01-25',
      description: 'Book 3+ nights and enjoy complimentary airport transfers and daily traditional breakfast.',
      isActive: true,
    },
  ]);

  const [title, setTitle] = useState('');
  const [discount, setDiscount] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [description, setDescription] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setOffers([
      ...offers,
      {
        id: Date.now().toString(),
        title: title.trim(),
        discount: discount.trim() || 'Special Rate',
        validUntil: validUntil || 'Ongoing',
        description: description.trim(),
        isActive: true,
      },
    ]);
    setTitle(''); setDiscount(''); setValidUntil(''); setDescription('');
    setShowAdd(false);
  };

  const toggleActive = (id: string) => {
    setOffers(offers.map((o) => (o.id === id ? { ...o, isActive: !o.isActive } : o)));
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Offers & Promotions</h1>
          <p className="text-sm text-gray-500 mt-1">Attract travelers during Ethiopian holidays, festival seasons, and off-peak periods.</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
        >
          {showAdd ? 'Cancel' : '+ New Promotion'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">Create Promotional Offer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-gray-700 block mb-1">Offer Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Meskel Celebration Stay Package"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Discount Tag</label>
              <input
                type="text"
                placeholder="e.g. 20% OFF or Free Breakfast"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700 block mb-1">Valid Until</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-bold text-gray-700 block mb-1">Offer Terms & Description</label>
              <textarea
                rows={2}
                placeholder="Detail package inclusions, minimum night requirements, or tour dates…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:outline-none"
              />
            </div>
          </div>
          <button type="submit" className="px-5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">
            Save Offer
          </button>
        </form>
      )}

      <div className="space-y-4">
        {offers.map((o) => (
          <div key={o.id} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-900 text-base">{o.title}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                  {o.discount}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${o.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                  {o.isActive ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="text-xs text-gray-600">{o.description}</p>
              <p className="text-[11px] text-gray-400">Valid until: {o.validUntil}</p>
            </div>

            <button
              onClick={() => toggleActive(o.id)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-gray-200 hover:bg-gray-50"
            >
              {o.isActive ? 'Pause' : 'Activate'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
