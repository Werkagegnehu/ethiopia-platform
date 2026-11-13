'use client';

// app/search/page.tsx — Ethiopian Travel & Discovery Search with Google Travel data
// Fully internationalized for English, Amharic (አማርኛ), Afaan Oromoo, and Tigrinya.

import { Suspense, useMemo, useState } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_BUSINESSES, SAMPLE_CITIES, MAIN_CATEGORIES, ADDIS_ABABA_HOTEL_AGGREGATORS } from '@/lib/sampleData';
import BusinessCard from '@/components/business/BusinessCard';

function SearchContent() {
  const searchParams = useSearchParams();
  const { t, tCity, tCategory } = useLanguage();

  const initialQ = searchParams.get('q') || '';
  const initialCity = searchParams.get('city') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialTier = searchParams.get('tier') || '';

  const [q, setQ] = useState(initialQ);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  const queryLower = q.toLowerCase().trim();
  const cityLower = selectedCity.toLowerCase().trim();
  const catLower = selectedCategory.toLowerCase().trim();

  // Filter places
  const results = useMemo(() => {
    return SAMPLE_BUSINESSES.filter((b) => {
      if (queryLower) {
        const matchName = b.name.toLowerCase().includes(queryLower);
        const matchCity = b.location.city.toLowerCase().includes(queryLower);
        const matchCategory = b.category.name.toLowerCase().includes(queryLower);
        const matchDesc = (b.shortDescription || '').toLowerCase().includes(queryLower);
        const matchHighlights = (b.highlights || []).some((h) => h.toLowerCase().includes(queryLower));

        if (!matchName && !matchCity && !matchCategory && !matchDesc && !matchHighlights) {
          return false;
        }
      }

      if (cityLower && b.location.city.toLowerCase() !== cityLower) {
        return false;
      }

      if (catLower && b.category.slug.toLowerCase() !== catLower && b.travelType !== catLower) {
        return false;
      }

      if (initialTier && b.priceIndicator !== initialTier.toLowerCase()) {
        return false;
      }

      return true;
    });
  }, [queryLower, cityLower, catLower, initialTier]);

  const hasActiveFilters = Boolean(q || selectedCity || selectedCategory || initialTier);

  const handleReset = () => {
    setQ('');
    setSelectedCity('');
    setSelectedCategory('');
  };

  return (
    <>
      {/* Search Header Bar */}
      <section className="bg-white dark:bg-[#161b22] border-b border-gray-200 dark:border-gray-800 py-8 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-2">
            {t('search.heading', 'Explore Ethiopia')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-2xl font-medium">
            {t('search.subheading', 'Verified places, stays, and sights with pricing and Google Travel reviews across Ethiopia.')}
          </p>

          {/* Search Form */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-gray-500 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t('search.placeholder', 'Search hotels, sights, cities, or food in Ethiopia...')}
                className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 shadow-2xs"
              />
            </div>

            {/* City Selector */}
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="py-3 px-4 bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs cursor-pointer"
            >
              <option value="">{t('search.allCities', 'All Cities in Ethiopia')}</option>
              {SAMPLE_CITIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {tCity(c.name)} ({c.region})
                </option>
              ))}
            </select>

            {/* Category Selector */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-3 px-4 bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 rounded-xl text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs cursor-pointer"
            >
              <option value="">{t('search.allCats', 'All Categories')}</option>
              {MAIN_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.icon} {tCategory(cat.slug) || cat.name}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-slate-800 dark:text-slate-200 rounded-xl text-sm font-bold transition-colors cursor-pointer shadow-2xs"
              >
                {t('search.filterReset', 'Clear')}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Result Count and Active Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {results.length} {t('search.results', 'places found')}
              {q && <span className="text-emerald-700 dark:text-emerald-400"> &ldquo;{q}&rdquo;</span>}
              {selectedCity && <span className="text-slate-600 dark:text-slate-400"> — {tCity(selectedCity)}</span>}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {t('featured.googleBadge', 'Contextualized for Ethiopia · Powered by Google Travel Data')}
            </p>
          </div>

          {hasActiveFilters && (
            <button
              onClick={handleReset}
              className="text-xs text-emerald-700 dark:text-emerald-400 font-extrabold hover:underline cursor-pointer"
            >
              ✕ {t('search.filterReset', 'Clear all filters')}
            </button>
          )}
        </div>

        {/* Quick Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none text-xs">
          <span className="font-extrabold text-slate-600 dark:text-slate-400 whitespace-nowrap">{t('search.filters', 'Filters')}:</span>
          <button
            onClick={() => setSelectedCategory(selectedCategory === 'hotels' ? '' : 'hotels')}
            className={`px-3 py-1.5 rounded-lg border-2 font-bold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'hotels' ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 shadow-2xs'
            }`}
          >
            🏨 {tCategory('hotels')}
          </button>
          <button
            onClick={() => setSelectedCategory(selectedCategory === 'tourism' ? '' : 'tourism')}
            className={`px-3 py-1.5 rounded-lg border-2 font-bold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'tourism' ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 shadow-2xs'
            }`}
          >
            🏛️ {tCategory('tourism')}
          </button>
          <button
            onClick={() => setSelectedCategory(selectedCategory === 'restaurants' ? '' : 'restaurants')}
            className={`px-3 py-1.5 rounded-lg border-2 font-bold whitespace-nowrap transition-colors cursor-pointer ${
              selectedCategory === 'restaurants' ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 shadow-2xs'
            }`}
          >
            🍽️ {tCategory('restaurants')}
          </button>
          {['Addis Ababa', 'Lalibela', 'Hawassa', 'Gondar'].map((cityName) => (
            <button
              key={cityName}
              onClick={() => setSelectedCity(selectedCity === cityName ? '' : cityName)}
              className={`px-3 py-1.5 rounded-lg border-2 font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedCity === cityName ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs' : 'bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 shadow-2xs'
              }`}
            >
              📍 {tCity(cityName)}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {results.map((biz) => (
              <BusinessCard key={biz.id} business={biz} showCompare />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-12 text-center max-w-xl mx-auto my-12 shadow-sm">
            <span className="text-5xl block mb-3">🔍</span>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
              {t('search.noResults', 'No results found')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 font-medium">
              {t('featured.noResultsSub', 'Try choosing another city or category tab.')}
            </p>
            <button
              onClick={handleReset}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              {t('featured.reset', 'Reset Filters')}
            </button>
          </div>
        )}

        {/* Meta-search banner when hotel related or searching Addis Ababa */}
        {(selectedCategory === 'hotels' || cityLower.includes('addis') || queryLower.includes('hotel') || (!hasActiveFilters)) && (
          <div className="mt-12 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-800/40">
            <div className="max-w-3xl mb-6">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                Official Global Travel Portals
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                Websites Listing Hundreds of Addis Ababa Hotels
              </h3>
              <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                Looking for budget boutique hostels, extended-stay executive suites, or additional luxury options? Compare live rates, guest photos, and verified availability across global booking networks:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ADDIS_ABABA_HOTEL_AGGREGATORS.map((agg) => (
                <div
                  key={agg.id}
                  className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-3xl">{agg.logo}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                        {agg.badge}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                    <span className="text-xs font-semibold text-emerald-400 block mb-2">{agg.hotelCount}</span>
                    <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                    <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                      {agg.features.map((f, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <span className="text-emerald-400 text-xs">✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <a
                    href={agg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>Explore on {agg.name}</span>
                    <span>→</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </>
  );
}

export default function SearchPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 dark:bg-[#0d1117] pb-20 transition-colors">
        <Suspense fallback={<div className="p-12 text-center text-slate-500 dark:text-slate-400 font-medium">Loading...</div>}>
          <SearchContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
