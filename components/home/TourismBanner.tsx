'use client';

// components/home/TourismBanner.tsx
// Prominent homepage showcase for Tourism Attractions, Land of Origins, Ethiopian Food, and Airlines
// Fully internationalized for English, Amharic, Afaan Oromoo, Tigrinya, and Somali.

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function TourismBanner() {
  const { t } = useLanguage();

  return (
    <section className="py-14 bg-gradient-to-b from-slate-900 to-slate-950 text-white relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-3">
              <span>🏛️</span>
              <span>•</span>
              <span>{t('homeBanner.badge', 'Ministry of Tourism Official Partnership Data')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {t('homeBanner.title', 'Tourism Attractions & Land of Origins')}
            </h2>
            <p className="text-slate-300 text-sm mt-2 max-w-2xl leading-relaxed">
              {t('homeBanner.subtitle', 'Explore 15+ UNESCO world heritage sites, GetYourGuide tours, verified entry pricing, Google Maps GPS coordinates, nearby emergency hospitals, game zones, authentic cuisine, and Ethiopian Airlines routes.')}
            </p>
          </div>
          <Link
            href="/tourism"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors shadow-sm self-start md:self-auto whitespace-nowrap"
          >
            <span>{t('nav.tourism', 'Explore Attractions')}</span>
            <span>→</span>
          </Link>
        </div>

        {/* 4 Feature Columns / Portal Hub Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 1. Tourism Attractions */}
          <Link
            href="/tourism"
            className="group bg-slate-800/80 hover:bg-slate-800 rounded-3xl p-5 border border-slate-700 hover:border-emerald-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-36 rounded-2xl overflow-hidden mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/3/36/Rock-Hewn_Churches%2C_Lalibela-107581.jpg"
                  alt="Lalibela Rock Churches"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-emerald-600/90 text-white text-[10px] font-bold">
                  UNESCO Site
                </div>
              </div>
              <h3 className="font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                {t('homeBanner.cardTourism', 'Tourism Attractions')}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t('homeBanner.cardTourismDesc', 'Rock churches, Rift Valley lakes & national parks')}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-emerald-400 font-semibold">
              <span>{t('card.viewDetails', 'View Details & Prices')}</span>
              <span>→</span>
            </div>
          </Link>

          {/* 2. About Ethiopia */}
          <Link
            href="/about-ethiopia"
            className="group bg-slate-800/80 hover:bg-slate-800 rounded-3xl p-5 border border-slate-700 hover:border-emerald-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-36 rounded-2xl overflow-hidden mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/5/53/GeladaTroopSimienMountains.jpg"
                  alt="Lucy Dinkinesh"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-bold">
                  13 Months Sunshine
                </div>
              </div>
              <h3 className="font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                {t('homeBanner.cardAbout', 'About Ethiopia')}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t('homeBanner.cardAboutDesc', '13 months of sunshine, solar clock & rich history')}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-emerald-400 font-semibold">
              <span>{t('nav.aboutEthiopia', 'About Ethiopia')}</span>
              <span>→</span>
            </div>
          </Link>

          {/* 3. Ethiopian Food Guide */}
          <Link
            href="/food"
            className="group bg-slate-800/80 hover:bg-slate-800 rounded-3xl p-5 border border-slate-700 hover:border-emerald-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-36 rounded-2xl overflow-hidden mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/f/f6/Injera_with_eight_kinds_of_stew.jpg"
                  alt="Ethiopian Injera Platter"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-orange-600 text-white text-[10px] font-bold">
                  TasteAtlas Top Ranked
                </div>
              </div>
              <h3 className="font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                {t('homeBanner.cardFood', 'Ethiopian Food Guide')}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t('homeBanner.cardFoodDesc', 'Authentic injera, slow-cooked wats & coffee ceremony')}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-emerald-400 font-semibold">
              <span>{t('nav.foodGuide', 'Ethiopian Food')}</span>
              <span>→</span>
            </div>
          </Link>

          {/* 4. Described Gallery & Airlines */}
          <Link
            href="/gallery"
            className="group bg-slate-800/80 hover:bg-slate-800 rounded-3xl p-5 border border-slate-700 hover:border-emerald-500/50 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-36 rounded-2xl overflow-hidden mb-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Gelada_Baboons%2C_Simien_Mountains%2C_Ethiopia_%282457852901%29.jpg"
                  alt="Simien Gelada Baboons"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-teal-600 text-white text-[10px] font-bold">
                  Real Image Details
                </div>
              </div>
              <h3 className="font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                {t('gallery.badge', 'Real Photography & Visual Breakdown')}
              </h3>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t('gallery.subtitle', 'High-resolution visual archives detailing architectural composition, geographic GPS coordinates, historical significance, and Google Maps navigations.')}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs text-emerald-400 font-semibold">
              <span>{t('nav.gallery', 'Photo Gallery')}</span>
              <span>→</span>
            </div>
          </Link>
        </div>

        {/* Ethiopian Airlines Strip */}
        <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-2xl">✈️</span>
            <div>
              <strong className="text-white">{t('airlines.carrierSubtitle', 'Ethiopian Airlines (የኢትዮጵያ አየር መንገድ)')}:</strong>{' '}
              <span className="text-slate-300">
                {t('airlines.subtitle', 'Connecting over 22 domestic destinations across Ethiopia and 130+ international gateways.')}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/airlines"
              className="text-emerald-300 hover:text-white font-bold underline whitespace-nowrap"
            >
              {t('airlines.domesticHubs', 'Domestic Flight Connections')} ↗
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
