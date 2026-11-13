'use client';

// app/admin/categories/page.tsx — Category & Subcategory Management

import { useState } from 'react';
import Link from 'next/link';
import { MAIN_CATEGORIES } from '@/lib/sampleData';

const SUBCATEGORIES: Record<string, string[]> = {
  'cat-hotels': ['Luxury Hotels', 'Eco-Lodges', 'Guest Houses', 'Resorts', 'Hostels'],
  'cat-restaurants': ['Traditional Ethiopian Cuisine', 'Coffee Houses & Roasters', 'Pastry & Bakeries', 'International Dining', 'Tej Houses'],
  'cat-tourism': ['Historical Castles & Churches', 'National Parks & Wildlife', 'Museums & Galleries', 'Trekking Expeditions', 'Cultural Heritage'],
  'cat-healthcare': ['Hospitals & Clinics', 'Pharmacies', 'Emergency Services'],
  'cat-education': ['Universities', 'International Schools', 'Language Centers'],
  'cat-infrastructure': ['Airport Terminals', 'Bus Terminals', 'Train Stations'],
};

export default function AdminCategoriesPage() {
  const [categories] = useState(MAIN_CATEGORIES);
  const [selectedCat, setSelectedCat] = useState(MAIN_CATEGORIES[0]);

  const activeSubs = SUBCATEGORIES[selectedCat.id] || ['General Services', 'Verified Providers'];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Directory Categories</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage primary business sectors and travel niches across Ethiopia.
          </p>
        </div>
        <span className="text-xs bg-red-50 text-red-700 font-bold px-3 py-1.5 rounded-xl border border-red-200">
          {categories.length} Primary Categories
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category List */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400 px-2 py-1">Main Sectors</h2>
          <div className="space-y-1">
            {categories.map((cat) => {
              const count = (SUBCATEGORIES[cat.id] || []).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCat(cat)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition ${
                    selectedCat.id === cat.id
                      ? 'bg-red-50 text-red-900 font-bold border border-red-200'
                      : 'text-gray-700 hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{cat.icon}</span>
                    <div>
                      <p className="text-sm font-semibold">{cat.name}</p>
                      <p className="text-[11px] text-gray-400">{count} subcategories</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">→</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Category Details & Subcategories */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
              <span className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center text-3xl">
                {selectedCat.icon}
              </span>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selectedCat.name}</h2>
                <p className="text-xs text-gray-500">{selectedCat.description || 'Verified sector in Around Ethiopia'}</p>
              </div>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600">Subcategories</h3>
                <Link
                  href={`/admin/businesses?category=${selectedCat.id}`}
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  View Listings in this Category →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeSubs.map((sub, i) => (
                  <div key={i} className="p-3 bg-gray-50 border border-gray-200 rounded-xl flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-xs font-medium text-gray-800">{sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
