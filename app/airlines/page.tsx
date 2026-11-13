'use client';

// app/airlines/page.tsx
// Ethiopian Airlines Information, Flight Gateways & Careers Portal
// Official data source:
// - https://corporate.ethiopianairlines.com/AboutEthiopian/careers/vacancies
// - https://www.ethiopianairlines.com/

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ExternalActionLink from '@/components/common/ExternalActionLink';
import { useLanguage } from '@/context/LanguageContext';
import { ETHIOPIAN_AIRLINES_DATA, type AirlineVacancy } from '@/lib/airlinesData';

export default function AirlinesPage() {
  const { t } = useLanguage();
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedVacancies, setExpandedVacancies] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedVacancies((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const departments = [
    'All Departments',
    'Administration',
    'Flight Operations',
    'Maintenance & Overhaul (MRO)',
    'Cabin Services',
    'Aviation University',
  ];

  const filteredVacancies = ETHIOPIAN_AIRLINES_DATA.vacancies.filter((vac) => {
    const matchesDept = selectedDept === 'All Departments' || vac.department === selectedDept;
    const matchesSearch =
      vac.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vac.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-slate-100 transition-colors">
      <Header />

      <main className="flex-1 pb-20">
        {/* ── Top Official Banner ── */}
        <div className="bg-emerald-950 text-emerald-100 text-xs py-2 px-4 shadow-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-emerald-800 text-emerald-200 font-bold text-[10px] uppercase">
                {t('airlines.carrierBadge')}
              </span>
              <span>
                {t('airlines.carrierSubtitle')}
              </span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <ExternalActionLink
                href="https://corporate.ethiopianairlines.com/AboutEthiopian/careers/vacancies"
                reason="official_page"
                venueName="Ethiopian Airlines Official Vacancy Portal"
                className="hover:text-white underline font-medium cursor-pointer"
              >
                {t('airlines.applyNow')}
              </ExternalActionLink>
              <span>•</span>
              <ExternalActionLink
                href="https://www.evisa.gov.et"
                reason="official_page"
                venueName="Official Ethiopia e-VISA Portal"
                className="hover:text-white underline cursor-pointer"
              >
                Ethiopia e-VISA ↗
              </ExternalActionLink>
            </div>
          </div>
        </div>

        {/* ── Hero Banner ── */}
        <section className="relative bg-slate-900 text-white overflow-hidden py-16 lg:py-24">
          <div
            className="absolute inset-0 opacity-30 bg-cover bg-center"
            style={{
              backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/8/8f/Fasilides_Palace_01.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-4">
                <span>✈️ </span>
                <span>Star Alliance Member · Global Aviation Excellence</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4 leading-tight">
                {t('airlines.title')}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8">
                {t('airlines.subtitle')}
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href="#vacancies"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-colors shadow-sm"
                >
                  {t('airlines.careers')} ↓
                </a>
                <a
                  href="#domestic-routes"
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-sm transition-colors border border-slate-700"
                >
                  {t('airlines.domesticHubs')} ↓
                </a>
              </div>
            </div>

            {/* Airline Key Figures */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 pt-8 border-t border-slate-800">
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-2xl font-bold text-emerald-400">136</span>
                <span className="text-xs font-semibold text-white block mt-0.5">International Hubs</span>
                <span className="text-[10px] text-slate-400">Europe, Americas, Asia, Middle East</span>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-2xl font-bold text-emerald-400">23</span>
                <span className="text-xs font-semibold text-white block mt-0.5">Domestic Airports</span>
                <span className="text-[10px] text-slate-400">Daily flights to all historic circuits</span>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-2xl font-bold text-emerald-400">152 Fleet</span>
                <span className="text-xs font-semibold text-white block mt-0.5">Modern Aircraft</span>
                <span className="text-[10px] text-slate-400">A350-1000, B787 Dreamliner, B777</span>
              </div>
              <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
                <span className="text-2xl font-bold text-emerald-400">7 Consecutive</span>
                <span className="text-xs font-semibold text-white block mt-0.5">Skytrax Best in Africa</span>
                <span className="text-[10px] text-slate-400">Cloud Nine Business &amp; Economy</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Free Transit & Stopover at Skylight Hotel ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-gradient-to-r from-teal-900 via-slate-900 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 border border-emerald-500/20 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              <div className="lg:col-span-2">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase mb-2 inline-block">
                  Complimentary Traveler Privilege
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  {ETHIOPIAN_AIRLINES_DATA.stopoverProgram.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                  {ETHIOPIAN_AIRLINES_DATA.stopoverProgram.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {ETHIOPIAN_AIRLINES_DATA.stopoverProgram.includes.map((inc, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-slate-300">
                      <span className="text-emerald-400 font-bold">✓</span>
                      <span>{inc}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/10 text-center">
                <div className="text-3xl mb-2">🏨</div>
                <h4 className="font-bold text-white text-base">Ethiopian Skylight Hotel</h4>
                <p className="text-xs text-slate-300 mt-1 mb-4">
                  Africa’s largest luxury hotel, 5 minutes from Bole Terminal with 1,024 rooms &amp; 8 restaurants.
                </p>
                <ExternalActionLink
                  href="https://www.ethiopianskylighthotel.com/"
                  reason="official_page"
                  venueName="Ethiopian Skylight Hotel Official Portal"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors inline-block cursor-pointer shadow-sm"
                >
                  Visit Skylight Hotel ↗
                </ExternalActionLink>
              </div>
            </div>
          </div>
        </section>

        {/* ── Domestic Tourist Flight Gateways ── */}
        <section id="domestic-routes" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {t('airlines.domesticHubs')}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                Daily scheduled domestic flights from Bole International Hub (ADD) connecting Ethiopia&apos;s historic routes.
              </p>
            </div>
            <Link
              href="/tourism"
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              {t('nav.tourism')} →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ETHIOPIAN_AIRLINES_DATA.domesticDestinations.map((dest) => (
              <div
                key={dest.code}
                className="bg-white dark:bg-[#161b22] rounded-2xl p-4 border-2 border-slate-200 dark:border-gray-800 shadow-sm hover:border-emerald-500 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-extrabold text-slate-900 dark:text-white text-base">{dest.city}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-slate-200 font-mono text-xs font-bold border border-slate-200 dark:border-gray-700">
                      {dest.code}
                    </span>
                  </div>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold block mb-1">
                    {dest.airport} · {dest.region}
                  </span>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-normal mb-3 font-normal">
                    <strong className="text-slate-900 dark:text-white">Gateway for: </strong>{dest.touristGatewayFor}
                  </p>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>✈️  {dest.flightFrequency}</span>
                  <ExternalActionLink
                    href="https://www.ethiopianairlines.com/"
                    reason="booking"
                    venueName={`Ethiopian Airlines Domestic Flight to ${dest.city}`}
                    className="text-emerald-700 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                  >
                    Book Flights ↗
                  </ExternalActionLink>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Official Careers & Vacancies Section (From requested URL) ── */}
        <section id="vacancies" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <div className="bg-white dark:bg-[#161b22] rounded-3xl p-6 sm:p-10 border-2 border-slate-200 dark:border-gray-800 shadow-sm transition-colors">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-100 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase">
                    Official Corporate Portal
                  </span>
                  <span className="text-xs text-slate-500">
                    Source: corporate.ethiopianairlines.com/AboutEthiopian/careers/vacancies
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {t('airlines.careers')}
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-2xl">
                  Join Africa&apos;s leading aviation powerhouse. Apply for expat and local opportunities in flight operations,
                  contract administration, maintenance engineering (MRO), and aviation university programs.
                </p>
              </div>

              <ExternalActionLink
                href={ETHIOPIAN_AIRLINES_DATA.careersPortalUrl}
                reason="official_page"
                venueName="Ethiopian Airlines Official Vacancy Portal"
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors whitespace-nowrap shadow-sm cursor-pointer"
              >
                {t('airlines.applyNow')}
              </ExternalActionLink>
            </div>

            {/* Department filters & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap gap-2">
                {departments.map((dep) => (
                  <button
                    key={dep}
                    onClick={() => setSelectedDept(dep)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedDept === dep
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {dep === 'All Departments' ? t('airlines.allDepts') : dep}
                  </button>
                ))}
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('airlines.searchVacancies')}
                  className="w-full sm:w-64 px-3 py-1.5 pl-8 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
              </div>
            </div>

            {/* Vacancy listings (Expandable) */}
            <div className="space-y-4">
              {filteredVacancies.map((vac) => {
                const isExpanded = !!expandedVacancies[vac.id];
                return (
                  <div
                    key={vac.id}
                    className="rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 transition-all duration-300 overflow-hidden flex flex-col"
                  >
                    {/* Top Summary */}
                    <div className="p-5 pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-base text-slate-900">{vac.position}</h4>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                vac.status === 'Urgent'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {vac.status}
                            </span>
                            {vac.isExpatEligible && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                                Expat Eligible
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-500">
                            {vac.department} · {vac.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-4">
                      <button 
                        onClick={() => toggleExpand(vac.id)}
                        className="w-full py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-50 transition-colors flex items-center justify-center"
                      >
                        {isExpanded ? 'Hide Details ▲' : 'View Details ▼'}
                      </button>

                      {/* Expandable Details */}
                      <div className={`transition-all duration-300 overflow-hidden ${isExpanded ? 'max-h-[800px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                        <div className="flex items-center justify-between mb-3 text-xs">
                           <span className="text-slate-600 font-medium">{t('airlines.deadline')} {vac.registrationPeriod}</span>
                           <a
                            href={`mailto:${vac.applicationEmail}?subject=Application for ${vac.position}`}
                            className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            Apply via Email ↗
                          </a>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed mb-3">
                          {vac.summary}
                        </p>

                        <div className="pt-3 border-t border-slate-200/60">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                            Requirements:
                          </span>
                          <ul className="space-y-1.5">
                            {vac.requirements.map((req, idx) => (
                              <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                                <span className="text-emerald-600 font-bold">•</span>
                                <span>{req}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Application instructions box */}
            <div className="mt-8 p-4 rounded-2xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <strong>How to Apply for Positions:</strong>
                <p className="text-slate-600 text-[11px] mt-0.5">
                  Send your CV, passport copy, and educational credentials to{' '}
                  <span className="font-mono font-bold text-emerald-800">{ETHIOPIAN_AIRLINES_DATA.careersEmail}</span>{' '}
                  or register on the official corporate careers page.
                </p>
              </div>
              <ExternalActionLink
                href={ETHIOPIAN_AIRLINES_DATA.careersPortalUrl}
                reason="official_page"
                venueName="Ethiopian Airlines Official Vacancy Portal"
                className="text-xs font-bold text-emerald-800 hover:underline whitespace-nowrap cursor-pointer"
              >
                Official Vacancy Portal ↗
              </ExternalActionLink>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

