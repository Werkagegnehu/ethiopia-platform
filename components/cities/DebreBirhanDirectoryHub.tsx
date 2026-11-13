'use client';

// components/cities/DebreBirhanDirectoryHub.tsx
// Comprehensive directory hub for Debre Birhan / Debre Berhan featuring Debre Berhan University Portals,
// Municipal e-services, Emperor Zara Yaqob Heritage, Haile Resort Debre Birhan,
// 13 Sector Explorers, and 165+ Live Google Maps Search Queries.

import { useState, useMemo } from 'react';
import {
  DEBRE_BIRHAN_CIVIC_DIRECTORIES,
  DEBRE_BIRHAN_SECTOR_HUBS,
  DEBRE_BIRHAN_VERIFIED_INSTITUTIONS,
} from '@/lib/debreBirhanDirectoryData';
import type { CivicDirectory, SectorHub } from '@/lib/addisAbabaDirectoryData';
import BusinessCard from '@/components/business/BusinessCard';
import ExternalActionLink from '@/components/common/ExternalActionLink';

export default function DebreBirhanDirectoryHub() {
  const [selectedSectorId, setSelectedSectorId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'sectors' | 'directories' | 'institutions'>('all');

  // Filter sector hubs based on sector selection & search query
  const filteredSectors: SectorHub[] = useMemo(() => {
    let list = DEBRE_BIRHAN_SECTOR_HUBS;
    if (selectedSectorId !== 'all') {
      list = list.filter((s) => s.id === selectedSectorId);
    }

    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase().trim();
    const results: SectorHub[] = [];

    for (const sector of list) {
      const titleMatch = sector.title.toLowerCase().includes(q);
      const descMatch = sector.description.toLowerCase().includes(q);
      const portalMatches = (sector.officialPortals || []).filter(
        (p) => p.name.toLowerCase().includes(q) || p.note.toLowerCase().includes(q)
      );
      const mapMatches = sector.googleMapsSearches.filter(
        (m) => m.label.toLowerCase().includes(q) || m.query.toLowerCase().includes(q)
      );

      if (titleMatch || descMatch || portalMatches.length > 0 || mapMatches.length > 0) {
        results.push({
          ...sector,
          googleMapsSearches: titleMatch || descMatch ? sector.googleMapsSearches : mapMatches,
          officialPortals: titleMatch || descMatch ? sector.officialPortals : portalMatches,
        });
      }
    }
    return results;
  }, [selectedSectorId, searchQuery]);

  // Filter general civic directories
  const filteredCivicDirectories = useMemo(() => {
    if (!searchQuery.trim()) return DEBRE_BIRHAN_CIVIC_DIRECTORIES;
    const q = searchQuery.toLowerCase().trim();
    return DEBRE_BIRHAN_CIVIC_DIRECTORIES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.badge.toLowerCase().includes(q) ||
        d.highlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Filter verified institutions
  const filteredInstitutions = useMemo(() => {
    if (!searchQuery.trim()) return DEBRE_BIRHAN_VERIFIED_INSTITUTIONS;
    const q = searchQuery.toLowerCase().trim();
    return DEBRE_BIRHAN_VERIFIED_INSTITUTIONS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q)) ||
        b.category.name.toLowerCase().includes(q) ||
        (b.highlights && b.highlights.some((h) => h.toLowerCase().includes(q)))
    );
  }, [searchQuery]);

  // Total Google Maps query count
  const totalQueriesCount = useMemo(() => {
    return DEBRE_BIRHAN_SECTOR_HUBS.reduce((acc, s) => acc + s.googleMapsSearches.length, 0);
  }, []);

  return (
    <section className="mt-14 mb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-indigo-900/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold uppercase tracking-wider">
              <span>🏛️</span>
              <span>Debre Birhan Civic & North Shewa Directory Hub</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold">
              <span>⛰️</span>
              <span>2,840m Altitude · Emperor Zara Yaqob Heritage</span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Debre Birhan / Debre Berhan Local Discovery & Business Directory
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-6 max-w-3xl">
            Founded in 1456 by Emperor Zara Yaqob, Debre Birhan is one of Ethiopia’s most historic highland cities and a modern industrial powerhouse. Connect directly to municipal administration services, Debre Berhan University (DBU), Haile Resort, teaching hospitals, and explore <span className="font-semibold text-cyan-300">13 economic sectors</span> with <span className="font-semibold text-cyan-300">{totalQueriesCount}+ verified live Google Maps search queries</span>.
          </p>

          {/* Search bar inside header */}
          <div className="relative max-w-2xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotels, DBU campus, hospitals, banks, markets, wool factories..."
              className="w-full py-3.5 pl-11 pr-4 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white/20 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400 backdrop-blur-md transition-all"
            />
            <span className="absolute left-3.5 top-3.5 text-gray-400 text-base">🔍</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3 text-xs bg-white/20 hover:bg-white/30 text-white px-2 py-1 rounded-md"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Pill Ribbon */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/10">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-cyan-400">{DEBRE_BIRHAN_CIVIC_DIRECTORIES.length}</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Civic & Maps Portals</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-blue-400">{DEBRE_BIRHAN_SECTOR_HUBS.length}</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Economic Sectors</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-indigo-400">{totalQueriesCount}+</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Live Maps Searches</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-emerald-400">{DEBRE_BIRHAN_VERIFIED_INSTITUTIONS.length}</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Verified Places</div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-2 mt-8 mb-6 border-b border-gray-200 pb-3">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'all'
              ? 'bg-indigo-900 text-white shadow-md shadow-indigo-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          🌐 All Resources
        </button>
        <button
          onClick={() => setActiveTab('sectors')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'sectors'
              ? 'bg-indigo-900 text-white shadow-md shadow-indigo-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          📂 13 Sector Explorers ({totalQueriesCount}+ Searches)
        </button>
        <button
          onClick={() => setActiveTab('directories')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'directories'
              ? 'bg-indigo-900 text-white shadow-md shadow-indigo-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          🏛️ University & Municipal Portals ({DEBRE_BIRHAN_CIVIC_DIRECTORIES.length})
        </button>
        <button
          onClick={() => setActiveTab('institutions')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'institutions'
              ? 'bg-indigo-900 text-white shadow-md shadow-indigo-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          ⭐ Verified Places ({filteredInstitutions.length})
        </button>
      </div>

      {/* Sector Category Pills */}
      {(activeTab === 'all' || activeTab === 'sectors') && (
        <div className="mb-8">
          <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">
            Filter by Sector:
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedSectorId('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedSectorId === 'all'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              All Sectors ({DEBRE_BIRHAN_SECTOR_HUBS.length})
            </button>
            {DEBRE_BIRHAN_SECTOR_HUBS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSectorId(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedSectorId === s.id
                    ? 'bg-indigo-800 text-white shadow-sm'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.title.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Section 1: Official Civic & University Directories */}
      {(activeTab === 'all' || activeTab === 'directories') && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>🏛️</span>
                <span>Official Municipal, University & Geographic Portals</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Verified administrative websites, Debre Berhan University (dbu.edu.et), municipal services, and regional business maps.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900">
              {filteredCivicDirectories.length} Portals
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCivicDirectories.map((dir) => (
              <div
                key={dir.id}
                className="bg-white rounded-2xl p-5 border border-gray-200 hover:border-indigo-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-2xl">{dir.icon}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200">
                      {dir.badge}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-gray-900 mb-1.5 leading-snug">
                    {dir.name}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed mb-3">
                    {dir.description}
                  </p>
                  <div className="text-[11px] text-gray-500 mb-3">
                    <span className="font-semibold text-gray-700">Coverage: </span>
                    <span>{dir.coverage}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {dir.highlights.map((h, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 font-medium"
                      >
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>

                <a
                  href={dir.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-900 hover:text-white font-bold text-xs transition-all text-center flex items-center justify-center gap-1.5 group border border-indigo-200 hover:border-indigo-600"
                >
                  <span>Launch Portal</span>
                  <span className="group-hover:translate-x-0.5 transition-transform">↗</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: 13 Sector Explorers with Live Google Maps Searches */}
      {(activeTab === 'all' || activeTab === 'sectors') && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>📂</span>
                <span>13 Sector Explorers & Live Maps Searches</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Targeted quick-links mapping institutions, enterprises, and verified facilities across Debre Birhan and North Shewa.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900">
              {filteredSectors.length} Sectors
            </span>
          </div>

          <div className="space-y-6">
            {filteredSectors.map((sector) => (
              <div
                key={sector.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition-all overflow-hidden"
              >
                {/* Sector Header */}
                <div className={`p-4 sm:p-5 bg-gradient-to-r ${sector.color} text-white flex flex-wrap items-center justify-between gap-3`}>
                  <div className="flex items-center gap-3">
                    <span className="text-3xl bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                      {sector.icon}
                    </span>
                    <div>
                      <h4 className="text-lg sm:text-xl font-extrabold text-white">
                        {sector.title}
                      </h4>
                      <p className="text-xs text-white/90 line-clamp-2 max-w-2xl mt-0.5">
                        {sector.description}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-sm">
                    {sector.googleMapsSearches.length} Live Queries
                  </span>
                </div>

                <div className="p-5">
                  {/* Official Portals for this sector if any */}
                  {sector.officialPortals && sector.officialPortals.length > 0 && (
                    <div className="mb-4 p-3.5 bg-indigo-50/60 rounded-xl border border-indigo-100">
                      <div className="text-xs font-bold text-indigo-950 mb-2 flex items-center gap-1.5">
                        <span>🏛️</span>
                        <span>Official Portals & Featured Systems in this Sector:</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {sector.officialPortals.map((p, idx) => (
                          <a
                            key={idx}
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2.5 bg-white hover:bg-indigo-100/50 rounded-lg border border-indigo-200/80 transition-all text-xs flex flex-col justify-between group"
                          >
                            <span className="font-bold text-indigo-900 group-hover:text-indigo-700 flex items-center justify-between">
                              <span>{p.name}</span>
                              <span className="text-indigo-600">↗</span>
                            </span>
                            <span className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                              {p.note}
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Google Maps Search Quick Links Grid */}
                  <div>
                    <div className="text-xs font-bold text-gray-700 mb-2.5 flex items-center gap-1.5">
                      <span>📍</span>
                      <span>Live Google Maps Searches ({sector.googleMapsSearches.length}):</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
                      {sector.googleMapsSearches.map((m, idx) => (
                        <a
                          key={idx}
                          href={m.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 bg-gray-50 hover:bg-indigo-50/60 border border-gray-200 hover:border-indigo-300 rounded-xl transition-all duration-150 flex items-center justify-between gap-2 group text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-base shrink-0">{m.icon}</span>
                            <div className="truncate">
                              <span className="font-semibold text-gray-800 group-hover:text-indigo-900 truncate block">
                                {m.label}
                              </span>
                              {m.countEstimate && (
                                <span className="text-[10px] text-gray-400 block">
                                  {m.countEstimate}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-gray-400 group-hover:text-indigo-600 text-sm shrink-0">
                            ↗
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 3: Verified Real-World Places & Institutions */}
      {(activeTab === 'all' || activeTab === 'institutions') && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>⭐</span>
                <span>Verified Real-World Places & Landmarks</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Direct booking rates, verified contacts, GPS coordinates, and historical context for landmark institutions in Debre Birhan.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-900">
              {filteredInstitutions.length} Verified
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInstitutions.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
