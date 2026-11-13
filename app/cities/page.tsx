'use client';

// app/cities/page.tsx — Cities listing page with multi-language support (Amharic, etc.)
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CitiesSection from '@/components/home/CitiesSection';
import { useLanguage } from '@/context/LanguageContext';

export default function CitiesPage() {
  const { t } = useLanguage();

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="bg-emerald-50 dark:bg-emerald-950/30 py-12 text-center border-b border-emerald-200 dark:border-emerald-900/50 px-4 transition-colors">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-2">
            {t('citiesPage.title', 'Ethiopian Cities')}
          </h1>
          <p className="text-slate-700 dark:text-slate-300 max-w-xl mx-auto text-sm sm:text-base font-medium">
            {t('citiesPage.subtitle', 'Select a city to discover hotels, restaurants, services and businesses near you.')}
          </p>
        </div>
        <CitiesSection />
      </main>
      <Footer />
    </>
  );
}
