'use client';

// components/home/HeroSearch.tsx
// Hero section with headline, rotating search suggestions, and the main search box.
// Fully internationalized for English, Amharic (አማርኛ), Afaan Oromoo, and Tigrinya.

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { SEARCH_SUGGESTIONS } from '@/lib/sampleData';

const LOCALIZED_SUGGESTIONS: Record<string, string[]> = {
  am: [
    'አዲስ አበባ ውስጥ ምርጥ ባለ 5 ኮከብ ሆቴል...',
    'ላሊበላ ውቅር አብያተ ክርስቲያናት...',
    'ሐዋሳ ሀይቅ ዳር ሪዞርት ከዋጋ ጋር...',
    'ባህላዊ የኢትዮጵያ ቡና ሥነ-ስርዓት...',
    'ጎንደር ፋሲል ግቢ የነገስታት ቤተመንግስት...',
    'ጅማ ዩኒቨርሲቲ አቅራቢያ የሚከራይ ቤት...',
  ],
  om: [
    'Hoteela gaarii Finfinnee keessaa...',
    'Hambaawwan seenaa Laallibalaa...',
    'Rizoortii Haroo Hawaasaa...',
    'Buna aadaa Itoophiyaa...',
    'Masaraa mootii Gondar Faasil...',
  ],
  ti: [
    'ዝበለጸ ሆቴል ኣብ ኣዲስ ኣበባ...',
    'ውቑራት ኣብያተ ክርስቲያን ላሊበላ...',
    'ሪዞርት ቀላይ ሃዋሳ...',
    'ባህላዊ ቡን ኢትዮጵያ...',
  ],
};

export default function HeroSearch() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [query,           setQuery]           = useState('');
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const [placeholder,     setPlaceholder]     = useState('');
  const [isTyping,        setIsTyping]        = useState(true);
  const [charIndex,       setCharIndex]       = useState(0);

  const suggestions = useMemo(() => {
    return LOCALIZED_SUGGESTIONS[language] ?? SEARCH_SUGGESTIONS;
  }, [language]);

  // Reset index if suggestions change on language switch
  useEffect(() => {
    setSuggestionIndex(0);
    setCharIndex(0);
    setPlaceholder('');
    setIsTyping(true);
  }, [language]);

  const currentSuggestion = suggestions[suggestionIndex % suggestions.length] || suggestions[0];

  useEffect(() => {
    if (!isTyping) {
      const pause = setTimeout(() => setIsTyping(false), 1800);
      const erase = setInterval(() => {
        setPlaceholder((prev) => {
          if (prev.length === 0) {
            clearInterval(erase);
            setSuggestionIndex((i) => (i + 1) % suggestions.length);
            setCharIndex(0);
            setIsTyping(true);
            return '';
          }
          return prev.slice(0, -1);
        });
      }, 35);
      return () => { clearTimeout(pause); clearInterval(erase); };
    }

    if (charIndex < currentSuggestion.length) {
      const timer = setTimeout(() => {
        setPlaceholder(currentSuggestion.slice(0, charIndex + 1));
        setCharIndex((c) => c + 1);
      }, 50);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => setIsTyping(false), 2200);
      return () => clearTimeout(timer);
    }
  }, [charIndex, isTyping, currentSuggestion, suggestions.length]);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const q = query.trim();
      if (!q) return;
      router.push(`/search?q=${encodeURIComponent(q)}`);
    },
    [query, router],
  );

  const popularFilters = [
    { label: t('hero.hotels', 'Hotels'), q: 'hotels' },
    { label: t('hero.restaurants', 'Restaurants'), q: 'restaurants' },
    { label: t('hero.hospitals', 'Hospitals'), q: 'healthcare' },
    { label: t('hero.banks', 'Banks'), q: 'banks' },
    { label: t('hero.realEstate', 'Real Estate'), q: 'tourism' },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/60 dark:from-[#0d1117] dark:via-[#161b22] dark:to-emerald-950/30 pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-slate-200/80 dark:border-gray-800">
      {/* Decorative background circles */}
      <div aria-hidden className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-200/40 dark:bg-emerald-900/10 rounded-full blur-3xl pointer-events-none" />
      <div aria-hidden className="absolute -bottom-24 -left-24 w-96 h-96 bg-teal-200/40 dark:bg-teal-900/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">

        {/* Badge */}
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-300 text-xs font-black mb-6 shadow-2xs border border-emerald-300 dark:border-emerald-800">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {t('hero.badge', "Ethiopia's Local Discovery Platform")}
        </span>

        {/* Headline */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 dark:text-white leading-tight tracking-tight mb-4">
          {t('hero.title1', 'Everything Around You,')}{' '}
          <span className="text-emerald-600 dark:text-emerald-400">{t('hero.title2', 'In One Place.')}</span>
        </h1>

        {/* Sub-headline */}
        <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-semibold">
          {t('hero.subtitle', 'Discover places, services, businesses and experiences across Ethiopia — search, compare and find exactly what fits you.')}
        </p>

        {/* Search Box */}
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto"
          role="search"
        >
          <div className="relative flex-1">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 dark:text-gray-400 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>

            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder || t('hero.placeholder', 'What are you looking for?')}
              aria-label="Search places and services in Ethiopia"
              className="w-full pl-12 pr-4 py-4 text-base font-bold text-slate-950 dark:text-white bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-slate-500 dark:placeholder:text-gray-400 transition"
            />
          </div>

          <button
            type="submit"
            className="sm:w-auto w-full px-7 py-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-black rounded-xl shadow-md hover:shadow-lg transition-all text-base cursor-pointer"
          >
            {t('hero.search', 'Search')}
          </button>
        </form>

        {/* Quick links */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <span className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-slate-200">{t('hero.popular', 'Popular:')}</span>
          {popularFilters.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => router.push(`/search?category=${encodeURIComponent(item.q)}`)}
              className="px-3.5 py-1 rounded-full bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 text-slate-900 dark:text-slate-200 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors text-xs sm:text-sm font-bold shadow-2xs cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
