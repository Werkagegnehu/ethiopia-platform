'use client';

// app/admin/cities/page.tsx — Ethiopian Cities & Regional Administration

import { useState } from 'react';
import Link from 'next/link';
import { ETHIOPIAN_CITIES } from '@/lib/citiesData';

export default function AdminCitiesPage() {
  const [cities, setCities] = useState(ETHIOPIAN_CITIES);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // New city form
  const [newName, setNewName] = useState('');
  const [newRegion, setNewRegion] = useState('Oromia');
  const [newDesc, setNewDesc] = useState('');
  const [newLat, setNewLat] = useState('');
  const [newLng, setNewLng] = useState('');

  const regions = ['all', ...Array.from(new Set(cities.map((c) => c.region)))];

  const filtered = cities.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.region.toLowerCase().includes(search.toLowerCase());
    const matchesRegion = selectedRegion === 'all' || c.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const totalListings = cities.reduce((acc, c) => acc + (c.businessCount ?? 0), 0);

  const handleAddCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const lat = parseFloat(newLat);
    const lng = parseFloat(newLng);

    const added = {
      id: `city-${Date.now()}`,
      slug: newName.toLowerCase().replace(/\s+/g, '-'),
      name: newName.trim(),
      region: newRegion,
      description: newDesc || `Dynamic destination in ${newRegion}, Ethiopia.`,
      image: '/images/cities/addis-ababa.webp',
      businessCount: 0,
      coordinates: !isNaN(lat) && !isNaN(lng) ? { latitude: lat, longitude: lng } : undefined,
      isActive: true,
    };

    setCities([added as any, ...cities]);
    setShowAddModal(false);
    setNewName('');
    setNewDesc('');
    setNewLat('');
    setNewLng('');
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Ethiopian Cities & Regions</h1>
          <p className="text-sm text-gray-500 mt-1">
            Directory coverage, regional distribution, and geocoded destination mapping across Ethiopia.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            + Add New Destination
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Destinations</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{cities.length}</p>
          <p className="text-[11px] text-red-600 font-semibold mt-1">12 Regional States & Chartered Cities</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Directory Listings</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{totalListings.toLocaleString()}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Live active businesses mapped</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">GPS Coverage Status</p>
          <p className="text-2xl font-black text-gray-900 mt-1">
            {cities.filter((c) => c.coordinates).length} / {cities.length}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">Precision geocoded destinations</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex-1 flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200">
          <span className="text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Filter cities by name or region (e.g. Addis Ababa, Amhara, Oromia, Sidama)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-gray-500 whitespace-nowrap">Filter Region:</label>
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r === 'all' ? 'All Regions' : r}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* City Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((city) => (
          <div
            key={city.id}
            className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:border-red-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="text-base font-bold text-gray-900">{city.name}</h2>
                  <p className="text-xs font-semibold text-red-600">{city.region}</p>
                </div>
                <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-xl">
                  {city.businessCount ?? 0} Listings
                </span>
              </div>

              <p className="text-xs text-gray-600 mb-4 line-clamp-2 leading-relaxed">{city.description}</p>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
              <span className="text-gray-400 font-mono text-[11px]">
                📍 {city.coordinates ? `${city.coordinates.latitude.toFixed(4)}, ${city.coordinates.longitude.toFixed(4)}` : 'Coordinates Pending'}
              </span>
              <Link
                href={`/cities/${city.slug}`}
                target="_blank"
                className="font-bold text-red-600 hover:underline"
              >
                View City Page ↗
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Add City Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900">Add New Ethiopian Destination</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <form onSubmit={handleAddCity} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Destination Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Debre Zeit (Bishoftu)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Regional State / Territory</label>
                <select
                  value={newRegion}
                  onChange={(e) => setNewRegion(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl font-semibold bg-white"
                >
                  <option value="Addis Ababa">Addis Ababa (Chartered City)</option>
                  <option value="Dire Dawa">Dire Dawa (Chartered City)</option>
                  <option value="Oromia">Oromia</option>
                  <option value="Amhara">Amhara</option>
                  <option value="Sidama">Sidama</option>
                  <option value="Tigray">Tigray</option>
                  <option value="Somali">Somali</option>
                  <option value="Afar">Afar</option>
                  <option value="South Ethiopia">South Ethiopia</option>
                  <option value="Central Ethiopia">Central Ethiopia</option>
                  <option value="Southwest Ethiopia">Southwest Ethiopia</option>
                  <option value="Benishangul-Gumuz">Benishangul-Gumuz</option>
                  <option value="Gambela">Gambela</option>
                  <option value="Harari">Harari</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Latitude (° N)</label>
                  <input
                    type="text"
                    value={newLat}
                    onChange={(e) => setNewLat(e.target.value)}
                    placeholder="8.7500"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl font-mono focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Longitude (° E)</label>
                  <input
                    type="text"
                    value={newLng}
                    onChange={(e) => setNewLng(e.target.value)}
                    placeholder="38.9800"
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl font-mono focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Brief summary of attractions, lakes, or historical landmarks..."
                  className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold bg-red-600 text-white hover:bg-red-700 rounded-xl shadow-xs"
                >
                  Save Destination
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
