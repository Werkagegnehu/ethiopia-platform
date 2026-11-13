'use client';

// app/about-ethiopia/page.tsx
// Comprehensive Cultural, Historical & Geographic Guide to Ethiopia
// "Land of Origins (የመነሻዎች ምድር)"

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useLanguage } from '@/context/LanguageContext';
import { ABOUT_ETHIOPIA_DATA } from '@/lib/aboutEthiopiaData';

export default function AboutEthiopiaPage() {
  const { t } = useLanguage();
  const [activePillarIndex, setActivePillarIndex] = useState(0);

  // Ethiopian Solar Time calculation:
  // Ethiopian day starts at 6:00 AM (Sunrise). 6:00 AM Gregorian is 12:00 in Ethiopian time.
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes().toString().padStart(2, '0');
  const ethiopianHour = ((currentHour + 6) % 12) || 12;
  const isNight = currentHour < 6 || currentHour >= 18;

  const currentPillar = ABOUT_ETHIOPIA_DATA.pillars[activePillarIndex];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-slate-100 transition-colors">
      <Header />

      <main className="flex-1 pb-20">
        {/* ── Top Hero ── */}
        <section className="relative bg-slate-950 text-white overflow-hidden py-16 lg:py-24">
          <div
            className="absolute inset-0 opacity-25 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/5/53/GeladaTroopSimienMountains.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-4">
                <span>🇪🇹</span>
                <span>{t('about.motto')}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
                {t('about.title')}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
                {t('about.subtitle')}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/tourism"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-colors shadow-sm"
                >
                  {t('nav.tourism')} ↗
                </Link>
                <Link
                  href="/gallery"
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-sm transition-colors border border-slate-700"
                >
                  {t('nav.gallery')} ↗
                </Link>
              </div>
            </div>

            {/* Quick Stat Counter Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-12 pt-8 border-t border-slate-800">
              {ABOUT_ETHIOPIA_DATA.stats.map((stat, i) => (
                <div key={i} className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-xl border border-slate-800">
                  <div className="text-xl font-extrabold text-emerald-400">{stat.value}</div>
                  <div className="text-xs font-bold text-white mt-0.5">{stat.label}</div>
                  <div className="text-[10px] text-slate-400 mt-1 leading-tight">{stat.description}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Interactive Ethiopian Calendar & Solar Time Bar ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-gradient-to-r from-amber-900/90 via-slate-900 to-emerald-950 text-white rounded-2xl shadow-xl border border-amber-500/20 p-5 sm:p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="text-3xl p-3 rounded-xl bg-amber-500/20 text-amber-300">
                  ☀️
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      {t('about.solarClock')}
                    </span>
                    <span className="text-[10px] bg-amber-500/30 text-amber-200 px-2 py-0.5 rounded font-mono font-bold">
                      {t('about.calendar')}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    Live Ethiopian Time: {ethiopianHour}:{currentMinute} {isNight ? 'ቀን/ማታ (Night)' : 'ቀን (Daytime)'}
                  </h3>
                  <p className="text-xs text-slate-300">
                    Day begins at sunrise (6:00 AM Gregorian = 12:00 Dawn). The Ethiopian year has 12 months of 30 days plus Pagumē (13th month).
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 bg-black/40 p-2.5 rounded-xl border border-white/10 text-xs">
                <span className="text-slate-400">Year Difference:</span>
                <span className="font-bold text-emerald-400">Ethiopia is 7–8 years behind the West</span>
                <span className="text-slate-500">|</span>
                <span className="text-amber-300 font-semibold">September 11 is New Year (Enkutatash)</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── The 6 Core Pillars of Ethiopia Interactive Showcase ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {t('about.pillars')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
              Select any pillar below to discover the milestones that shaped Ethiopia&apos;s unique heritage.
            </p>
          </div>

          {/* Pillar Selector Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8">
            {ABOUT_ETHIOPIA_DATA.pillars.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setActivePillarIndex(idx)}
                className={`p-3.5 rounded-2xl text-left transition-all border-2 flex flex-col justify-between cursor-pointer ${
                  activePillarIndex === idx
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md transform -translate-y-0.5'
                    : 'bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-gray-800 border-slate-300 dark:border-gray-800'
                }`}
              >
                <span className="text-2xl mb-1">{p.icon}</span>
                <div>
                  <h4 className="font-black text-xs line-clamp-1">{p.title}</h4>
                  <span
                    className={`text-[10px] block mt-0.5 font-semibold ${
                      activePillarIndex === idx ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {p.amharicTitle}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Active Pillar Full Presentation */}
          <div className="bg-white dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-2 transition-colors">
            {/* Visual Column */}
            <div className="relative min-h-[320px] lg:min-h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={currentPillar.imageUrl}
                alt={currentPillar.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <span className="px-2.5 py-1 rounded-md bg-emerald-600/90 text-white text-xs font-bold inline-block mb-2">
                  {currentPillar.icon} Pillar {activePillarIndex + 1} of 6
                </span>
                <h3 className="text-2xl font-bold">{currentPillar.title}</h3>
                <p className="text-sm font-medium text-slate-200 font-serif">{currentPillar.amharicTitle}</p>
              </div>
            </div>

            {/* Content Column */}
            <div className="p-6 sm:p-10 flex flex-col justify-between space-y-6">
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1">
                  {currentPillar.subtitle}
                </p>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-4">{currentPillar.title}</h3>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">{currentPillar.description}</p>

                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-gray-800">
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                    Historic & Cultural Facts:
                  </h4>
                  <ul className="space-y-2">
                    {currentPillar.keyDetails.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 font-medium">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">✓</span>
                        <span className="leading-relaxed">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 flex flex-wrap items-center gap-3">
                <Link
                  href="/tourism"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                >
                  Visit Related Sites in Tourism →
                </Link>
                <Link
                  href="/gallery"
                  className="px-4 py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors border border-slate-200 dark:border-gray-700"
                >
                  View in Real Photo Gallery →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Deep Dive: Calendar & Sovereignty ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* The Ethiopian Calendar Detailed */}
            <div className="bg-white dark:bg-[#161b22] rounded-3xl p-6 sm:p-8 border-2 border-slate-200 dark:border-gray-800 shadow-sm flex flex-col justify-between transition-colors">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">📅</span>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {ABOUT_ETHIOPIA_DATA.calendarExplanation.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-4 font-medium">
                  {ABOUT_ETHIOPIA_DATA.calendarExplanation.gregorianVsEthiopian}
                </p>
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200 space-y-1.5 mb-4">
                  <strong className="font-bold">The 13 Months:</strong>
                  <p className="text-[11px] leading-relaxed">
                    {ABOUT_ETHIOPIA_DATA.calendarExplanation.monthsDescription}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 space-y-1.5">
                  <strong className="font-bold">Solar Clock Cycle:</strong>
                  <p className="text-[11px] leading-relaxed">
                    {ABOUT_ETHIOPIA_DATA.calendarExplanation.timeSystem}
                  </p>
                </div>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Enkutatash: September 11</span>
                <span>Timkat: January 19</span>
              </div>
            </div>

            {/* Unconquered Sovereignty & Adwa */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">🛡️</span>
                  <h3 className="text-lg font-bold text-white">
                    The Battle of Adwa & Pan-African Pride
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  On March 1, 1896, Empress Taytu Betul and Emperor Menelik II mobilized 100,000 Ethiopian warriors from across every region to repel the Italian colonial army at the Battle of Adwa.
                </p>
                <div className="space-y-2 mb-4">
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
                    <strong className="text-emerald-400 block mb-0.5">Global Significance:</strong>
                    <span className="text-slate-300">
                      The first time in modern history that an indigenous African nation decisively routed an invading European power, dismantling the myth of colonial invincibility.
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs">
                    <strong className="text-amber-400 block mb-0.5">The Pan-African Colors:</strong>
                    <span className="text-slate-300">
                      Ethiopia&apos;s green, yellow, and red tricolor was adopted by over 25 emerging African and Caribbean nations upon achieving their own independence.
                    </span>
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>African Union Headquarters: Addis Ababa</span>
                <span>Adwa Victory Day: March 2</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Exploration Banner ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="bg-emerald-700 text-white rounded-3xl p-8 sm:p-12 text-center">
            <h3 className="text-2xl sm:text-3xl font-bold mb-3">Ready to Experience Ethiopia in Person?</h3>
            <p className="text-emerald-100 text-sm max-w-xl mx-auto mb-6">
              Browse tourism attractions, review authentic culinary dishes, and view real described photographs.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/tourism"
                className="px-6 py-3 rounded-xl bg-white text-emerald-800 font-bold text-sm hover:bg-emerald-50 transition-colors shadow-sm"
              >
                {t('nav.tourism')}
              </Link>
              <Link
                href="/food"
                className="px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition-colors border border-emerald-600"
              >
                {t('nav.foodGuide')}
              </Link>
              <Link
                href="/gallery"
                className="px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm transition-colors border border-emerald-600"
              >
                {t('nav.gallery')}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
