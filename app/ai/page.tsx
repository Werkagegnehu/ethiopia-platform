'use client';

// app/ai/page.tsx — Advanced AI Hub: Chat, Compare, and Travel Guide
// Fully internationalized for English, Amharic (አማርኛ), Afaan Oromoo, and Tigrinya.

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_BUSINESSES, SAMPLE_CITIES } from '@/lib/sampleData';
import type { Business, AIMessage } from '@/types';
import StarRating from '@/components/ui/StarRating';
import { generateStructuredAIResponse, type SupportedLanguage } from '@/lib/aiAssistantEngine';
import AIMessageContent from '@/components/ai/AIMessageContent';

// ─── Helpers ─────────────────────────────────────────────────

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-ET').format(amount);
}

function scoreBusiness(b: Business): number {
  return (b.rating ?? 0) * 20 + Math.min(b.reviewCount / 10, 20);
}

type AIMode = 'chat' | 'compare' | 'guide';

// Detect if query is Amharic / Ge'ez characters
function isGeez(text: string): boolean {
  return /[\u1200-\u137F]/.test(text);
}

// ─── Compare engine ──────────────────────────────────────────

export type CompareInterest = 'all' | 'budget' | 'amenities' | 'location' | 'heritage' | 'dining';

function CompareTable({
  items,
  activeInterest = 'all',
}: {
  items: Business[];
  activeInterest: CompareInterest;
}) {
  const { language, t, tCity, tCategory, tFacility } = useLanguage();
  const { user, openAuthModal } = useAuth();
  if (items.length < 2) return null;

  const [placeA, placeB] = items;
  const priceA = placeA.prices[0]?.amount ?? 0;
  const priceB = placeB.prices[0]?.amount ?? 0;
  const ratingA = placeA.rating ?? 0;
  const ratingB = placeB.rating ?? 0;
  const facilitiesCountA = placeA.facilities.filter((f) => f.available).length;
  const facilitiesCountB = placeB.facilities.filter((f) => f.available).length;

  const rows: Array<{
    id: string;
    label: string;
    interestCategory?: CompareInterest;
    getValue: (b: Business) => string | number | React.ReactNode;
  }> = [
    { id: 'cat',      label: t('compare.category', 'Category'),     getValue: (b) => tCategory(b.category.slug) || b.category.name },
    { id: 'loc',      label: t('compare.location', 'Location'),     interestCategory: 'location',  getValue: (b) => `${b.location.address || b.location.city}${b.location.subCity ? ` (${b.location.subCity})` : ''}, ${b.location.region}` },
    { id: 'rating',   label: t('compare.rating', 'Rating'),         interestCategory: 'all',       getValue: (b) => b.rating ? (
      <span className="flex items-center gap-1 justify-center">
        <span className="font-bold text-emerald-600">{b.rating.toFixed(1)}</span>
        <StarRating rating={b.rating} size="sm" />
      </span>
    ) : '—' },
    { id: 'reviews',  label: t('compare.reviews', 'Reviews'),       getValue: (b) => b.reviewCount.toLocaleString() },
    { id: 'price',    label: t('compare.priceFrom', 'Price from'),  interestCategory: 'budget',    getValue: (b) => b.prices[0]?.amount != null ? `${formatPrice(b.prices[0].amount!)} ${b.prices[0].currency} / ${t(b.prices[0].unit === 'per night' ? 'unit.perNight' : 'unit.entryTicket', b.prices[0].unit)}` : t('card.free', 'Free / Varies') },
    { id: 'tier',     label: t('compare.priceTier', 'Price Tier'),  interestCategory: 'budget',    getValue: (b) => ({ budget: t('tier.budget', '💚 Budget Value'), mid: t('tier.mid', '💛 Mid-range'), premium: t('tier.premium', '🔶 Premium Luxury') }[b.priceIndicator ?? 'mid'] ?? '—') },
    { id: 'stars',    label: t('compare.stars', 'Stars'),           interestCategory: 'amenities', getValue: (b) => b.hotelStars ? '⭐'.repeat(b.hotelStars) : '—' },
    { id: 'amenities',label: t('compare.amenities', 'Amenities'),   interestCategory: 'amenities', getValue: (b) => b.facilities.filter((f) => f.available).map((f) => tFacility(f.label)).slice(0, 5).join(', ') || '—' },
    { id: 'bestTime', label: t('compare.bestTime', 'Best Time'),    interestCategory: 'heritage',  getValue: (b) => b.bestTimeToVisit ?? '—' },
    { id: 'highlights',label: t('compare.highlights', 'Highlights'),interestCategory: 'heritage',  getValue: (b) => b.highlights?.slice(0, 3).join(' · ') ?? '—' },
  ];

  // Interest-tailored verdict generator
  const getInterestVerdict = () => {
    if (activeInterest === 'budget') {
      if (priceA > 0 && priceB > 0 && priceA !== priceB) {
        const cheaper = priceA < priceB ? placeA : placeB;
        const moreExp = priceA < priceB ? placeB : placeA;
        const diff = Math.abs(priceA - priceB);
        if (language === 'am') {
          return `💰 **የተመጣጣኝ ዋጋ ምርጫ:** ለወጪ ቆጣቢነት **${cheaper.name}** በ**${formatPrice(cheaper.prices[0]?.amount!)} ብር** ከ **${moreExp.name}** (${formatPrice(moreExp.prices[0]?.amount!)} ብር) ጋር ሲነጻጸር በ**${formatPrice(diff)} ብር ቅናሽ** አሸናፊ ነው። ከፍተኛ ጥራትና ተመጣጣኝ ዋጋ ይሰጣል።`;
        }
        return `💰 **Budget Interest Verdict:** For savings and value, **${cheaper.name}** wins at **${formatPrice(cheaper.prices[0]?.amount!)} ETB** vs **${formatPrice(moreExp.prices[0]?.amount!)} ETB** at ${moreExp.name}, saving you **${formatPrice(diff)} ETB** per night while maintaining high guest satisfaction.`;
      }
    }

    if (activeInterest === 'amenities') {
      const bestAmenity = facilitiesCountA >= facilitiesCountB ? placeA : placeB;
      const count = Math.max(facilitiesCountA, facilitiesCountB);
      if (language === 'am') {
        return `🏊 **የመገልገያ እና ምቾት ምርጫ:** ለስፖርት፣ መዋኛ፣ ስፓ እና ምቾት **${bestAmenity.name}** በ**${count} የተሟሉ መገልገያዎች** ቀዳሚ ምርጫ ነው።`;
      }
      return `🏊 **Amenities Interest Verdict:** For guest comfort and relaxation, **${bestAmenity.name}** leads with **${count} verified facilities** (including pools, wellness amenities, and premium guest services).`;
    }

    if (activeInterest === 'location') {
      if (language === 'am') {
        return `📍 **የአድራሻና ትራንስፖርት ምርጫ:** **${placeA.name}** በ${tCity(placeA.location.city)} (${placeA.location.address}) እንዲሁም **${placeB.name}** በ${tCity(placeB.location.city)} ሁለቱም ለጉዞና ለቀላል ትራንስፖርት ምቹ ስፍራ ላይ ይገኛሉ።`;
      }
      return `📍 **Location Interest Verdict:** **${placeA.name}** (${placeA.location.address || placeA.location.city}) and **${placeB.name}** (${placeB.location.address || placeB.location.city}) each offer prime neighborhood access and transit convenience.`;
    }

    if (activeInterest === 'heritage') {
      const topHeritage = (placeA.travelType === 'sight' || placeA.category.slug === 'tourism') ? placeA : placeB;
      if (language === 'am') {
        return `🏛️ **የቅርስና ባህል ምርጫ:** **${topHeritage.name}** ጥልቅ የታሪክ፣ የስነ-ህንፃ እና የባህል ውበት ያዘለ የላቀ የቱሪስት መዳረሻ ነው።`;
      }
      return `🏛️ **Heritage & Culture Verdict:** **${topHeritage.name}** offers exceptional historical importance, authentic cultural architecture, and memorable sightseeing experiences.`;
    }

    if (activeInterest === 'dining') {
      const topDining = (placeA.category.slug === 'restaurants' || placeA.name.toLowerCase().includes('yod') || placeA.name.toLowerCase().includes('tomoca')) ? placeA : placeB;
      if (language === 'am') {
        return `🍽️ **የምግብና የቡና ባህል ምርጫ:** **${topDining.name}** በእውነተኛ ባህላዊ ምግቦች፣ የቡና ሥነ-ስርዓት እና መስተንግዶ የላቀ ተመራጭ ነው።`;
      }
      return `🍽️ **Gastronomy & Dining Verdict:** **${topDining.name}** delivers authentic Ethiopian culinary flavors, coffee roastery excellence, and unforgettable hospitality.`;
    }

    // Default Overall Winner
    const winner = scoreBusiness(placeA) >= scoreBusiness(placeB) ? placeA : placeB;
    if (language === 'am') {
      return `🎯 **አጠቃላይ የአሸናፊነት ደረጃ:** በደረጃ፣ በተጓዦች ግምገማ እና በአጠቃላይ ዋጋ **${winner.name}** በ${tCity(winner.location.city)} (ደረጃ **${winner.rating?.toFixed(1)}★** ከ ${winner.reviewCount.toLocaleString()} ግምገማዎች ጋር) ቀዳሚ ሆኗል።`;
    }
    return `🎯 **Overall Value Verdict:** Balancing ratings, reviews, and verified quality, **${winner.name}** in ${winner.location.city} edges ahead with a **${winner.rating?.toFixed(1)}★** score from ${winner.reviewCount.toLocaleString()} reviews.`;
  };

  const winner = items.reduce((best, b) => scoreBusiness(b) > scoreBusiness(best) ? b : best);

  return (
    <div className="mt-4 space-y-4">
      <div className="overflow-x-auto rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm bg-white dark:bg-gray-950">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr>
              <th className="bg-gray-50/80 dark:bg-gray-900/80 text-left px-4 py-3.5 text-xs font-bold text-gray-500 uppercase tracking-wider w-36 border-b border-gray-200 dark:border-gray-800">
                {t('compare.attribute', 'Attribute')}
              </th>
              {items.map((b) => (
                <th
                  key={b.id}
                  className={`px-4 py-3.5 text-center border-b border-gray-200 dark:border-gray-800 ${
                    b.id === winner.id ? 'bg-emerald-50/60 dark:bg-emerald-950/30' : 'bg-white dark:bg-gray-950'
                  }`}
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase bg-emerald-100 dark:bg-emerald-900/50 rounded-full px-2.5 py-0.5">
                      {b.id === winner.id ? '⚡ Top Overall' : 'Verified Listing'}
                    </span>
                    <span className="font-extrabold text-gray-900 dark:text-white text-sm leading-tight max-w-[180px] truncate">
                      {b.name}
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400">
                      📍 {tCity(b.location.city)}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const isInterestMatch = activeInterest !== 'all' && row.interestCategory === activeInterest;

              return (
                <tr
                  key={row.id}
                  className={`${
                    isInterestMatch
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 font-semibold'
                      : i % 2 === 0
                      ? 'bg-white dark:bg-gray-950'
                      : 'bg-gray-50/50 dark:bg-gray-900/30'
                  } transition-colors`}
                >
                  <td className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-300 text-xs border-r border-gray-100 dark:border-gray-800 flex items-center gap-1.5">
                    {isInterestMatch && <span className="text-amber-600">★</span>}
                    <span>{row.label}</span>
                  </td>
                  {items.map((b) => (
                    <td
                      key={b.id}
                      className={`px-4 py-3 text-center text-xs text-gray-800 dark:text-gray-200 ${
                        isInterestMatch ? 'font-bold text-amber-900 dark:text-amber-200' : ''
                      }`}
                    >
                      {row.getValue(b) as React.ReactNode}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* AI Interest Verdict Box */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-indigo-950/40 border-t border-emerald-100 dark:border-emerald-900/50">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-lg flex-shrink-0 shadow-xs">
              🤖
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  {t('ai.compare.verdict', 'AI Interest Verdict')}
                </p>
                <span className="text-[10px] bg-emerald-200/60 dark:bg-emerald-900/80 text-emerald-900 dark:text-emerald-200 px-2 py-0.5 rounded-md font-bold uppercase">
                  Interest: {activeInterest}
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-gray-800 dark:text-gray-200 leading-relaxed">
                {getInterestVerdict()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Action cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {items.map((place) => (
          <div
            key={place.id}
            className="p-3.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex items-center justify-between gap-3 shadow-2xs"
          >
            <div className="min-w-0">
              <p className="font-bold text-gray-900 dark:text-white text-xs truncate">
                {place.name}
              </p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">
                {place.prices[0]?.amount
                  ? `${formatPrice(place.prices[0].amount)} ${place.prices[0].currency} (${place.prices[0].unit})`
                  : 'Live verified rate'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <Link
                href={`/business/${place.slug}`}
                className="px-2.5 py-1.5 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl font-bold text-xs transition"
              >
                Dossier
              </Link>
              <Link
                href={`/book?venue=${place.slug}`}
                onClick={(e) => {
                  if (!user) {
                    e.preventDefault();
                    openAuthModal({
                      reason: 'booking',
                      venueName: place.name,
                      redirectUrl: `/book?venue=${place.slug}`,
                    });
                  }
                }}
                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition shadow-2xs cursor-pointer"
              >
                Book Now
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


// ─── Travel Guide ─────────────────────────────────────────────

type GuideCity = { id: string; name: string; slug: string };

function TravelGuide() {
  const { language, t, tCity } = useLanguage();
  const { user, openAuthModal } = useAuth();
  const isAmharic = language === 'am';
  const [selectedSection, setSelectedSection] = useState('itinerary');
  const [selectedCity, setSelectedCity] = useState<GuideCity | null>(null);

  const guideSections = [
    { id: 'itinerary',  label: t('guide.itinerary', '📅 7-Day Itinerary'),     icon: '📅' },
    { id: 'budget',     label: t('guide.budget', '💰 Budget Planner'),       icon: '💰' },
    { id: 'heritage',   label: t('guide.heritage', '🏛️ UNESCO Heritage'),     icon: '🏛️' },
    { id: 'nature',     label: t('guide.nature', '🌿 Nature & Wildlife'),    icon: '🌿' },
    { id: 'coffee',     label: t('guide.coffee', '☕ Coffee Circuit'),        icon: '☕' },
    { id: 'food',       label: t('guide.food', '🍽️ Food & Culture'),      icon: '🍽️' },
  ];

  const cityChoices: GuideCity[] = SAMPLE_CITIES.map((c) => ({ id: c.id, name: c.name, slug: c.slug }));

  const sectionBusinesses = SAMPLE_BUSINESSES.filter((b) => {
    if (selectedCity && b.location.city.toLowerCase() !== selectedCity.name.toLowerCase()) return false;
    switch (selectedSection) {
      case 'itinerary': return true;
      case 'budget':    return b.priceIndicator === 'budget';
      case 'heritage':  return b.travelType === 'sight' || b.travelType === 'cultural';
      case 'nature':    return b.travelType === 'nature';
      case 'coffee':    return b.category.slug === 'restaurants' && (b.name.toLowerCase().includes('coffee') || b.highlights?.some((h) => h.toLowerCase().includes('coffee')));
      case 'food':      return b.travelType === 'restaurant';
      default:          return true;
    }
  }).slice(0, 6);

  const activeSection = guideSections.find((s) => s.id === selectedSection);

  const handleSectionClick = (secId: string) => {
    if (!user) {
      openAuthModal({
        reason: 'ai_assistant',
        subtitle: isAmharic
          ? 'የተሟሉ የጉዞ እቅዶችን ለማየት እባክዎ ይግቡ ወይም ነፃ አካውንት ይክፈቱ።'
          : 'Sign in to access detailed itineraries and curated guides across Ethiopia.',
      });
    }
    setSelectedSection(secId);
  };

  const handleCityClick = (city: GuideCity | null) => {
    if (!user) {
      openAuthModal({
        reason: 'ai_assistant',
        subtitle: isAmharic
          ? 'የተሟሉ የከተማ የጉዞ መመሪያዎችን ለማየት እባክዎ ይግቡ ወይም ይመዝገቡ።'
          : 'Sign in to access curated destination itineraries and secret local tips.',
      });
    }
    setSelectedCity(city);
  };

  return (
    <div className="space-y-6">
      {/* Section Pills */}
      <div className="flex flex-wrap gap-2">
        {guideSections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => handleSectionClick(sec.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer ${
              selectedSection === sec.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-700'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* City filter */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs font-bold text-gray-500">{t('ai.guide.filterCity', 'Filter by city:')}</span>
        <button
          type="button"
          onClick={() => handleCityClick(null)}
          className={`px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
            !selectedCity ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          {t('ai.guide.allEthiopia', 'All Ethiopia')}
        </button>
        {cityChoices.map((city) => (
          <button
            key={city.id}
            type="button"
            onClick={() => handleCityClick(selectedCity?.id === city.id ? null : city)}
            className={`px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
              selectedCity?.id === city.id ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {tCity(city.name)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div>
        <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-1.5">
          <span>{activeSection?.icon}</span>
          <span>{activeSection?.label}</span>
          <span className="text-gray-500 font-normal">
            {selectedCity ? `— ${tCity(selectedCity.name)}` : `— ${t('ai.guide.allEthiopia', 'All Ethiopia')}`}
          </span>
          <span className="ml-2 text-xs font-normal text-gray-400">
            ({sectionBusinesses.length} {t('cities.places', 'places')})
          </span>
        </h3>

        {!user ? (
          /* Gated Member View for unauthenticated users */
          <div className="relative rounded-3xl border border-indigo-200 dark:border-indigo-900/60 overflow-hidden bg-white dark:bg-gray-950 p-6 sm:p-8 text-center shadow-xs">
            {/* Blurred background mockup of guide cards */}
            <div className="absolute inset-0 filter blur-xs opacity-20 pointer-events-none select-none p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-gray-100 dark:bg-gray-800 rounded-xl p-4 space-y-2 text-left">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-3/4" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-600 rounded" />
                </div>
              ))}
            </div>

            <div className="relative z-10 max-w-lg mx-auto py-4 space-y-3">
              <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-2xl flex items-center justify-center text-2xl mx-auto shadow-sm">
                🗺️
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                {isAmharic ? 'የተሟሉ የጉዞ እቅዶችና መመሪያዎች ለተመዘገቡ አባላት' : 'Full Curated Travel Guides & Itineraries Reserved for Members'}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {isAmharic
                  ? 'የ 7 ቀናት ዝርዝር የጉዞ እቅዶችን፣ የቀን-በቀን የጉዞ መስመሮችን፣ የበጀት ስሌቶችን፣ የዩኔስኮ ቅርሶችን መመሪያ እና የ AI የጉዞ ሚስጥራዊ ምክሮችን ለማግኘት ይግቡ ወይም ነፃ አካውንት ይክፈቱ።'
                  : 'Access verified 7-day itineraries, regional travel route timings, insider budget estimates, coffee circuits, and smart AI travel tips.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
                <button
                  type="button"
                  onClick={() =>
                    openAuthModal({
                      reason: 'ai_assistant',
                      initialTab: 'login',
                      subtitle: isAmharic
                        ? 'የተሟሉ የጉዞ መመሪያዎችን ለማየት ይግቡ።'
                        : 'Sign in to access comprehensive Ethiopian travel itineraries and curated guides.',
                    })
                  }
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-xs transition cursor-pointer"
                >
                  {isAmharic ? 'ግባ (Sign In)' : 'Sign In to View Full Guides →'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    openAuthModal({
                      reason: 'ai_assistant',
                      initialTab: 'register',
                      subtitle: isAmharic
                        ? 'ነፃ አካውንት በመክፈት የተሟሉ የኢትዮጵያ የጉዞ እቅዶችን ያግኙ።'
                        : 'Create a free account to unlock full itineraries and travel guides.',
                    })
                  }
                  className="px-5 py-2.5 bg-white dark:bg-gray-900 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 font-bold rounded-xl text-xs hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition cursor-pointer"
                >
                  {isAmharic ? 'አካውንት ይክፈቱ (ነፃ)' : 'Create Free Account (Free)'}
                </button>
              </div>
            </div>
          </div>
        ) : sectionBusinesses.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-400 text-sm">{t('guide.noPlaces', 'No places found for this combination.')}</p>
            <button className="mt-2 text-xs text-indigo-600 font-semibold cursor-pointer" onClick={() => setSelectedCity(null)}>
              {t('guide.clearFilter', 'Clear city filter')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sectionBusinesses.map((place, idx) => (
              <GuideCard key={place.id} place={place} rank={idx + 1} />
            ))}
          </div>
        )}
      </div>

      {/* Smart tips — only show full tips when authenticated, or gated teaser */}
      {!user ? (
        <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-indigo-950 dark:text-indigo-200">
            <span className="text-base">🧠</span>
            <span className="font-semibold">
              {isAmharic
                ? 'የኢትዮጵያ AI የጉዞ ሚስጥራዊ ምክሮች (ወቅቶች፣ ምንዛሪ፣ ደህንነት እና ትራንስፖርት) ለተመዘገቡ አባላት ይገኛሉ።'
                : 'Smart AI Travel Tips (best seasons, ETB currency, safety & transport) available for members.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              openAuthModal({
                reason: 'ai_assistant',
                subtitle: isAmharic
                  ? 'የጉዞ ሚስጥራዊ ምክሮችን ለማየት ይግቡ ወይም ይመዝገቡ።'
                  : 'Sign in to view insider Ethiopian travel tips.',
              })
            }
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition cursor-pointer whitespace-nowrap"
          >
            {isAmharic ? 'መክፈቻ (Sign In)' : 'Sign In to View'}
          </button>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 border border-indigo-100">
          <h4 className="text-sm font-bold text-indigo-800 mb-2">{t('ai.guide.tips', '🧠 AI Travel Tips for Ethiopia')}</h4>
          <ul className="space-y-2 text-xs text-gray-700 leading-relaxed">
            <li>• {t('ai.guide.tip1', '**Best months to visit:** October–February (dry season, cool highlands).')}</li>
            <li>• {t('ai.guide.tip2', '**Currency:** Ethiopian Birr (ETB). ATMs available in major cities; carry cash in rural areas.')}</li>
            <li>• {t('ai.guide.tip3', '**Safety:** Addis Ababa, Lalibela, Gondar, and Bahir Dar are well-established tourism destinations.')}</li>
            <li>• {t('ai.guide.tip4', '**Getting around:** Ethiopian Airlines connects domestic cities; shared minibuses (weyane) for local transport.')}</li>
            <li>• {t('ai.guide.tip5', '**Coffee:** Ethiopia is the birthplace of coffee. Try a traditional coffee ceremony wherever you stay.')}</li>
            <li>• {t('ai.guide.tip6', '**Dress code:** Modest dress is respected at churches and historic sites.')}</li>
          </ul>
        </div>
      )}
    </div>
  );
}

function GuideCard({ place, rank }: { place: Business; rank: number }) {
  const { t, tCity, tCategory } = useLanguage();
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group">
      <div className="flex items-start justify-between mb-2">
        <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
          {rank}
        </span>
        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
          {tCategory(place.category.slug) || place.category.name}
        </span>
      </div>
      <h4 className="font-bold text-gray-900 text-sm mb-0.5 group-hover:text-indigo-700 transition-colors line-clamp-1">{place.name}</h4>
      <p className="text-xs text-gray-500 mb-2">{tCity(place.location.city)} · {place.location.region}</p>
      {place.rating && (
        <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
          <span className="font-bold text-emerald-600">{place.rating.toFixed(1)}</span>
          <StarRating rating={place.rating} size="sm" />
          <span className="text-gray-400">({place.reviewCount})</span>
        </div>
      )}
      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{place.shortDescription}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-gray-900">
          {place.prices[0]?.amount != null ? `${formatPrice(place.prices[0].amount!)} ${place.prices[0].currency}` : t('card.free', 'Free entry')}
        </span>
        <Link href={`/business/${place.slug}`}
          className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
          {t('guide.details', 'Details →')}
        </Link>
      </div>
    </div>
  );
}

// ─── Chat engine ──────────────────────────────────────────────

function generateAIResponse(query: string, language: string): { text: string; sources: Business[] } {
  const result = generateStructuredAIResponse(query, language as SupportedLanguage);
  return { text: result.text, sources: result.sources };
}

// ─── Compare mode (Pure Choice List — No Typing) ──────────────

function CompareMode() {
  const { language, t, tCity, tCategory } = useLanguage();
  const { user, openAuthModal } = useAuth();
  const isAmharic = language === 'am';

  // Step 1: Destination / Country & City choice
  const [selectedCity, setSelectedCity] = useState<string>('all');

  // Step 2: Category choice
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Step 3: Selected places (No typing)
  const [selectedA, setSelectedA] = useState<Business | null>(SAMPLE_BUSINESSES[1] || null); // Skylight
  const [selectedB, setSelectedB] = useState<Business | null>(SAMPLE_BUSINESSES[7] || null); // Sheraton

  // Step 4: Active Interest perspective
  const [activeInterest, setActiveInterest] = useState<CompareInterest>('all');

  // Filtered available choices based on Step 1 & Step 2
  const filteredPlaces = useMemo(() => {
    return SAMPLE_BUSINESSES.filter((b) => {
      // City filter
      if (selectedCity !== 'all') {
        const matchesCity = b.citySlug === selectedCity || b.location.city.toLowerCase() === selectedCity.toLowerCase();
        if (!matchesCity) return false;
      }
      // Category filter
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'hotels' && b.travelType !== 'hotel' && b.category.slug !== 'hotels') return false;
        if (selectedCategory === 'restaurants' && b.travelType !== 'restaurant' && b.category.slug !== 'restaurants') return false;
        if (selectedCategory === 'tourism' && b.travelType !== 'sight' && b.travelType !== 'cultural' && b.category.slug !== 'tourism') return false;
        if (selectedCategory === 'nature' && b.travelType !== 'nature') return false;
      }
      return true;
    });
  }, [selectedCity, selectedCategory]);

  const interestTabs: Array<{ id: CompareInterest; label: string; icon: string }> = [
    { id: 'all',       label: isAmharic ? '🎯 አጠቃላይ ዋጋ' : '🎯 Overall Value',          icon: '🎯' },
    { id: 'budget',    label: isAmharic ? '💰 ተመጣጣኝ ዋጋ' : '💰 Budget & Rates',         icon: '💰' },
    { id: 'amenities', label: isAmharic ? '🏊 መገልገያና ምቾት' : '🏊 Amenities & Comfort',   icon: '🏊' },
    { id: 'location',  label: isAmharic ? '📍 አድራሻና ትራንስፖርት' : '📍 Location & Transit',   icon: '📍' },
    { id: 'heritage',  label: isAmharic ? '🏛️ ቅርስና ታሪክ' : '🏛️ Culture & Heritage',    icon: '🏛️' },
    { id: 'dining',    label: isAmharic ? '🍽️ ምግብና ቡና' : '🍽️ Dining & Coffee',        icon: '🍽️' },
  ];

  const quickPairs: Array<{ nameA: string; nameB: string; label: string }> = [
    { nameA: 'Ethiopian Skylight Hotel', nameB: 'Sheraton Addis', label: 'Skylight vs Sheraton (Addis)' },
    { nameA: 'South Star International Hotel', nameB: 'Haile Resort Hawassa', label: 'South Star vs Haile Resort (Hawassa)' },
    { nameA: 'Rock-Hewn Churches of Lalibela', nameB: 'Fasil Ghebbi (Royal Enclosure of Gondar)', label: 'Lalibela vs Gondar Castles' },
    { nameA: 'Kuriftu Resort & Spa Bahir Dar', nameB: 'Simien Lodge (Highest in Africa)', label: 'Kuriftu Bahir Dar vs Simien Lodge' },
  ];

  return (
    <div className="space-y-6">
      {/* ── Guided 4-Step Selection Header (No Typing) ────────────────── */}
      <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-emerald-50 dark:from-gray-900 dark:via-purple-950/40 dark:to-emerald-950/30 border-2 border-purple-200 dark:border-purple-900/60 p-4 sm:p-5 rounded-3xl shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-purple-200 dark:border-purple-900/50">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
              <span>⚡</span>
              <span>{isAmharic ? 'የ AI ንጽጽር አገልግሎት — ያለ ፅሁፍ በምርጫ ዝርዝር' : 'AI Compare Assistant — Choice Lists Only (No Typing)'}</span>
            </h2>
            <p className="text-xs text-purple-950 dark:text-purple-300 mt-0.5 font-semibold">
              {isAmharic
                ? 'መጀመሪያ ሀገር/ከተማ ይምረጡ፣ በመቀጠል ምድብ፣ ከዚያም ቦታዎቹን ከዝርዝሩ ይምረጡና በፍላጎትዎ ያነጻጽሩ!'
                : 'Select Country & City → Select Category → Choose Places from the list → Compare by your travel interest!'}
            </p>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-300 font-extrabold text-xs border border-emerald-300 dark:border-emerald-800">
            ✓ {filteredPlaces.length} {isAmharic ? 'የተረጋገጡ ቦታዎች' : 'Verified Listings'}
          </span>
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
          {/* ── STEP 1: Select Country / Region / City ──────────────── */}
          <div>
            <label className="text-xs font-extrabold text-slate-900 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-700 text-white flex items-center justify-center text-[10px] font-extrabold shadow-xs">1</span>
              <span>{isAmharic ? 'ደረጃ 1፡ ሀገርና ከተማ ይምረጡ' : 'Step 1: Select Country & City'}</span>
            </label>
            <div className="relative">
              <select
                id="select-compare-destination"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                style={{ colorScheme: 'light dark' }}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border-2 border-purple-300 dark:border-purple-800 rounded-xl text-xs sm:text-sm font-bold text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
              >
                <option value="all">🇪🇹 Ethiopia — All Cities & Regions (Nationwide)</option>
                {SAMPLE_CITIES.map((c) => (
                  <option key={c.id} value={c.slug}>
                    📍 {c.name} ({c.region} Region)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* ── STEP 2: Select Category ─────────────────────────────── */}
          <div>
            <label className="text-xs font-extrabold text-slate-900 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-indigo-700 text-white flex items-center justify-center text-[10px] font-extrabold shadow-xs">2</span>
              <span>{isAmharic ? 'ደረጃ 2፡ ምድብ ይምረጡ' : 'Step 2: Select Category'}</span>
            </label>
            <div className="relative">
              <select
                id="select-compare-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{ colorScheme: 'light dark' }}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border-2 border-indigo-300 dark:border-indigo-800 rounded-xl text-xs sm:text-sm font-bold text-slate-900 dark:text-white shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="all">🌟 All Categories (Hotels, Dining, Heritage & Nature)</option>
                <option value="hotels">🏨 Hotels, Lodges & Resorts</option>
                <option value="restaurants">🍽️ Dining, Traditional Food & Coffee</option>
                <option value="tourism">🏛️ Sights, Heritage & UNESCO</option>
                <option value="nature">🌿 Nature, Wildlife & Lakes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Quick Destination Pills for 1-click filtering */}
        <div className="mt-3.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[11px] pt-1">
          <span className="text-slate-800 dark:text-slate-400 font-extrabold whitespace-nowrap text-[10px] uppercase tracking-wider mr-1">
            Quick City:
          </span>
          {[
            { id: 'all', label: 'All Ethiopia' },
            { id: 'addis-ababa', label: 'Addis Ababa' },
            { id: 'hawassa', label: 'Hawassa' },
            { id: 'lalibela', label: 'Lalibela' },
            { id: 'gondar', label: 'Gondar' },
            { id: 'bahir-dar', label: 'Bahir Dar' },
            { id: 'jimma', label: 'Jimma' },
            { id: 'harar', label: 'Harar' },
            { id: 'arba-minch', label: 'Arba Minch' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedCity(item.id)}
              className={`px-3 py-1 rounded-full whitespace-nowrap font-bold transition-all cursor-pointer ${
                selectedCity === item.id
                  ? 'bg-purple-700 text-white shadow-xs ring-2 ring-purple-400 dark:ring-purple-600'
                  : 'bg-white dark:bg-gray-900 text-slate-900 dark:text-slate-200 border-2 border-slate-300 dark:border-gray-700 hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/40 shadow-2xs'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── STEP 3: Choice Selection for Place A & Place B (NO TYPING) ── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px] font-extrabold shadow-xs">3</span>
            <span>{isAmharic ? 'ደረጃ 3፡ ለማነጻጸር ቦታዎችን ይምረጡ (ያለ ፅሁፍ)' : 'Step 3: Select Places to Compare (Choice Dropdowns — No Typing)'}</span>
          </label>
          {selectedA && selectedB && (
            <button
              type="button"
              onClick={() => {
                const temp = selectedA;
                setSelectedA(selectedB);
                setSelectedB(temp);
              }}
              className="text-xs font-extrabold text-purple-900 dark:text-purple-300 hover:text-purple-950 dark:hover:text-purple-100 flex items-center gap-1.5 cursor-pointer bg-purple-100 dark:bg-purple-950/60 px-3 py-1 rounded-xl border border-purple-300 dark:border-purple-800 transition shadow-2xs"
            >
              <span>⇄</span>
              <span>{isAmharic ? 'ቦታዎችን ቀያይር' : 'Swap Places'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Choice Selector A */}
          <div className="p-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/40 dark:border-emerald-600 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-950 dark:text-emerald-300 uppercase tracking-wide">
                📍 {t('ai.compare.placeA', 'Place A (First Choice)')}
              </span>
              {selectedA && (
                <button
                  type="button"
                  onClick={() => setSelectedA(null)}
                  className="text-xs font-bold text-emerald-900 hover:text-red-600 dark:text-emerald-400 bg-white/80 dark:bg-black/40 px-2 py-0.5 rounded-md border border-emerald-300 dark:border-emerald-800 transition"
                >
                  Clear ✕
                </button>
              )}
            </div>

            <select
              id="select-compare-place-a"
              value={selectedA?.id || ''}
              onChange={(e) => {
                const found = SAMPLE_BUSINESSES.find((b) => b.id === e.target.value);
                setSelectedA(found || null);
              }}
              style={{ colorScheme: 'light dark' }}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border-2 border-emerald-500 dark:border-emerald-500 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white shadow-sm focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="">-- Choose Place A ({filteredPlaces.length} available) --</option>
              {filteredPlaces.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.location.city}) — ⭐ {b.rating?.toFixed(1) ?? '4.8'}★ — {b.prices[0]?.amount ? `${formatPrice(b.prices[0].amount)} ETB` : 'Rates on request'}
                </option>
              ))}
            </select>

            {selectedA && (
              <div className="pt-1 flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-200">
                <span className="font-bold truncate max-w-[200px] sm:max-w-xs">📍 {selectedA.location.address || selectedA.location.city}</span>
                <span className="font-black whitespace-nowrap text-emerald-950 dark:text-emerald-300 bg-emerald-200/60 dark:bg-emerald-900/60 px-2 py-0.5 rounded-lg border border-emerald-400 dark:border-emerald-700">
                  {selectedA.prices[0]?.amount ? `${formatPrice(selectedA.prices[0].amount)} ETB` : 'Verified'}
                </span>
              </div>
            )}
          </div>

          {/* Choice Selector B */}
          <div className="p-4 rounded-2xl border-2 border-indigo-500 bg-indigo-50/90 dark:bg-indigo-950/40 dark:border-indigo-600 space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-indigo-950 dark:text-indigo-300 uppercase tracking-wide">
                📍 {t('ai.compare.placeB', 'Place B (Second Choice)')}
              </span>
              {selectedB && (
                <button
                  type="button"
                  onClick={() => setSelectedB(null)}
                  className="text-xs font-bold text-indigo-900 hover:text-red-600 dark:text-indigo-400 bg-white/80 dark:bg-black/40 px-2 py-0.5 rounded-md border border-indigo-300 dark:border-indigo-800 transition"
                >
                  Clear ✕
                </button>
              )}
            </div>

            <select
              id="select-compare-place-b"
              value={selectedB?.id || ''}
              onChange={(e) => {
                const found = SAMPLE_BUSINESSES.find((b) => b.id === e.target.value);
                setSelectedB(found || null);
              }}
              style={{ colorScheme: 'light dark' }}
              className="w-full px-3.5 py-2.5 bg-white dark:bg-gray-900 border-2 border-indigo-500 dark:border-indigo-500 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white shadow-sm focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">-- Choose Place B ({filteredPlaces.length} available) --</option>
              {filteredPlaces.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.location.city}) — ⭐ {b.rating?.toFixed(1) ?? '4.8'}★ — {b.prices[0]?.amount ? `${formatPrice(b.prices[0].amount)} ETB` : 'Rates on request'}
                </option>
              ))}
            </select>

            {selectedB && (
              <div className="pt-1 flex items-center justify-between text-xs text-indigo-950 dark:text-indigo-200">
                <span className="font-bold truncate max-w-[200px] sm:max-w-xs">📍 {selectedB.location.address || selectedB.location.city}</span>
                <span className="font-black whitespace-nowrap text-indigo-950 dark:text-indigo-300 bg-indigo-200/60 dark:bg-indigo-900/60 px-2 py-0.5 rounded-lg border border-indigo-400 dark:border-indigo-700">
                  {selectedB.prices[0]?.amount ? `${formatPrice(selectedB.prices[0].amount)} ETB` : 'Verified'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ── Click-to-Pick Choice Shelf ──────────────────────────── */}
        <div className="pt-1">
          <p className="text-xs font-extrabold text-slate-900 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
            <span>👇</span>
            <span>{isAmharic ? 'ወይም በቀጥታ ጠቅ በማድረግ ይምረጡ (Click-to-Pick):' : 'Or tap any place card to select into Slot A / Slot B:'}</span>
          </p>
          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 bg-slate-100/90 dark:bg-gray-900/60 rounded-2xl border-2 border-slate-300 dark:border-gray-800 shadow-inner">
            {filteredPlaces.map((b) => {
              const isSelectedA = selectedA?.id === b.id;
              const isSelectedB = selectedB?.id === b.id;

              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    if (!selectedA) {
                      setSelectedA(b);
                    } else if (!selectedB && selectedA.id !== b.id) {
                      setSelectedB(b);
                    } else if (isSelectedA) {
                      setSelectedA(null);
                    } else if (isSelectedB) {
                      setSelectedB(null);
                    } else {
                      // Alternate replacing Slot B
                      setSelectedB(b);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border flex items-center gap-1.5 cursor-pointer ${
                    isSelectedA
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-400'
                      : isSelectedB
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-400'
                      : 'bg-white dark:bg-gray-800 text-slate-900 dark:text-slate-100 border-2 border-slate-300 dark:border-gray-700 hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/50 shadow-xs'
                  }`}
                >
                  <span>{b.category.icon}</span>
                  <span className="truncate max-w-[150px]">{b.name}</span>
                  <span className="text-[10px] font-semibold opacity-85">({b.location.city})</span>
                  {isSelectedA && <span className="text-[9px] bg-white/30 px-1 rounded font-black">A</span>}
                  {isSelectedB && <span className="text-[9px] bg-white/30 px-1 rounded font-black">B</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Compare 1-Click Presets */}
        <div className="pt-2">
          <p className="text-xs font-extrabold text-slate-900 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
            <span>⚡</span>
            <span>{isAmharic ? 'ተወዳጅ የንጽጽር ጥንዶች (1-Click Presets):' : 'Popular 1-Click Comparison Presets:'}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {quickPairs.map((pair) => {
              const bizA = SAMPLE_BUSINESSES.find((b) => b.name === pair.nameA);
              const bizB = SAMPLE_BUSINESSES.find((b) => b.name === pair.nameB);
              if (!bizA || !bizB) return null;

              return (
                <button
                  key={pair.label}
                  type="button"
                  onClick={() => {
                    setSelectedA(bizA);
                    setSelectedB(bizB);
                  }}
                  className="text-xs bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-slate-900 dark:text-slate-200 hover:text-purple-950 dark:hover:text-purple-300 px-3.5 py-1.5 rounded-full transition-all shadow-xs font-bold cursor-pointer"
                >
                  {pair.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── STEP 4: Compare by Interest Tabs & Deep Specs ── */}
      {selectedA && selectedB && (
        <div className="pt-4 border-t border-gray-200 dark:border-gray-800 space-y-4">
          {/* Compare Action Banner */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-50 via-indigo-50 to-emerald-50 dark:from-gray-900 dark:to-purple-950/40 border border-purple-200 dark:border-purple-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center text-lg font-bold shadow-xs">
                ⚖️
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="truncate max-w-[160px] sm:max-w-[200px]">{selectedA.name}</span>
                  <span className="text-purple-600 font-extrabold text-xs">VS</span>
                  <span className="truncate max-w-[160px] sm:max-w-[200px]">{selectedB.name}</span>
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">
                  {isAmharic
                    ? 'የጎንዮሽ ዝርዝር የዋጋ፣ የኮከብ ደረጃ፣ የመገልገያዎች እና የአሸናፊነት ትንታኔ'
                    : 'Side-by-side spec comparison, ETB rate differences, and AI interest verdicts.'}
                </p>
              </div>
            </div>

            {!user ? (
              <button
                type="button"
                onClick={() => {
                  openAuthModal({
                    reason: 'ai_assistant',
                    subtitle: isAmharic
                      ? `የ ${selectedA.name} እና የ ${selectedB.name} ሙሉ የጎንዮሽ ንጽጽር ዝርዝር ለማየት እባክዎ ይግቡ ወይም ይመዝገቡ።`
                      : `Please sign in or create an account to run side-by-side AI comparison for ${selectedA.name} vs ${selectedB.name}.`,
                  });
                }}
                className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>🔒</span>
                <span>{isAmharic ? 'አሁን አነጻጽር (ለመጠቀም ይግቡ) →' : 'Compare Places (Sign In to Unlock) →'}</span>
              </button>
            ) : (
              <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                <span>✓</span>
                <span>{isAmharic ? 'ሙሉ የንጽጽር መዳረሻ ተከፍቷል' : 'Full AI Comparison Unlocked'}</span>
              </span>
            )}
          </div>

          {!user ? (
            /* Locked Details Preview Gate for unauthenticated guests */
            <div className="relative rounded-3xl border-2 border-purple-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-950 p-6 sm:p-8 text-center shadow-sm">
              {/* Blurred background mockup of rows */}
              <div className="absolute inset-0 filter blur-xs opacity-20 pointer-events-none select-none p-6 space-y-3">
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded-lg w-1/2 mx-auto" />
                <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-xl" />
                <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-xl" />
                <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-xl" />
                <div className="h-14 bg-purple-100 dark:bg-purple-900/30 rounded-2xl" />
              </div>

              {/* Centered Glassmorphic Unlock Card */}
              <div className="relative z-10 max-w-md mx-auto py-4 space-y-3">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-300 rounded-2xl flex items-center justify-center text-2xl mx-auto shadow-sm border border-purple-200 dark:border-purple-800">
                  🔒
                </div>
                <h4 className="text-base sm:text-lg font-extrabold text-slate-950 dark:text-white">
                  {isAmharic ? 'የንጽጽር ዝርዝሮችን ለማየት ይግቡ ወይም ይመዝገቡ' : 'Sign In or Create Account to View Comparison Details'}
                </h4>
                <p className="text-xs text-slate-700 dark:text-gray-300 leading-relaxed font-medium">
                  {isAmharic
                    ? 'የቦታዎችን የጎንዮሽ ዝርዝር ንጽጽር፣ የዋጋ ልዩነት ስሌት፣ የመገልገያዎች ማነጻጸሪያ እና የአሸናፊ መዳረሻ ፍርድ ለማየት እባክዎ ይግቡ ወይም ነፃ አካውንት ይክፈቱ።'
                    : 'Full side-by-side comparison tables, interest-tailored AI verdicts, live price differentials, and verified amenities are unlocked after login.'}
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        reason: 'ai_assistant',
                        initialTab: 'login',
                        subtitle: isAmharic
                          ? `የ ${selectedA.name} እና ${selectedB.name} ሙሉ ንጽጽር ዝርዝር ለማየት ይግቡ።`
                          : `Sign in to unlock detailed AI comparison between ${selectedA.name} and ${selectedB.name}.`,
                      })
                    }
                    className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs shadow-xs transition cursor-pointer"
                  >
                    {isAmharic ? 'ግባ (Sign In)' : 'Sign In to Unlock Analysis'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openAuthModal({
                        reason: 'ai_assistant',
                        initialTab: 'register',
                        subtitle: isAmharic
                          ? 'ነፃ አካውንት በመክፈት ያልተገደበ የ AI ንጽጽር ያግኙ።'
                          : 'Create a free account for unlimited AI place comparisons.',
                      })
                    }
                    className="px-5 py-2.5 bg-white dark:bg-gray-900 border-2 border-purple-400 dark:border-purple-700 text-purple-950 dark:text-purple-300 font-extrabold rounded-xl text-xs hover:bg-purple-50 dark:hover:bg-purple-950/40 transition cursor-pointer shadow-xs"
                  >
                    {isAmharic ? 'አካውንት ይክፈቱ (ነፃ)' : 'Create Free Account'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Full Unlocked View for Authenticated Users */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-slate-950 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                  <span>🎯</span>
                  <span>{isAmharic ? 'እንደ ፍላጎትዎ ያነጻጽሩ (Compare as Interest):' : 'Compare as Interest (Click to Highlight & Analyze):'}</span>
                </label>
                <span className="text-[11px] text-slate-600 dark:text-gray-400 font-semibold">
                  Active: <strong className="text-emerald-700 dark:text-emerald-400 uppercase font-black">{activeInterest}</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {interestTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveInterest(tab.id)}
                    className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                      activeInterest === tab.id
                        ? 'bg-gradient-to-r from-purple-700 to-indigo-700 text-white ring-2 ring-purple-400 dark:ring-purple-600 shadow-sm'
                        : 'bg-white dark:bg-gray-900 text-slate-900 dark:text-gray-200 border-2 border-slate-300 dark:border-gray-800 hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <span>{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Render Deep Interest Comparison Table */}
              <CompareTable items={[selectedA, selectedB]} activeInterest={activeInterest} />
            </div>
          )}
        </div>
      )}

      {/* Single item preview guidance */}
      {(selectedA && !selectedB) || (!selectedA && selectedB) ? (
        <div className="text-center py-10 bg-gray-50/70 dark:bg-gray-900/30 rounded-3xl border border-dashed border-gray-300 dark:border-gray-800 text-gray-500 text-sm">
          <span>👈 </span>
          <span>
            {isAmharic
              ? 'ንጽጽሩን ለመጀመር ሁለተኛውን ቦታ ከዝርዝሩ ይምረጡ'
              : 'Pick a second place from the choice dropdown or tap shelf above to begin the AI comparison →'}
          </span>
        </div>
      ) : null}
    </div>
  );
}


// ─── Chat mode ────────────────────────────────────────────────

function ChatMode({ user }: { user: { name: string } | null }) {
  const { openAuthModal } = useAuth();
  const { language, setLanguage, t, tCity, tCategory, tPriceUnit } = useLanguage();
  const isAmharic = language === 'am';

  const defaultWelcome = useMemo(() => {
    return t('ai.welcome', "Selam! 🇪🇹 I'm your Around Ethiopia AI Assistant.");
  }, [t]);

  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: defaultWelcome,
      timestamp: new Date().toISOString(),
    },
  ]);

  // Update welcome message if language changed and only welcome message exists
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ ...prev[0], content: defaultWelcome }];
      }
      return prev;
    });
  }, [defaultWelcome]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [guestQueriesCount, setGuestQueriesCount] = useState(0);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestionsByLang: Record<string, string[]> = {
    en: [
      '🏨 Best 5-star hotels in Addis Ababa with a pool',
      '🏛️ UNESCO sights in Lalibela and Gondar',
      '🌅 Lakeside resorts in Hawassa with prices',
      '☕ Best authentic coffee experience in Ethiopia',
      '🛂 Ethiopian visa, passport & entry requirements',
      '💵 Currency, bank ATMs & Telebirr payments',
      '🚕 How to get around Addis using Ride & Feres apps',
      '💚 Budget places under 4,500 ETB per night',
    ],
    am: [
      '🏨 አዲስ አበባ ውስጥ ምርጥ ባለ 5 ኮከብ ሆቴል ከመዋኛ ጋር',
      '🏛️ የላሊበላ እና የጎንደር የዓለም ቅርሶች መመሪያ',
      '🌅 ሐዋሳ ሀይቅ ዳር ሪዞርቶች ከዋጋ ጋር',
      '☕ ምርጥ ባህላዊ የቡና ሥነ-ሥርዓት',
      '🛂 የኢትዮጵያ ቪዛ እና የጉዞ መመሪያ',
      '💵 የብር ምንዛሪ፣ ኤቲኤም እና የቴሌብር ክፍያ',
      '🚕 በአዲስ አበባ የራይድ እና ታክሲ ትራንስፖርት',
      '💚 ከ 4,500 ብር በታች ያሉ ተመጣጣኝ ማረፊያዎች',
    ],
    om: [
      '🏨 Finfinnee keessatti hoteela urjii 5 filatamaa',
      '🏛️ Hambaawwan UNESCO Laallibalaa fi Gondar',
      '🌅 Rizoortii Haroo Hawwaasaa gatii wajjiin',
      '☕ Muuxannoo sirna buna aadaa Itoophiyaa',
      '🛂 Viizaa fi seensa daawwattoota Itoophiyaa',
      '💵 Gatii Birrii fi kaffaltii Telebirr',
      '🚕 Geejjiba magaalaa mobaayila Ride fi Feres',
      '💚 Bakkeewwan halkanitti 4,500 Birrii gadi',
    ],
    ti: [
      '🏨 ኣብ ኣዲስ ኣበባ ዝበለጸ 5 ኮኾብ ሆቴል ምስ መዋነዪ',
      '🏛️ ናይ ዩኔስኮ ቅርስታት ላሊበላን ጎንደርን',
      '🌅 ሪዞርታት ሓይቂ ሓዋሳ ምስ ዋጋታቶም',
      '☕ ባህላዊ ስርዓተ ቡን ኢትዮጵያ',
      '🛂 መምርሒ ቪዛን ኣታእታውን ናብ ኢትዮጵያ',
      '💵 ባንኪ፣ ቅርሽን ቴሌብርን',
      '🚕 ናይ ታክሲን ራይድን ኣገልግሎት',
      '💚 ትሕቲ 4,500 ቅርሺ ዝኾኑ መዕረፊታት',
    ],
    so: [
      '🏨 Huteellada 5-xiddig ee Addis Ababa',
      '🏛️ Goobaha UNESCO ee Lalibela & Gondar',
      '🌅 Dalxiiska Harada Hawassa & qiimaha',
      '☕ Khibradda xafladda bunka dhaqanka',
      '🛂 Qawaaniinta fiisaha & gelitaanka Itoobiya',
      '💵 Lacagta Birr-ka, ATM & Telebirr',
      '🚕 Gaadiidka Ride app & tagaasida',
      '💚 Goobo ka hooseeya 4,500 ETB habeenkii',
    ],
  };

  const suggestions = suggestionsByLang[language] ?? suggestionsByLang.en;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = useCallback((textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    if (!user) {
      openAuthModal({
        reason: 'ai_assistant',
        subtitle: isAmharic
          ? `የ AI ረዳትን ለመጠቀምና ስለ "${query}" ምላሽ ለማግኘት እባክዎ ይግቡ ወይም ነፃ አካውንት ይክፈቱ።`
          : `Please sign in or create an account to get AI assistance for: "${query}"`,
      });
      return;
    }

    if (isTyping) return;

    const userMsg: AIMessage = {
      id: `user-${Math.random().toString(36).substring(2, 9)}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const { text, sources } = generateAIResponse(query, language);
      setMessages((prev) => [...prev, {
        id: `ai-${Math.random().toString(36).substring(2, 9)}`,
        role: 'assistant',
        content: text,
        timestamp: new Date().toISOString(),
        sources,
      }]);
      setIsTyping(false);
    }, 500);
  }, [input, isTyping, language, user, guestQueriesCount]);

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-5 pb-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center text-sm flex-shrink-0 mt-1 shadow-sm">🤖</div>
            )}
            <div className={`max-w-2xl ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-sm shadow-sm' : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm'}`}>
                {msg.role === 'assistant' ? (
                  <AIMessageContent content={msg.content} />
                ) : (
                  <p className="whitespace-pre-line m-0 font-medium">{msg.content}</p>
                )}
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {msg.sources.map((place) => (
                    <div key={place.id} className="bg-white rounded-2xl border border-gray-200 p-3.5 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between group">
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                          <span className="font-bold text-emerald-700 uppercase tracking-wide">{tCategory(place.category.slug) || place.category.name}</span>
                          <span>📍 {tCity(place.location.city)}</span>
                        </div>
                        <h4 className="font-bold text-gray-900 text-sm mb-1 line-clamp-1 group-hover:text-emerald-700 transition-colors">{place.name}</h4>
                        {place.rating && (
                          <div className="flex items-center gap-1 text-[11px] mb-1.5 text-gray-600">
                            <span className="font-bold text-emerald-700">{place.rating.toFixed(1)}</span>
                            <StarRating rating={place.rating} size="sm" />
                            <span className="text-gray-400">({place.reviewCount.toLocaleString()} reviews)</span>
                          </div>
                        )}
                        <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{place.shortDescription}</p>
                      </div>
                      <div className="pt-2.5 mt-2.5 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900">
                          {place.prices[0]?.amount != null ? `${formatPrice(place.prices[0].amount!)} ${place.prices[0].currency} (${tPriceUnit(place.prices[0].unit)})` : t('card.free', 'Free entry')}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link href={`/business/${place.slug}`} className="text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors">
                            {t('compare.viewAll', 'Dossier →')}
                          </Link>
                          <Link
                            href={`/book?venue=${place.slug}`}
                            onClick={(e) => {
                              if (!user) {
                                e.preventDefault();
                                openAuthModal({
                                  reason: 'booking',
                                  venueName: place.name,
                                  redirectUrl: `/book?venue=${place.slug}`,
                                });
                              }
                            }}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            Book
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <span className="text-[10px] text-gray-400 block mt-1 px-1">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-gray-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-1">
                {user ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-3 items-center">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center text-sm">🤖</div>
            <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl shadow-sm flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Multilingual AI Language Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-gradient-to-r from-purple-50 via-indigo-50 to-emerald-50 border border-purple-100 rounded-xl mb-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-sm">🌐</span>
          <span className="font-bold text-gray-700">
            {t('ai.quickSwitch', 'AI Language Mode:')}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {[
            { code: 'en', label: 'English' },
            { code: 'am', label: 'አማርኛ' },
            { code: 'om', label: 'Afaan Oromoo' },
            { code: 'ti', label: 'ትግርኛ' },
            { code: 'so', label: 'Soomaali' },
          ].map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code as any)}
              className={`px-2.5 py-1 rounded-lg font-semibold text-xs transition-all ${
                language === l.code
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Suggestions */}
      <div className="pb-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-gray-400 font-semibold whitespace-nowrap">{t('ai.tryAsking', 'Try:')}</span>
          {suggestions.map((s, i) => (
            <button key={i} type="button" onClick={() => handleSend(s)}
              className="bg-white hover:bg-purple-50 border border-gray-200 hover:border-purple-300 text-gray-700 hover:text-purple-800 px-3 py-1.5 rounded-full whitespace-nowrap transition-all shadow-xs text-xs font-medium">
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Input or Registration Gate */}
      {!user ? (
        <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-2xl p-5 shadow-lg border border-purple-500/30 mt-3">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-2xl flex-shrink-0">
                🔒
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-white">
                    {isAmharic ? 'የ AI ረዳት አገልግሎት ለተመዘገቡ አባላት ብቻ ነው' : 'AI Assistant is Reserved for Registered Members'}
                  </h3>
                  <span className="text-[10px] bg-purple-500/30 text-purple-200 border border-purple-400/30 px-2 py-0.5 rounded-full font-bold">
                    {isAmharic ? 'አባል ብቻ' : 'Members Only'}
                  </span>
                </div>
                <p className="text-xs text-purple-200 mt-0.5">
                  {isAmharic
                    ? 'ነፃ አካውንት በመክፈት ከ AI ረዳቱ ጋር መወያየትና በቀጥታ የሆቴል/ጉዞ ማስያዣ ገፅ መጠቀም ይችላሉ።'
                    : 'Create a free account or sign in to chat with the AI assistant, compare places, and unlock the booking portal.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 flex-shrink-0 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => openAuthModal({ reason: 'ai_assistant', initialTab: 'register' })}
                className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <span>✨</span> {isAmharic ? 'አካውንት ይክፈቱ (ነፃ)' : 'Create Free Account'}
              </button>
              <button
                type="button"
                onClick={() => openAuthModal({ reason: 'ai_assistant', initialTab: 'login' })}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white font-medium rounded-xl text-xs transition-all border border-white/20 cursor-pointer"
              >
                {isAmharic ? 'ግባ' : 'Sign In'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border-t border-gray-200 pt-3">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('ai.placeholder', 'Ask about hotels, sights, food, or experiences in Ethiopia...')}
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white text-gray-900 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="px-5 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-40 text-white font-bold rounded-xl text-sm transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              {t('ai.send', 'Send')}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </form>
        </div>
      )}

      {/* Auth Gate Modal if user tries to click suggestions without being registered */}
      {showAuthGate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 bg-purple-100 text-purple-700 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
              🤖
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {isAmharic ? 'የ AI ረዳት አገልግሎት' : 'Register to Chat with AI'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
              {isAmharic
                ? 'የ Around Ethiopia AI ረዳትን ለመጠቀም እባክዎ ነፃ አካውንት ይክፈቱ። ከተመዘገቡ በኋላ በቀጥታ ወደ የሆቴል እና የጉዞ ማስያዣ (Booking) ገፅ ይወሰዳሉ።'
                : 'Our AI Concierge is reserved for registered members. Create your free account in 30 seconds to chat with AI and start booking hotels, tours, and experiences.'}
            </p>
            <div className="space-y-2.5">
              <Link
                href="/register?redirect=/ai"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <span>✨</span> {isAmharic ? 'አካውንት ይክፈቱ (ነፃ)' : 'Create Free Account'}
              </Link>
              <Link
                href="/login?redirect=/ai"
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2"
              >
                {isAmharic ? 'ግባ (Sign In)' : 'Sign In to Existing Account'}
              </Link>
              <Link
                href="/book"
                className="w-full py-2.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center justify-center gap-1"
              >
                {isAmharic ? 'ወደ ቦታ ማስያዣ ገፅ ይሂዱ (Bookings) →' : 'Go directly to Booking Portal →'}
              </Link>
            </div>
            <button
              onClick={() => setShowAuthGate(false)}
              className="mt-4 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              {isAmharic ? 'ዝጋ' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────

export default function AIPage() {
  const { user, openAuthModal } = useAuth();
  const { t, language } = useLanguage();
  const isAmharic = language === 'am';
  const [mode, setMode] = useState<AIMode>('chat');

  // Support direct mode deep-linking (e.g. /ai?mode=compare)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const m = params.get('mode');
      if (m === 'compare' || m === 'chat' || m === 'guide') {
        setMode(m);
      }
    }
  }, []);

  const tabs: Array<{ id: AIMode; label: string; icon: string; desc: string }> = [
    { id: 'chat',    label: t('ai.modeChat', 'AI Chat'),          icon: '💬', desc: t('ai.modeChat.desc', 'Natural language Q&A') },
    { id: 'compare', label: t('ai.modeCompare', 'Compare'),        icon: '⚖️', desc: t('ai.modeCompare.desc', 'Side-by-side analysis') },
    { id: 'guide',   label: t('ai.modeGuide', 'Travel Guide'),    icon: '🗺️', desc: t('ai.modeGuide.desc', 'Curated itineraries') },
  ];

  return (
    <>
      <Header />
      <main className="flex-1 bg-slate-50 dark:bg-[#0d1117] flex flex-col transition-colors duration-200" style={{ minHeight: 'calc(100vh - 64px)' }}>

        {/* ── Hero bar ──────────────────────────────────────── */}
        <div className="bg-white dark:bg-[#161b22] border-b border-slate-200 dark:border-gray-800 shadow-xs">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center text-xl shadow-sm">🤖</div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base font-extrabold text-slate-950 dark:text-white">{t('ai.title', 'Around Ethiopia AI')}</h1>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-300 text-[10px] font-extrabold border border-emerald-300 dark:border-emerald-800 animate-pulse">
                      ● {t('ai.live', 'Live')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {user ? `${user.name} 👋` : t('ai.subtitle', 'Powered by verified Ethiopian travel data')}
                  </p>
                </div>
              </div>

              {/* Mode tabs */}
              <div className="flex gap-1 bg-slate-100 dark:bg-gray-800 p-1 rounded-xl border border-slate-200 dark:border-gray-700">
                {tabs.map((tab) => (
                  <button key={tab.id} type="button"
                    onClick={() => setMode(tab.id)}
                    title={tab.desc}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                      mode === tab.id
                        ? 'bg-white dark:bg-gray-900 text-slate-950 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-gray-700/60'
                    }`}>
                    <span>{tab.icon}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mode description strip */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {tabs.map((tab) => (
                <div key={tab.id}
                  onClick={() => setMode(tab.id)}
                  className={`cursor-pointer rounded-xl p-2.5 border transition-all ${
                    mode === tab.id
                      ? 'bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-950/40 dark:to-indigo-950/40 border-purple-300 dark:border-purple-700 shadow-xs'
                      : 'bg-white dark:bg-gray-900/80 border-slate-200 dark:border-gray-800 hover:border-purple-300 hover:bg-purple-50/40'
                  }`}>
                  <p className={`text-xs font-bold ${mode === tab.id ? 'text-purple-900 dark:text-purple-300' : 'text-slate-700 dark:text-slate-300'}`}>{tab.icon} {tab.label}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{tab.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Unregistered Member Notice Banner */}
        {!user && (
          <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-emerald-50 dark:from-purple-950/30 dark:via-indigo-950/20 dark:to-emerald-950/20 border-b border-purple-200 dark:border-purple-900/50 px-4 py-3">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-purple-950 dark:text-purple-200 font-bold">
                <span className="text-base flex-shrink-0">✨</span>
                <span>
                  {isAmharic
                    ? 'የ Around Ethiopia AI ረዳት አገልግሎት ለተመዘገቡ አባላት ብቻ ክፍት ነው። ከተመዘገቡ በኋላ በቀጥታ ወደ የሆቴል እና የጉዞ ማስያዣ ገፅ ይወሰዳሉ።'
                    : 'The Around Ethiopia AI Assistant is available for registered members. Sign up free to chat with AI and access the Ethiopian booking portal.'}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => openAuthModal({ reason: 'ai_assistant', initialTab: 'register' })}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs shadow-xs transition-colors cursor-pointer"
                >
                  {isAmharic ? 'ተመዝገብ (ነፃ)' : 'Register Free'}
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal({ reason: 'ai_assistant', initialTab: 'login' })}
                  className="px-3.5 py-1.5 bg-white dark:bg-gray-900 border border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-lg font-bold text-xs transition-colors cursor-pointer"
                >
                  {isAmharic ? 'ግባ' : 'Sign In'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Mode content ──────────────────────────────────── */}
        <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 flex flex-col">
          {mode === 'chat' && <ChatMode user={user} />}
          {mode === 'compare' && <CompareMode />}
          {mode === 'guide' && <TravelGuide />}
        </div>

      </main>
      <Footer />
    </>
  );
}
