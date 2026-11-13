'use client';

// components/cities/DireDawaDirectoryHub.tsx
// Comprehensive directory hub for Dire Dawa featuring Civic Directories,
// 13 Sector Explorers, Verified Official Portals, and 80+ Live Google Maps Search Queries.

import { useState, useMemo } from 'react';
import {
  DIRE_DAWA_CIVIC_DIRECTORIES,
  DIRE_DAWA_SECTOR_HUBS,
  DIRE_DAWA_VERIFIED_INSTITUTIONS,
} from '@/lib/direDawaDirectoryData';
import type { CivicDirectory, SectorHub } from '@/lib/addisAbabaDirectoryData';
import BusinessCard from '@/components/business/BusinessCard';
import ExternalActionLink from '@/components/common/ExternalActionLink';

export default function DireDawaDirectoryHub() {
  const [selectedSectorId, setSelectedSectorId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'all' | 'sectors' | 'directories' | 'institutions'>('all');

  // Filter sector hubs based on sector selection & search query
  const filteredSectors: SectorHub[] = useMemo(() => {
    let list = DIRE_DAWA_SECTOR_HUBS;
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
    if (!searchQuery.trim()) return DIRE_DAWA_CIVIC_DIRECTORIES;
    const q = searchQuery.toLowerCase().trim();
    return DIRE_DAWA_CIVIC_DIRECTORIES.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.badge.toLowerCase().includes(q) ||
        d.highlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  // Filter verified institutions
  const filteredInstitutions = useMemo(() => {
    if (!searchQuery.trim()) return DIRE_DAWA_VERIFIED_INSTITUTIONS;
    const q = searchQuery.toLowerCase().trim();
    return DIRE_DAWA_VERIFIED_INSTITUTIONS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.description && b.description.toLowerCase().includes(q)) ||
        b.category.name.toLowerCase().includes(q) ||
        (b.highlights && b.highlights.some((h) => h.toLowerCase().includes(q)))
    );
  }, [searchQuery]);

  // Total Google Maps query count
  const totalQueriesCount = useMemo(() => {
    return DIRE_DAWA_SECTOR_HUBS.reduce((acc, s) => acc + s.googleMapsSearches.length, 0);
  }, []);

  return (
    <section className="mt-14 mb-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-amber-950 via-slate-900 to-stone-950 rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-amber-900/40 relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-orange-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
              <span>🚂</span>
              <span>Dire Dawa Comprehensive Directory Hub</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-semibold">
              <span>📍</span>
              <span>11 Civic Portals · 13 Sectors · {totalQueriesCount}+ Live Searches</span>
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white mb-3">
            Explore All Services, Historic Sites & Live Directories in Dire Dawa
          </h2>
          <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-6">
            Direct access to official city administration portals, Dire Dawa University (DDU), Kefira and Taiwan markets, 
            historic Ethio-Djibouti Railway yard, Samrat and Dil hotels, Dil Chora Hospital, and over 80 verified Google Maps live directory queries across the premier chartered city of eastern Ethiopia.
          </p>

          {/* Search bar inside header */}
          <div className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Dire Dawa directory (e.g. DDU, Samrat, Kefira, Railway, Dil Chora, Taiwan market, airport, bank)..."
              className="w-full pl-11 pr-10 py-3.5 bg-gray-900/90 border border-gray-700 rounded-2xl text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white"
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="relative z-10 flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-800">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'all'
                ? 'bg-amber-500 text-gray-950 shadow-md shadow-amber-500/20'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            <span>✨</span>
            <span>All-in-One Hub</span>
          </button>
          <button
            onClick={() => setActiveTab('directories')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'directories'
                ? 'bg-amber-500 text-gray-950 shadow-md shadow-amber-500/20'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            <span>🌐</span>
            <span>Civic Directories (11 Portals)</span>
          </button>
          <button
            onClick={() => setActiveTab('sectors')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'sectors'
                ? 'bg-amber-500 text-gray-950 shadow-md shadow-amber-500/20'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            <span>🧭</span>
            <span>13 Sector Directories ({totalQueriesCount}+ Searches)</span>
          </button>
          <button
            onClick={() => setActiveTab('institutions')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'institutions'
                ? 'bg-amber-500 text-gray-950 shadow-md shadow-amber-500/20'
                : 'bg-white/5 text-gray-300 hover:bg-white/10'
            }`}
          >
            <span>⭐</span>
            <span>Verified Institutions ({filteredInstitutions.length})</span>
          </button>
        </div>
      </div>

      {/* ── SECTION: GENERAL CIVIC DIRECTORIES ── */}
      {(activeTab === 'all' || activeTab === 'directories') && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span>🌐</span>
                <span>General Civic, Tourism & Commercial Directories of Dire Dawa</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Official chartered municipal administration, university portals, regional business encyclopedias, and tourism platforms.
              </p>
            </div>
            {activeTab === 'all' && (
              <button
                onClick={() => setActiveTab('directories')}
                className="text-xs text-amber-700 font-semibold hover:underline hidden sm:block"
              >
                View Directories Only →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCivicDirectories.map((dir) => (
              <div
                key={dir.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 flex flex-col justify-between hover:shadow-md hover:border-amber-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-3xl p-2 bg-gray-50 rounded-xl border border-gray-100">{dir.icon}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      {dir.badge}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-gray-900 mb-1">{dir.name}</h4>
                  <span className="text-xs font-medium text-amber-700 block mb-2.5">
                    📍 {dir.coverage}
                  </span>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    {dir.description}
                  </p>

                  <div className="space-y-1.5 mb-5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                      Key Highlights:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dir.highlights.map((h, hIdx) => (
                        <span
                          key={hIdx}
                          className="text-[11px] bg-gray-50 text-gray-700 px-2 py-0.5 rounded-md border border-gray-200"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <ExternalActionLink
                  href={dir.url}
                  reason="official_page"
                  venueName={dir.name}
                  className="w-full text-center py-2.5 px-4 bg-gray-900 hover:bg-amber-600 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>Visit {dir.name}</span>
                  <span>↗</span>
                </ExternalActionLink>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SECTION: 13 SECTOR DIRECTORIES ── */}
      {(activeTab === 'all' || activeTab === 'sectors') && (
        <div className="mt-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span>🧭</span>
                <span>13 Sector Directories & Live Google Maps Searches</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Instant one-click queries to explore hundreds of verified hotels, DDU campuses, traditional dining, shopping markets, healthcare facilities, and transport services in Dire Dawa.
              </p>
            </div>
            {activeTab === 'all' && (
              <button
                onClick={() => setActiveTab('sectors')}
                className="text-xs text-amber-700 font-semibold hover:underline hidden sm:block"
              >
                Focus Sectors View →
              </button>
            )}
          </div>

          {/* Sector Pill Filter */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setSelectedSectorId('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedSectorId === 'all'
                  ? 'bg-gray-900 text-white shadow-sm'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              All Sectors ({DIRE_DAWA_SECTOR_HUBS.length})
            </button>
            {DIRE_DAWA_SECTOR_HUBS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSectorId(s.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedSectorId === s.id
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <span>{s.icon}</span>
                <span>{s.title}</span>
              </button>
            ))}
          </div>

          {filteredSectors.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
              <span className="text-3xl block mb-2">🔍</span>
              <p className="font-semibold text-gray-800">No Dire Dawa sector listings match &ldquo;{searchQuery}&rdquo;</p>
              <button
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs text-amber-600 hover:underline font-medium"
              >
                Clear filter
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {filteredSectors.map((sector) => (
                <div
                  key={sector.id}
                  className="bg-white rounded-2xl border border-gray-200 shadow-xs p-6 sm:p-7 hover:border-gray-300 transition-all"
                >
                  {/* Sector Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-gray-100 mb-5">
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center text-2xl shrink-0">
                        {sector.icon}
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
                          <span>{sector.title}</span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            {sector.googleMapsSearches.length} live queries
                          </span>
                        </h3>
                        <p className="text-xs sm:text-sm text-gray-500 mt-0.5 leading-relaxed">
                          {sector.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Official Portals in this Sector (if any) */}
                  {sector.officialPortals && sector.officialPortals.length > 0 && (
                    <div className="mb-6">
                      <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2.5">
                        🏛️ Verified Official Websites & Institutional Portals
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {sector.officialPortals.map((portal, pIdx) => (
                          <ExternalActionLink
                            key={pIdx}
                            href={portal.url}
                            reason="official_page"
                            venueName={portal.name}
                            className="group p-3.5 rounded-xl bg-slate-50 hover:bg-amber-50/60 border border-slate-200 hover:border-amber-300 transition-all flex flex-col justify-between cursor-pointer"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span className="font-bold text-xs sm:text-sm text-gray-900 group-hover:text-amber-800 transition-colors line-clamp-1">
                                  {portal.name}
                                </span>
                                <span className="text-[10px] text-amber-700 bg-amber-100/70 font-semibold px-1.5 py-0.5 rounded shrink-0">
                                  Official
                                </span>
                              </div>
                              <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed">
                                {portal.note}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-700 mt-2.5 pt-2 border-t border-slate-200/60 group-hover:border-amber-200">
                              <span>Open Official Site</span>
                              <span className="group-hover:translate-x-0.5 transition-transform">↗</span>
                            </div>
                          </ExternalActionLink>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Google Maps Quick Search Grid */}
                  <div>
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2.5">
                      📍 Live Google Maps Directory Searches (1-Click Query)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                      {sector.googleMapsSearches.map((item, mIdx) => (
                        <a
                          key={mIdx}
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group p-3 rounded-xl bg-white hover:bg-slate-50 border border-gray-200 hover:border-gray-300 transition-all flex items-center justify-between gap-2 hover:shadow-xs"
                          title={`Search Google Maps for "${item.query}"`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xl shrink-0">{item.icon}</span>
                            <div className="min-w-0">
                              <span className="text-xs font-semibold text-gray-800 group-hover:text-amber-700 transition-colors block truncate">
                                {item.label}
                              </span>
                              {item.countEstimate && (
                                <span className="text-[10px] text-gray-400 block">
                                  {item.countEstimate} locations listed
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-gray-400 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-all text-xs shrink-0">
                            ↗
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: GENERAL CIVIC DIRECTORIES ONLY ── */}
      {activeTab === 'directories' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCivicDirectories.map((dir) => (
              <div
                key={dir.id}
                className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col justify-between hover:shadow-md hover:border-amber-300 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-3xl p-2 bg-gray-50 rounded-xl border border-gray-100">{dir.icon}</span>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                      {dir.badge}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-gray-900 mb-1">{dir.name}</h4>
                  <span className="text-xs font-medium text-amber-700 block mb-2.5">
                    📍 {dir.coverage}
                  </span>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    {dir.description}
                  </p>

                  <div className="space-y-1.5 mb-5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                      Key Highlights:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {dir.highlights.map((h, hIdx) => (
                        <span
                          key={hIdx}
                          className="text-[11px] bg-gray-50 text-gray-700 px-2 py-0.5 rounded-md border border-gray-200"
                        >
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <ExternalActionLink
                  href={dir.url}
                  reason="official_page"
                  venueName={dir.name}
                  className="w-full text-center py-2.5 px-4 bg-gray-900 hover:bg-amber-600 text-white font-semibold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>Visit {dir.name}</span>
                  <span>↗</span>
                </ExternalActionLink>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: VERIFIED INSTITUTIONS ONLY ── */}
      {(activeTab === 'all' || activeTab === 'institutions') && (
        <div className="mt-12 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span>⭐</span>
                <span>Verified Major Landmarks, Historic Sites & Institutions of Dire Dawa</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Hand-verified profiles of premier hotels, Dire Dawa University, 1902 Ethio-Djibouti Railway Station, Kefira Market, Dil Chora Hospital, and Porc Epic Cave.
              </p>
            </div>
            {activeTab === 'all' && (
              <button
                onClick={() => setActiveTab('institutions')}
                className="text-xs text-amber-700 font-semibold hover:underline hidden sm:block"
              >
                View Institutions Only →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInstitutions.map((institution) => (
              <BusinessCard key={institution.id} business={institution} showCompare />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
