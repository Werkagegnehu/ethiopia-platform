'use client';

// components/home/FeaturedPlaces.tsx
// Curated Ethiopian Places, Hotels, Sights & Dining with Google Travel verification
// Fully internationalized for Amharic and all supported languages.

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_BUSINESSES } from '@/lib/sampleData';
import BusinessCard from '@/components/business/BusinessCard';

export default function FeaturedPlaces() {
  const { t, tCity } = useLanguage();
  const [selectedTab, setSelectedTab]   = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');

  const categoryTabs = [
    { id: 'all',         label: t('featured.tabAll', 'All Highlights'),       icon: '✨' },
    { id: 'hotels',      label: t('featured.tabHotels', 'Hotels & Resorts'),  icon: '🏨' },
    { id: 'tourism',     label: t('featured.tabSights', 'Sights & Heritage'), icon: '🏛️' },
    { id: 'nature',      label: t('featured.tabNature', 'Nature & Parks'),    icon: '🏔️' },
    { id: 'restaurants', label: t('featured.tabDining', 'Dining & Coffee'),   icon: '🍽️' },
  ];

  // Filter listings based on active tab and city
  const filteredPlaces = useMemo(() => {
    return SAMPLE_BUSINESSES.filter((biz) => {
      const matchesTab =
        selectedTab === 'all' ||
        biz.category.slug === selectedTab ||
        biz.travelType === selectedTab;

      const matchesCity =
        selectedCity === 'all' ||
        biz.location.city.toLowerCase() === selectedCity.toLowerCase();

      return matchesTab && matchesCity;
    });
  }, [selectedTab, selectedCity]);

  // Extract unique cities present in the dataset
  const cities = useMemo(() => {
    const set = new Set(SAMPLE_BUSINESSES.map((b) => b.location.city));
    return Array.from(set);
  }, []);

  return (
    <section className="py-14 sm:py-16 bg-slate-50 dark:bg-[#0d1117] border-b border-slate-200 dark:border-gray-800 transition-colors duration-200" aria-labelledby="featured-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-300 text-xs font-black uppercase tracking-wider mb-2 border border-emerald-300 dark:border-emerald-800 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
              {t('featured.badge', 'Verified Ethiopian Travel Data')}
            </div>
            <h2 id="featured-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white">
              {t('featured.title', 'Featured Stays, Sights & Experiences')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl font-medium">
              {t('featured.subtitle', 'Authentic Ethiopian locations, live rates in ETB, and Google Travel guest reviews from Addis Ababa to Lalibela, Gondar, and Hawassa.')}
            </p>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 px-4 py-2 rounded-xl shadow-xs hover:border-emerald-500 transition-all self-start md:self-auto cursor-pointer"
          >
            {t('featured.viewAll', 'Explore all places')}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Google Travel Data Source Banner */}
        <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-2xl p-4 sm:p-5 shadow-sm mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-emerald-700/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl flex-shrink-0">
              🌍
            </div>
            <div>
              <p className="font-extrabold text-sm sm:text-base text-emerald-100">
                {t('featured.googleBadge', 'Contextualized for Ethiopia · Powered by Google Travel Data')}
              </p>
              <p className="text-xs text-emerald-200/90 font-medium">
                {t('featured.googleSub', 'Nightly hotel pricing, UNESCO sight entry fees, exact GPS coordinates & traveler ratings')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-800/80 text-emerald-100 text-xs font-mono font-bold border border-emerald-600/50">
              Prices: ETB
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-800/80 text-emerald-100 text-xs font-mono font-bold border border-emerald-600/50">
              Locations: 100% Ethiopia
            </span>
          </div>
        </div>

        {/* Filter Controls: Tabs & City Chips */}
        <div className="flex flex-col gap-4 mb-8">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categoryTabs.map((tab) => {
              const active = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  type="button"
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400'
                      : 'bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 border-2 border-slate-300 dark:border-gray-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 shadow-2xs'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* City Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
            <span className="font-extrabold text-slate-700 dark:text-slate-300 whitespace-nowrap mr-1">
              {t('featured.city', 'City:')}
            </span>
            <button
              onClick={() => setSelectedCity('all')}
              type="button"
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                selectedCity === 'all'
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                  : 'bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              {t('featured.allCities', 'All Cities')}
            </button>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                type="button"
                className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCity === city
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800'
                }`}
              >
                {tCity(city)}
              </button>
            ))}
          </div>
        </div>

        {/* Grid of Places */}
        {filteredPlaces.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPlaces.map((biz) => (
              <BusinessCard key={biz.id} business={biz} showCompare />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <span className="text-4xl block mb-2">🔍</span>
            <h3 className="font-bold text-gray-900 text-lg mb-1">
              {t('featured.noResults', 'No places match your filters')}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              {t('featured.noResultsSub', 'Try choosing another city or category tab.')}
            </p>
            <button
              type="button"
              onClick={() => { setSelectedTab('all'); setSelectedCity('all'); }}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors"
            >
              {t('featured.reset', 'Reset Filters')}
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
