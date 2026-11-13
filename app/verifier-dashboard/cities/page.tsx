'use client';

// app/verifier-dashboard/cities/page.tsx — Cities & Regional Coverage Review

import { useState } from 'react';
import Link from 'next/link';
import { ETHIOPIAN_CITIES } from '@/lib/citiesData';

export default function VerifierCitiesPage() {
  const [cities] = useState(ETHIOPIAN_CITIES);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('all');

  const regions = ['all', ...Array.from(new Set(cities.map((c) => c.region)))];

  const filtered = cities.filter((city) => {
    const matchesSearch =
      city.name.toLowerCase().includes(search.toLowerCase()) ||
      city.region.toLowerCase().includes(search.toLowerCase());
    const matchesRegion = selectedRegion === 'all' || city.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const totalBusinessesMapped = cities.reduce((acc, c) => acc + (c.businessCount ?? 0), 0);
  const geocodedCount = cities.filter((c) => c.coordinates).length;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Regional Coverage & Geo-Audit</h1>
          <p className="text-sm text-gray-500 mt-1">
            Audit geographical distribution, GPS boundaries, elevation, and business density across Ethiopia.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-teal-50 text-teal-800 font-bold px-3 py-1.5 rounded-xl border border-teal-200">
            {cities.length} Municipalities Audited
          </span>
        </div>
      </div>

      {/* Coverage KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Configured Cities</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{cities.length}</p>
          <p className="text-[11px] text-teal-700 font-semibold mt-1">Across 12 Ethiopian Regions</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Geocoded Coordinates</p>
          <p className="text-2xl font-black text-teal-700 mt-1">
            {geocodedCount} / {cities.length} ({Math.round((geocodedCount / cities.length) * 100)}%)
          </p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">✓ Precision GPS verified</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Mapped Listings</p>
          <p className="text-2xl font-black text-gray-900 mt-1">{totalBusinessesMapped.toLocaleString()}+</p>
          <p className="text-[11px] text-gray-400 mt-1">Live active venues & services</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex-1 flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-xl border border-gray-200">
          <span className="text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search by city name (e.g. Addis Ababa, Hawassa, Gondar)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-gray-500 whitespace-nowrap">Region:</label>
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
          <div key={city.id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between hover:border-teal-300 transition">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-base font-bold text-gray-900">{city.name}</h2>
                  <span className="text-xs bg-teal-50 text-teal-800 font-bold px-2.5 py-0.5 rounded-full border border-teal-200 inline-block mt-0.5">
                    {city.region}
                  </span>
                </div>
                <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-xl">
                  {city.businessCount ?? 0} Places
                </span>
              </div>

              <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{city.description}</p>

              <div className="p-3 bg-gray-50 rounded-xl space-y-1 text-xs text-gray-600 border border-gray-100">
                <div className="flex justify-between">
                  <span className="text-gray-400">GPS Geocode:</span>
                  <span className="font-mono font-bold text-teal-800">
                    {city.coordinates ? `${city.coordinates.latitude.toFixed(4)}°, ${city.coordinates.longitude.toFixed(4)}°` : 'Pending'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Coverage Status:</span>
                  <span className="font-semibold text-emerald-700">✓ Audited Territory</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
              <Link
                href={`/cities/${city.slug}`}
                target="_blank"
                className="font-bold text-teal-700 hover:underline"
              >
                Public City Guide ↗
              </Link>
              <Link
                href={`/verifier-dashboard/businesses`}
                className="text-gray-500 hover:text-gray-800 font-medium"
              >
                View Listings →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
