'use client';

// app/tourism/page.tsx
// Tourism Attractions & World Wonders in Ethiopia
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ExternalActionLink from '@/components/common/ExternalActionLink';
import { useLanguage } from '@/context/LanguageContext';
import {
  TOURISM_ATTRACTIONS,
  type TourismAttraction,
} from '@/lib/tourismData';

const CATEGORIES = [
  'All Categories',
  'UNESCO World Heritage',
  'Natural Wonder',
  'Cultural Citadel',
  'Wildlife & Trekking',
  'Urban & Recreation',
] as const;

const REGIONS = [
  'All Regions',
  'Amhara',
  'Afar',
  'Oromia',
  'Addis Ababa',
  'Harari',
  'South Ethiopia',
] as const;

export default function TourismPage() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const [activeTabByAttraction, setActiveTabByAttraction] = useState<Record<string, 'amenities' | 'tours' | 'details'>>({});

  const filteredAttractions = useMemo(() => {
    return TOURISM_ATTRACTIONS.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.amharicTitle.includes(searchQuery) ||
        item.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All Categories' || item.category === selectedCategory;

      const matchesRegion =
        selectedRegion === 'All Regions' || item.region === selectedRegion;

      return matchesSearch && matchesCategory && matchesRegion;
    });
  }, [searchQuery, selectedCategory, selectedRegion]);

  const setTab = (id: string, tab: 'amenities' | 'tours' | 'details') => {
    setActiveTabByAttraction((prev) => ({ ...prev, [id]: tab }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-slate-100 transition-colors">
      <Header />

      <main className="flex-1 pb-20">
        {/* ── Official Ministry of Tourism Top Announcement Bar ── */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-emerald-100 text-xs py-2.5 px-4 shadow-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-700/60 text-emerald-200 font-semibold uppercase tracking-wider text-[10px]">
                {t('tourism.partnerBadge')}
              </span>
              <span>
                {t('tourism.partnerDesc')}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <ExternalActionLink
                href="https://mot.gov.et/"
                reason="official_page"
                venueName="Ministry of Tourism (Ethiopia)"
                className="underline hover:text-white transition-colors flex items-center gap-1 font-medium cursor-pointer"
              >
                {t('tourism.visitMot')}
              </ExternalActionLink>
              <span className="text-emerald-500">•</span>
              <ExternalActionLink
                href="https://www.evisa.gov.et"
                reason="official_page"
                venueName="Official Ethiopia e-VISA Portal"
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t('tourism.evisa')}
              </ExternalActionLink>
            </div>
          </div>
        </div>

        {/* ── Hero Banner ── */}
        <section className="relative bg-slate-900 text-white overflow-hidden py-16 lg:py-24">
          <div
            className="absolute inset-0 opacity-30 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/3/36/Rock-Hewn_Churches%2C_Lalibela-107581.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-4">
                <span>🇪🇹</span>
                <span>{t('about.motto')}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
                {t('tourism.title')}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
                {t('tourism.subtitle')}
              </p>

              {/* Search input inside hero */}
              <div className="bg-white dark:bg-gray-900 p-2 rounded-2xl shadow-xl flex flex-col sm:flex-row gap-2 border border-slate-200 dark:border-gray-700">
                <div className="relative flex-1 flex items-center">
                  <span className="pl-3 text-slate-400">🔍</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('tourism.searchPlaceholder')}
                    className="w-full pl-3 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-slate-400 hover:text-slate-600 pr-3 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-colors shadow-sm cursor-pointer"
                >
                  {t('hero.search')}
                </button>
              </div>
            </div>

            {/* Quick Stats Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-800/80">
              <div className="bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl border border-slate-700/60">
                <div className="text-2xl font-bold text-emerald-400">15 Sites</div>
                <div className="text-xs text-slate-400">UNESCO World Heritage & Biospheres</div>
              </div>
              <div className="bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl border border-slate-700/60">
                <div className="text-2xl font-bold text-emerald-400">100% Verified</div>
                <div className="text-xs text-slate-400">Google Maps GPS & Address Data</div>
              </div>
              <div className="bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl border border-slate-700/60">
                <div className="text-2xl font-bold text-emerald-400">Essential Care</div>
                <div className="text-xs text-slate-400">Hospitals & Medical Centers Listed</div>
              </div>
              <div className="bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl border border-slate-700/60">
                <div className="text-2xl font-bold text-emerald-400">Free Cancel</div>
                <div className="text-xs text-slate-400">GetYourGuide Verified Excursions</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Filters Bar ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-white dark:bg-[#161b22] rounded-2xl shadow-md border-2 border-slate-200 dark:border-gray-800 p-4 space-y-3 transition-colors">
            {/* Category tabs */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">Category Filter</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-gray-700 border border-slate-200 dark:border-gray-700'
                    }`}
                  >
                    {cat === 'All Categories' ? t('tourism.allCats') : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Region pills */}
            <div className="pt-2 border-t border-slate-100 dark:border-gray-800 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-2">Region:</span>
              {REGIONS.map((reg) => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegion(reg)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    selectedRegion === reg
                      ? 'bg-slate-900 text-white dark:bg-emerald-600 dark:text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-gray-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-700 border border-slate-300 dark:border-gray-700'
                  }`}
                >
                  {reg === 'All Regions' ? t('tourism.allRegions') : reg}
                </button>
              ))}
              {(selectedCategory !== 'All Categories' || selectedRegion !== 'All Regions' || searchQuery) && (
                <button
                  onClick={() => {
                    setSelectedCategory('All Categories');
                    setSelectedRegion('All Regions');
                    setSearchQuery('');
                  }}
                  className="text-xs text-red-600 hover:underline font-bold ml-auto cursor-pointer"
                >
                  {t('search.filterReset')}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* ── Main Attraction Listings ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Major Attractions ({filteredAttractions.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Each destination includes exact coordinates, Google Maps route links, and nearby hospitals & game zones.
              </p>
            </div>
          </div>

          {filteredAttractions.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
              <p className="text-slate-500 text-sm">No attractions match your current search criteria.</p>
              <button
                onClick={() => {
                  setSelectedCategory('All Categories');
                  setSelectedRegion('All Regions');
                  setSearchQuery('');
                }}
                className="mt-3 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAttractions.map((place) => {
                const currentTab = activeTabByAttraction[place.id] || 'amenities';
                const isExpanded = !!expandedItems[place.id];

                return (
                  <article
                    key={place.id}
                    className="bg-white dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    {/* Top: Image & Badge */}
                    <div className="relative h-48 w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={place.heroImage}
                        alt={place.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

                      {/* Top Badges */}
                      <div className="absolute top-3 right-3">
                        {place.unescoInscribedYear && (
                          <span className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/90 backdrop-blur-md text-slate-950 shadow-sm flex items-center gap-1 border border-amber-400">
                            <span>🏛️ UNESCO</span>
                          </span>
                        )}
                      </div>

                      {/* Bottom Info on Image */}
                      <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                        <div className="text-white">
                          <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-0.5">
                            {place.region} · {place.city}
                          </p>
                          <h3 className="text-lg font-extrabold leading-tight">{place.title}</h3>
                          <p className="text-xs font-semibold text-amber-400 mt-0.5">{place.amharicTitle}</p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom: Content & Accordion */}
                    <div className="p-5 flex flex-col flex-1">
                      <button 
                        onClick={() => toggleExpand(place.id)}
                        className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-gray-800 border-2 border-slate-200 dark:border-gray-700 text-slate-800 dark:text-slate-200 font-bold text-sm hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                      >
                        {isExpanded ? `▲ ${t('gallery.close')}` : `▼ ${t('gallery.viewDetails')}`}
                      </button>

                      {/* Expandable Content */}
                      <div className={`transition-all duration-300 overflow-hidden ${isExpanded ? 'max-h-[1000px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                        {/* Header Details */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-gray-800 mb-3 text-[10px]">
                          <span className="font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-300 uppercase tracking-wider border border-slate-200 dark:border-gray-700">
                            {place.category}
                          </span>
                          <a
                            href={place.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-bold transition-colors border border-blue-200 dark:border-blue-800"
                          >
                            <span>📍 Maps</span>
                            <span>↗</span>
                          </a>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                          {place.description}
                        </p>

                        {/* Quick Specs (Pricing & Best time) */}
                        <div className="grid grid-cols-2 gap-2 mt-4 p-2.5 rounded-xl bg-slate-50 dark:bg-gray-800/60 border border-slate-200 dark:border-gray-700 text-[10px]">
                          <div>
                            <span className="text-slate-400 dark:text-slate-400 block font-medium">Foreigner</span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">{place.ticketPrice.etbForeigner} ETB</span>
                          </div>
                          <div>
                            <span className="text-slate-400 dark:text-slate-400 block font-medium">Best Season</span>
                            <span className="font-bold text-slate-800 dark:text-slate-200 truncate block">
                              {place.bestTimeToVisit.split('(')[0]}
                            </span>
                          </div>
                        </div>

                        {/* ── Sub-Tabs for Amenities / Tours / Details ── */}
                        <div className="pt-4 mt-4 border-t border-slate-100">
                          <div className="flex border-b border-slate-200 gap-2 mb-3 text-[10px] font-semibold">
                            <button
                              onClick={() => setTab(place.id, 'amenities')}
                              className={`pb-2 transition-colors flex-1 ${
                                currentTab === 'amenities'
                                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                                  : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              🏥 & 🎮
                            </button>
                            <button
                              onClick={() => setTab(place.id, 'tours')}
                              className={`pb-2 transition-colors flex-1 ${
                                currentTab === 'tours'
                                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                                  : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              🎟️ Tours
                            </button>
                            <button
                              onClick={() => setTab(place.id, 'details')}
                              className={`pb-2 transition-colors flex-1 ${
                                currentTab === 'details'
                                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                                  : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              🏨 & 🍽️
                            </button>
                          </div>

                          {/* Tab Content: Amenities (Hospitals & Game Zones) */}
                          {currentTab === 'amenities' && (
                            <div className="space-y-3">
                              {/* Hospitals */}
                              <div>
                                <div className="text-[10px] font-bold text-red-700 mb-1">🏥 Emergency:</div>
                                <div className="space-y-1.5">
                                  {place.nearbyAmenities.hospitals.map((h, i) => (
                                    <div key={i} className="p-2 rounded-lg bg-red-50/60 border border-red-100 text-[10px]">
                                      <div className="flex justify-between font-bold text-slate-900">
                                        <span>{h.name}</span>
                                        <span className="text-red-600">{h.distanceKm}km</span>
                                      </div>
                                      <span className="text-slate-500 truncate block">{h.address}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              {/* Game Zones */}
                              <div>
                                <div className="text-[10px] font-bold text-indigo-700 mb-1">🎮 Fun Parks:</div>
                                <div className="space-y-1.5">
                                  {place.nearbyAmenities.gameZonesAndRecreation.map((gz, i) => (
                                    <div key={i} className="p-2 rounded-lg bg-indigo-50/60 border border-indigo-100 text-[10px]">
                                      <div className="flex justify-between font-bold text-slate-900">
                                        <span>{gz.name}</span>
                                        <span className="text-indigo-600">{gz.distanceKm}km</span>
                                      </div>
                                      <span className="text-slate-500 truncate block">{gz.type}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Tab Content: Guided Tours */}
                          {currentTab === 'tours' && (
                            <div className="space-y-2">
                              {place.getYourGuideTours.map((t, idx) => (
                                <div key={idx} className="p-2 rounded-lg bg-amber-50/50 border border-amber-200/80 text-[10px]">
                                  <div className="font-bold text-slate-900 mb-0.5">{t.title}</div>
                                  <div className="flex justify-between items-center mt-1.5">
                                    <span className="font-bold text-slate-900">${t.priceUsd}</span>
                                    <ExternalActionLink
                                      href={t.bookingUrl}
                                      reason="booking"
                                      venueName={t.title}
                                      className="px-2 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer"
                                    >
                                      Book ↗
                                    </ExternalActionLink>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Tab Content: Stays & Dining */}
                          {currentTab === 'details' && (
                            <div className="space-y-3 text-[10px]">
                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                                <h5 className="font-bold text-slate-900 mb-1">🏨 Lodges</h5>
                                <ul className="space-y-1">
                                  {place.nearbyAmenities.stays.map((st, i) => (
                                    <li key={i} className="flex justify-between pb-1 border-b border-slate-100 last:border-0">
                                      <span className="font-semibold text-slate-800">{st.name}</span>
                                      <span className="text-emerald-700">{st.pricePerNightEtb} ETB</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                                <h5 className="font-bold text-slate-900 mb-1">🍽️ Dining</h5>
                                <ul className="space-y-1">
                                  {place.nearbyAmenities.dining.map((dn, i) => (
                                    <li key={i} className="flex justify-between pb-1 border-b border-slate-100 last:border-0">
                                      <span className="font-semibold text-slate-800">{dn.name}</span>
                                      <span className="text-slate-600">~{dn.avgPriceEtb} ETB</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Exploration Hub Cross-Links ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10">
            <h3 className="text-2xl font-bold mb-2">Continue Exploring Ethiopia</h3>
            <p className="text-slate-400 text-sm mb-8 max-w-xl">
              Immerse yourself deeper in Ethiopia’s culinary traditions, domestic flight network, history, and real photo gallery.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                href="/about-ethiopia"
                className="bg-slate-800/80 hover:bg-slate-700/80 p-5 rounded-2xl border border-slate-700 transition-colors"
              >
                <div className="text-3xl mb-2">🇪🇹</div>
                <h4 className="font-bold text-base text-white">About Ethiopia</h4>
                <p className="text-xs text-slate-400 mt-1">
                  13 months of sunshine, Lucy, origins of coffee, and Battle of Adwa.
                </p>
              </Link>
              <Link
                href="/food"
                className="bg-slate-800/80 hover:bg-slate-700/80 p-5 rounded-2xl border border-slate-700 transition-colors"
              >
                <div className="text-3xl mb-2">🍲</div>
                <h4 className="font-bold text-base text-white">Ethiopian Cuisine</h4>
                <p className="text-xs text-slate-400 mt-1">
                  TasteAtlas top 51 dishes, coffee ceremony, and dining etiquette.
                </p>
              </Link>
              <Link
                href="/gallery"
                className="bg-slate-800/80 hover:bg-slate-700/80 p-5 rounded-2xl border border-slate-700 transition-colors"
              >
                <div className="text-3xl mb-2">📸</div>
                <h4 className="font-bold text-base text-white">Described Gallery</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Real photos with rich visual breakdowns, location data, and context.
                </p>
              </Link>
              <Link
                href="/airlines"
                className="bg-slate-800/80 hover:bg-slate-700/80 p-5 rounded-2xl border border-slate-700 transition-colors"
              >
                <div className="text-3xl mb-2">✈️ </div>
                <h4 className="font-bold text-base text-white">Ethiopian Airlines</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Domestic flight hubs, careers & vacancies, and stopover packages.
                </p>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
