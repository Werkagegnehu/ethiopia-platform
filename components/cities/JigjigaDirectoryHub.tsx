'use client';

// components/cities/JigjigaDirectoryHub.tsx
// Comprehensive directory hub for Jigjiga (Jijiga) featuring Jigjiga City Administration Portals,
// Somali Regional State Bureau of Culture & Tourism, Jigjiga University,
// Karamara Mountains, Taywan Market, 13 Sector Explorers, and 170+ Live Google Maps Search Queries.

import { useState, useMemo } from 'react';
import {
  JIGJIGA_CIVIC_DIRECTORIES,
  JIGJIGA_SECTOR_HUBS,
  JIGJIGA_VERIFIED_INSTITUTIONS,
} from '@/lib/jigjigaDirectoryData';
import type { CivicDirectory, SectorHub } from '@/lib/addisAbabaDirectoryData';
import BusinessCard from '@/components/business/BusinessCard';
import ExternalActionLink from '@/components/common/ExternalActionLink';

export default function JigjigaDirectoryHub() {
  const [selectedSectorId, setSelectedSectorId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'sectors' | 'directories' | 'institutions'>('all');

  // Filter sector hubs based on sector selection & search query
  const filteredSectors: SectorHub[] = useMemo(() => {
    let list = JIGJIGA_SECTOR_HUBS;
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
    if (!searchQuery.trim()) return JIGJIGA_CIVIC_DIRECTORIES;
    const q = searchQuery.toLowerCase().trim();
    return JIGJIGA_CIVIC_DIRECTORIES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.badge.toLowerCase().includes(q) ||
        d.highlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Filter verified institutions
  const filteredInstitutions = useMemo(() => {
    if (!searchQuery.trim()) return JIGJIGA_VERIFIED_INSTITUTIONS;
    const q = searchQuery.toLowerCase().trim();
    return JIGJIGA_VERIFIED_INSTITUTIONS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q)) ||
        b.category.name.toLowerCase().includes(q) ||
        (b.highlights && b.highlights.some((h) => h.toLowerCase().includes(q)))
    );
  }, [searchQuery]);

  // Total Google Maps query count
  const totalQueriesCount = useMemo(() => {
    return JIGJIGA_SECTOR_HUBS.reduce((acc, s) => acc + s.googleMapsSearches.length, 0);
  }, []);

  return (
    <section className="mt-14 mb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-amber-950 via-stone-900 to-sky-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-amber-900/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
              <span>🏛️</span>
              <span>Jigjiga (Jijiga) Civic & Somali Regional Directory Hub</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold">
              <span>⛰️</span>
              <span>Karamara Mountains & Garad Wiil-Waal Gateway</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
              <span>🛍️</span>
              <span>Taywan Market & Camel Trading Center</span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Jigjiga Municipal, Regional Government & Live Sector Directory
          </h2>

          <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-3xl mb-6">
            Access verified real-world portals from the Jigjiga City Administration (<a href="https://www.jigjiga.gov.et/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold hover:text-amber-300">jigjiga.gov.et</a>), Somali Regional State Bureau of Culture & Tourism (<a href="https://srsboct.gov.et/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold hover:text-amber-300">srsboct.gov.et</a>), Office of the President (<a href="https://srsop.gov.et/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold hover:text-amber-300">srsop.gov.et</a>), Jigjiga University (<a href="https://jju.edu.et/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold hover:text-amber-300">jju.edu.et</a>), and <strong>13 distinct sector directories</strong> with over <strong>{totalQueriesCount}+ direct live Google Maps search queries</strong> covering hotels, traditional Somali dining, Taywan Market, referral healthcare, banking, and airport transport.
          </p>

          {/* Search bar */}
          <div className="relative max-w-xl">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Shabeeley Resort, Karamara, Taywan Market, Jigjiga University, hospitals, banks..."
              className="w-full px-4 py-3 pl-11 bg-white/10 hover:bg-white/15 focus:bg-white/20 text-white placeholder-gray-400 rounded-2xl border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400 transition-all text-sm backdrop-blur-md shadow-inner"
            />
            <span className="absolute left-3.5 top-3.5 text-gray-400 text-base">🔍</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 text-gray-400 hover:text-white text-xs bg-white/10 px-2 py-0.5 rounded-full"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/10">
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
            <div className="text-2xl font-black text-amber-400">{JIGJIGA_CIVIC_DIRECTORIES.length}</div>
            <div className="text-xs text-gray-300 font-medium">Civic & Regional Portals</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
            <div className="text-2xl font-black text-sky-400">{JIGJIGA_SECTOR_HUBS.length}</div>
            <div className="text-xs text-gray-300 font-medium">Distinct Sector Hubs</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
            <div className="text-2xl font-black text-emerald-400">{totalQueriesCount}+</div>
            <div className="text-xs text-gray-300 font-medium">Live Map Search Links</div>
          </div>
          <div className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-white/5">
            <div className="text-2xl font-black text-yellow-400">{JIGJIGA_VERIFIED_INSTITUTIONS.length}</div>
            <div className="text-xs text-gray-300 font-medium">Verified Institutions</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 mt-8 mb-6 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'all'
              ? 'bg-amber-700 text-white shadow-md'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          🌟 All Resources ({filteredSectors.length + filteredCivicDirectories.length + filteredInstitutions.length})
        </button>
        <button
          onClick={() => setActiveTab('sectors')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'sectors'
              ? 'bg-amber-700 text-white shadow-md'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          📂 13 Sector Explorers ({filteredSectors.length})
        </button>
        <button
          onClick={() => setActiveTab('directories')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'directories'
              ? 'bg-amber-700 text-white shadow-md'
              : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          🏛️ Regional & University Portals ({filteredCivicDirectories.length})
        </button>
        <button
          onClick={() => setActiveTab('institutions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'institutions'
              ? 'bg-amber-700 text-white shadow-md'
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
                  ? 'bg-stone-900 text-white shadow-sm'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              All Sectors ({JIGJIGA_SECTOR_HUBS.length})
            </button>
            {JIGJIGA_SECTOR_HUBS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSectorId(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedSectorId === s.id
                    ? 'bg-amber-700 text-white shadow-sm'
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

      {/* Section 1: Official Civic & Regional Directories */}
      {(activeTab === 'all' || activeTab === 'directories') && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>🏛️</span>
                <span>Official Municipal, Regional Government & University Portals</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Verified administrative websites, Somali Regional State bureaus, Jigjiga University, and regional tourism gateways.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
              {filteredCivicDirectories.length} Portals
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCivicDirectories.map((dir) => (
              <div
                key={dir.id}
                className="bg-white rounded-2xl p-5 border border-gray-200 hover:border-amber-400 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-2xl">{dir.icon}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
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
                    {dir.highlights.map((h, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md font-medium"
                      >
                        ✓ {h}
                      </span>
                    ))}
                  </div>
                </div>

                <ExternalActionLink
                  href={dir.url}
                  reason="official_page"
                  venueName={dir.name}
                  className="w-full text-center py-2 px-3 bg-amber-50 hover:bg-amber-600 text-amber-900 hover:text-white rounded-xl text-xs font-bold transition-all duration-150 flex items-center justify-center gap-1.5 border border-amber-200 hover:border-amber-600 cursor-pointer"
                >
                  <span>Visit {dir.name.split('(')[0].trim()}</span>
                  <span>↗</span>
                </ExternalActionLink>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: Sector Hubs with Live Google Maps Search Queries */}
      {(activeTab === 'all' || activeTab === 'sectors') && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>🗺️</span>
                <span>Thirteen Sector Explorers & Live Google Maps Links</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Direct one-click live Google Maps queries organized by sector — explore hotels, Somali restaurants, Taywan Market, Karamara Mountains, Jigjiga University, and Garad Wiil-Waal Airport.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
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
                    <div className="mb-4 p-3.5 bg-amber-50/60 rounded-xl border border-amber-100">
                      <div className="text-xs font-bold text-amber-950 mb-2 flex items-center gap-1.5">
                        <span>🏛️</span>
                        <span>Official Portals & Featured Systems in this Sector:</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {sector.officialPortals.map((p, idx) => (
                          <ExternalActionLink
                            key={idx}
                            href={p.url}
                            reason="official_page"
                            venueName={p.name}
                            className="p-2.5 bg-white hover:bg-amber-100/50 rounded-lg border border-amber-200/80 transition-all text-xs flex flex-col justify-between group cursor-pointer"
                          >
                            <span className="font-bold text-amber-900 group-hover:text-amber-700 flex items-center justify-between">
                              <span>{p.name}</span>
                              <span className="text-amber-600">↗</span>
                            </span>
                            <span className="text-[11px] text-gray-500 mt-1 line-clamp-2">
                              {p.note}
                            </span>
                          </ExternalActionLink>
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
                          className="p-2.5 bg-gray-50 hover:bg-amber-50/60 border border-gray-200 hover:border-amber-300 rounded-xl transition-all duration-150 flex items-center justify-between gap-2 group text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-base shrink-0">{m.icon}</span>
                            <div className="truncate">
                              <span className="font-semibold text-gray-800 group-hover:text-amber-900 truncate block">
                                {m.label}
                              </span>
                              {m.countEstimate && (
                                <span className="text-[10px] text-gray-400 block">
                                  {m.countEstimate}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-gray-400 group-hover:text-amber-600 text-sm shrink-0">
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

      {/* Section 3: Verified Places in Jigjiga */}
      {(activeTab === 'all' || activeTab === 'institutions') && (
        <div className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                <span>⭐</span>
                <span>Verified Real-World Institutions & Landmarks</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Top-rated luxury resorts, Jigjiga University, Sheikh Hassan Yebere Referral Hospital, Karamara Mountains, and the Camel Market in Jigjiga.
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
              {filteredInstitutions.length} Places
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredInstitutions.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        </div>
      )}

      {/* Fast Footer Links */}
      <div className="bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 rounded-2xl p-6 text-white text-xs border border-amber-900/40 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-bold text-amber-300 block mb-1">
            Need municipal information or Somali Regional State tourism guidance?
          </span>
          <p className="text-gray-400 max-w-xl">
            Visit the official Jigjiga City Administration at <a href="https://www.jigjiga.gov.et/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold">jigjiga.gov.et</a> or explore the regional tourism bureau at <a href="https://srsboct.gov.et/" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline font-semibold">srsboct.gov.et</a>.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="https://www.jigjiga.gov.et/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl whitespace-nowrap transition-colors"
          >
            Jigjiga City Portal ↗
          </a>
          <a
            href="https://srsboct.gov.et/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-sky-700 hover:bg-sky-600 text-white font-bold rounded-xl whitespace-nowrap transition-colors"
          >
            Regional Tourism Bureau ↗
          </a>
        </div>
      </div>
    </section>
  );
}
