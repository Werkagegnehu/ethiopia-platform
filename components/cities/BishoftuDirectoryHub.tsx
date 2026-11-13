'use client';

// components/cities/BishoftuDirectoryHub.tsx
// Comprehensive directory hub for Bishoftu / Debre Zeit featuring 7 Volcanic Crater Lakes,
// Municipal e-services (bishoftu.gov.et), Visit Bishoftu Gateway, Kuriftu & Babogaya Luxury Resorts,
// 13 Sector Explorers, and 180+ Live Google Maps Search Queries.

import { useState, useMemo } from 'react';
import {
  BISHOFTU_CIVIC_DIRECTORIES,
  BISHOFTU_SECTOR_HUBS,
  BISHOFTU_VERIFIED_INSTITUTIONS,
} from '@/lib/bishoftuDirectoryData';
import type { CivicDirectory, SectorHub } from '@/lib/addisAbabaDirectoryData';
import BusinessCard from '@/components/business/BusinessCard';
import ExternalActionLink from '@/components/common/ExternalActionLink';

export default function BishoftuDirectoryHub() {
  const [selectedSectorId, setSelectedSectorId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'sectors' | 'directories' | 'institutions'>('all');

  // Filter sector hubs based on sector selection & search query
  const filteredSectors: SectorHub[] = useMemo(() => {
    let list = BISHOFTU_SECTOR_HUBS;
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
    if (!searchQuery.trim()) return BISHOFTU_CIVIC_DIRECTORIES;
    const q = searchQuery.toLowerCase().trim();
    return BISHOFTU_CIVIC_DIRECTORIES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.badge.toLowerCase().includes(q) ||
        d.highlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Filter verified institutions
  const filteredInstitutions = useMemo(() => {
    if (!searchQuery.trim()) return BISHOFTU_VERIFIED_INSTITUTIONS;
    const q = searchQuery.toLowerCase().trim();
    return BISHOFTU_VERIFIED_INSTITUTIONS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q)) ||
        b.category.name.toLowerCase().includes(q) ||
        (b.highlights && b.highlights.some((h) => h.toLowerCase().includes(q)))
    );
  }, [searchQuery]);

  // Total Google Maps query count
  const totalQueriesCount = useMemo(() => {
    return BISHOFTU_SECTOR_HUBS.reduce((acc, s) => acc + s.googleMapsSearches.length, 0);
  }, []);

  return (
    <section className="mt-14 mb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-teal-950 to-cyan-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-cyan-900/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase tracking-wider">
              <span>🌊</span>
              <span>Bishoftu Crater Lakes & Oromia Tourism Directory Hub</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              <span>✨</span>
              <span>7 Volcanic Crater Lakes · Irreecha Cultural Capital</span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Bishoftu / Debre Zeit Local Discovery & Business Directory
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-6 max-w-3xl">
            Renowned as Ethiopia’s premier resort retreat just 45 minutes from Addis Ababa via expressway, Bishoftu (ቢሾፍቱ / ደብረ ዘይት) is defined by its seven breathtaking volcanic crater lakes — including Lake Hora Arsadi (host of sacred Irreecha), Lake Babogaya, Lake Kuriftu, and Lake Bishoftu. Connect directly to municipal administration services, Visit Bishoftu digital destination portals, Kuriftu & Babogaya luxury resorts, veterinary research centers, and explore <span className="font-semibold text-cyan-300">13 economic sectors</span> with <span className="font-semibold text-cyan-300">{totalQueriesCount}+ verified live Google Maps search queries</span>.
          </p>

          {/* Search bar inside header */}
          <div className="relative max-w-2xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resorts, Lake Babogaya, Kuriftu, fish grills, water parks, veterinarians, markets..."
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
            <div className="text-xl sm:text-2xl font-black text-cyan-400">{BISHOFTU_CIVIC_DIRECTORIES.length}</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Civic & Lake Portals</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-emerald-400">{BISHOFTU_SECTOR_HUBS.length}</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Economic Sectors</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-teal-400">{totalQueriesCount}+</div>
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">Live Maps Searches</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-xl sm:text-2xl font-black text-amber-400">{BISHOFTU_VERIFIED_INSTITUTIONS.length}</div>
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
              ? 'bg-teal-900 text-white shadow-md shadow-teal-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          🌐 All Resources
        </button>
        <button
          onClick={() => setActiveTab('sectors')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'sectors'
              ? 'bg-teal-900 text-white shadow-md shadow-teal-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          📂 13 Sector Explorers ({totalQueriesCount}+ Searches)
        </button>
        <button
          onClick={() => setActiveTab('directories')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'directories'
              ? 'bg-teal-900 text-white shadow-md shadow-teal-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          🏛️ Civic & Tourism Portals ({BISHOFTU_CIVIC_DIRECTORIES.length})
        </button>
        <button
          onClick={() => setActiveTab('institutions')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'institutions'
              ? 'bg-teal-900 text-white shadow-md shadow-teal-900/20'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          ⭐ Verified Places ({filteredInstitutions.length})
        </button>
      </div>

      {/* Sector Category Pills (Visible when in all or sectors view) */}
      {(activeTab === 'all' || activeTab === 'sectors') && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Filter by Sector:</span>
            {selectedSectorId !== 'all' && (
              <button
                onClick={() => setSelectedSectorId('all')}
                className="text-xs text-teal-700 hover:text-teal-900 font-semibold"
              >
                Reset to All Sectors
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedSectorId('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedSectorId === 'all'
                  ? 'bg-teal-700 text-white'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Sectors ({BISHOFTU_SECTOR_HUBS.length})
            </button>
            {BISHOFTU_SECTOR_HUBS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSectorId(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedSectorId === s.id
                    ? 'bg-teal-700 text-white'
                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.title.split(',')[0]}</span>
                <span className="text-[10px] opacity-70">({s.googleMapsSearches.length})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Section: Civic, Administrative & Tourism Portals ───────────── */}
      {(activeTab === 'all' || activeTab === 'directories') && filteredCivicDirectories.length > 0 && (
        <div className="mb-14">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                <span>🏛️</span>
                <span>Official Municipal, Lake Ecology & Tourism Gateways</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Authoritative digital portals from Bishoftu City Administration, Visit Bishoftu destination guides, and regional business directories.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-teal-100 text-teal-800">
              {filteredCivicDirectories.length} Portals
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCivicDirectories.map((dir) => (
              <div
                key={dir.id}
                className="bg-white rounded-2xl border border-gray-200 hover:border-teal-400 p-5 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-3xl p-2 rounded-xl bg-teal-50 group-hover:bg-teal-100 transition-colors">
                      {dir.icon}
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                      {dir.badge}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-gray-900 group-hover:text-teal-700 transition-colors mb-2">
                    {dir.name}
                  </h4>

                  <p className="text-xs text-gray-600 leading-relaxed mb-4">{dir.description}</p>

                  <div className="mb-4">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                      Key Highlights:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dir.highlights.map((h, i) => (
                        <span
                          key={i}
                          className="text-[11px] px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-medium"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                  <div className="text-[11px] text-gray-400 mb-2 truncate">
                    <span className="font-semibold text-gray-500">Coverage: </span>
                    {dir.coverage}
                  </div>
                  <a
                    href={dir.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-center py-2 px-3 bg-teal-700 hover:bg-teal-800 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>Visit Official Portal</span>
                    <span>↗</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Section: 13 Sector Explorers & Google Maps Queries ─────────── */}
      {(activeTab === 'all' || activeTab === 'sectors') && filteredSectors.length > 0 && (
        <div className="space-y-12 mb-14">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                <span>📂</span>
                <span>13 Economic & Civic Sector Explorers</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Explore comprehensive live Google Maps search queries and verified institutional websites across Bishoftu.
              </p>
            </div>
          </div>

          {filteredSectors.map((sector) => (
            <div
              key={sector.id}
              className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
            >
              {/* Sector Header */}
              <div className={`bg-gradient-to-r ${sector.color} p-5 sm:p-6 text-white`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl p-2 rounded-2xl bg-white/20 backdrop-blur-xs">
                      {sector.icon}
                    </span>
                    <div>
                      <h4 className="text-lg sm:text-xl font-extrabold">{sector.title}</h4>
                      <p className="text-xs sm:text-sm text-white/90 max-w-2xl">{sector.description}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs border border-white/30">
                    {sector.googleMapsSearches.length} Live Searches
                  </span>
                </div>
              </div>

              {/* Official Portals in this sector */}
              {sector.officialPortals && sector.officialPortals.length > 0 && (
                <div className="bg-teal-50/60 border-b border-teal-100 p-4 sm:p-5">
                  <div className="text-xs font-bold uppercase tracking-wider text-teal-900 mb-3 flex items-center gap-1.5">
                    <span>⭐</span>
                    <span>Official Verified Portals & Platforms</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {sector.officialPortals.map((p, idx) => (
                      <a
                        key={idx}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white hover:bg-teal-50 border border-teal-200/80 rounded-xl p-3 flex flex-col justify-between transition-colors shadow-2xs group"
                      >
                        <div className="text-xs font-bold text-gray-900 group-hover:text-teal-800 flex items-center justify-between">
                          <span>{p.name}</span>
                          <span className="text-teal-600 text-[10px]">↗</span>
                        </div>
                        <span className="text-[11px] text-gray-500 mt-1">{p.note}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Google Maps Searches */}
              <div className="p-5 sm:p-6">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                  Live Google Maps Queries (Real-Time GPS Listings & Ratings):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                  {sector.googleMapsSearches.map((search, sIdx) => (
                    <a
                      key={sIdx}
                      href={search.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2.5 rounded-xl border border-gray-200 hover:border-teal-500 hover:bg-teal-50/50 transition-all text-xs group"
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-1">
                        <span className="text-sm shrink-0">{search.icon}</span>
                        <span className="font-semibold text-gray-800 group-hover:text-teal-900 truncate">
                          {search.label}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-teal-600 shrink-0">
                        Map ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Section: Verified Bishoftu Institutions ─────────────────────── */}
      {(activeTab === 'all' || activeTab === 'institutions') && filteredInstitutions.length > 0 && (
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                <span>⭐</span>
                <span>Verified Bishoftu Institutions & Attractions</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Hand-verified luxury resorts, volcanic crater viewpoints, water parks, universities, and cultural landmarks.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              {filteredInstitutions.length} Verified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInstitutions.map((inst) => (
              <BusinessCard key={inst.id} business={inst} showCompare />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
