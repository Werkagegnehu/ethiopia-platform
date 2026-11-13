'use client';

// components/home/CategoryGrid.tsx
// Grid of main discovery categories with real-time multi-language support (Amharic, etc.)

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { MAIN_CATEGORIES } from '@/lib/sampleData';
import type { Category } from '@/types';

function CategoryCard({ category, tCategory }: { category: Category; tCategory: (s: string) => string }) {
  const localizedName = tCategory(category.slug) || category.name;

  return (
    <Link
      href={`/search?category=${encodeURIComponent(category.slug)}`}
      className="group flex flex-col items-center gap-3 p-5 rounded-2xl bg-white dark:bg-[#161b22] border-2 border-slate-200 dark:border-gray-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-2xs hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
    >
      <span className="text-3xl transform group-hover:scale-110 transition-transform" role="img" aria-label={localizedName}>
        {category.icon}
      </span>
      <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 text-center leading-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
        {localizedName}
      </span>
    </Link>
  );
}

export default function CategoryGrid() {
  const { t, tCategory } = useLanguage();

  return (
    <section className="py-14 bg-slate-50/70 dark:bg-[#0d1117] border-b border-slate-200/80 dark:border-gray-800 transition-colors duration-200" aria-labelledby="categories-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-wider mb-1">
              {t('nav.categories', 'Browse by Category')}
            </p>
            <h2 id="categories-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white">
              {t('hero.placeholder', 'What are you looking for?')}
            </h2>
          </div>
          <Link
            href="/search"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 transition-colors"
          >
            {t('featured.viewAll', 'View all')}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {MAIN_CATEGORIES.filter((c) => c.isActive).map((category) => (
            <CategoryCard key={category.id} category={category} tCategory={tCategory} />
          ))}
        </div>
      </div>
    </section>
  );
}
