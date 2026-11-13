'use client';

// components/home/CitiesSection.tsx
// "Explore Ethiopia" section showing the city grid with destination photos
// Fully internationalized for Amharic and all supported languages.

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_CITIES } from '@/lib/sampleData';
import type { City } from '@/types';

function CityCard({ city, tCity, t }: { city: City; tCity: (name: string) => string; t: (k: string, f?: string) => string }) {
  const localizedName = tCity(city.name) || city.name;

  return (
    <Link
      href={`/cities/${city.slug}`}
      className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-end min-h-[230px]"
    >
      {/* Background Image */}
      {city.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={city.image}
          alt={localizedName}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600 to-teal-800" />
      )}

      {/* Dark gradient overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      {/* Content */}
      <div className="relative z-10 p-5 text-white">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[11px] font-semibold text-emerald-300 uppercase tracking-wider">
            {city.region}
          </span>
          {city.businessCount && (
            <span className="text-[10px] bg-white/20 backdrop-blur-xs px-2 py-0.5 rounded-full font-medium">
              {city.businessCount}+ {t('cities.places', 'places')}
            </span>
          )}
        </div>

        <h3 className="font-bold text-xl mb-1 group-hover:text-emerald-200 transition-colors">
          {localizedName}
        </h3>

        {city.description && (
          <p className="text-white/80 text-xs leading-relaxed line-clamp-2 mb-3">
            {city.description}
          </p>
        )}

        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 group-hover:text-white transition-colors">
          {t('cities.explore', 'Explore City & Stays')}
          <svg className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}

export default function CitiesSection() {
  const { t, tCity } = useLanguage();
  const activeCities = SAMPLE_CITIES.filter((c) => c.isActive);

  return (
    <section className="py-16 bg-white dark:bg-[#0d1117] transition-colors" aria-labelledby="cities-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-emerald-700 dark:text-emerald-400 text-sm font-bold uppercase tracking-wider mb-1">
              {t('cities.badge', 'Destinations Across Ethiopia')}
            </p>
            <h2 id="cities-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('cities.title', 'Explore Ethiopian Cities & Regions')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl font-medium">
              {t('cities.subtitle', 'From historical ancient wonders to Rift Valley lake resorts and coffee highlands.')}
            </p>
          </div>
          <Link
            href="/cities"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-colors"
          >
            {t('cities.allCities', 'All cities')}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {activeCities.map((city) => (
            <CityCard key={city.id} city={city} tCity={tCity} t={t} />
          ))}
        </div>
      </div>
    </section>
  );
}
