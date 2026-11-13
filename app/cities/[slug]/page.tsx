'use client';

// app/cities/[slug]/page.tsx — City destination page
// Fully internationalized for English, Amharic (አማርኛ), Afaan Oromoo, and Tigrinya.
// Client component so language context (useLanguage) can be consumed.

import { use } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import ExternalActionLink from '@/components/common/ExternalActionLink';
import { SAMPLE_CITIES, ADDIS_ABABA_HOTEL_AGGREGATORS, JIMMA_HOTEL_AGGREGATORS, HAWASSA_HOTEL_AGGREGATORS, ADAMA_HOTEL_AGGREGATORS, BAHIR_DAR_HOTEL_AGGREGATORS, DIRE_DAWA_HOTEL_AGGREGATORS, MEKELLE_HOTEL_AGGREGATORS, GONDAR_HOTEL_AGGREGATORS, DESSIE_HOTEL_AGGREGATORS, HARAR_HOTEL_AGGREGATORS, SHASHEMENE_HOTEL_AGGREGATORS, ARBA_MINCH_HOTEL_AGGREGATORS, DILLA_HOTEL_AGGREGATORS, WOLAITA_HOTEL_AGGREGATORS, NEKEMTE_HOTEL_AGGREGATORS, JIGJIGA_HOTEL_AGGREGATORS, DEBRE_MARKOS_HOTEL_AGGREGATORS, DEBRE_BIRHAN_HOTEL_AGGREGATORS, BISHOFTU_HOTEL_AGGREGATORS, ASSOSA_HOTEL_AGGREGATORS } from '@/lib/sampleData';
import { getBusinessesByCitySlug } from '@/lib/businessData';
import BusinessCard from '@/components/business/BusinessCard';
import { useLanguage } from '@/context/LanguageContext';
import AddisAbabaDirectoryHub from '@/components/cities/AddisAbabaDirectoryHub';
import JimmaDirectoryHub from '@/components/cities/JimmaDirectoryHub';
import HawassaDirectoryHub from '@/components/cities/HawassaDirectoryHub';
import AdamaDirectoryHub from '@/components/cities/AdamaDirectoryHub';
import BahirDarDirectoryHub from '@/components/cities/BahirDarDirectoryHub';
import DireDawaDirectoryHub from '@/components/cities/DireDawaDirectoryHub';
import MekelleDirectoryHub from '@/components/cities/MekelleDirectoryHub';
import GondarDirectoryHub from '@/components/cities/GondarDirectoryHub';
import DessieDirectoryHub from '@/components/cities/DessieDirectoryHub';
import HararDirectoryHub from '@/components/cities/HararDirectoryHub';
import ShashemeneDirectoryHub from '@/components/cities/ShashemeneDirectoryHub';
import ArbaMinchDirectoryHub from '@/components/cities/ArbaMinchDirectoryHub';
import DillaDirectoryHub from '@/components/cities/DillaDirectoryHub';
import WolaitaDirectoryHub from '@/components/cities/WolaitaDirectoryHub';
import NekemteDirectoryHub from '@/components/cities/NekemteDirectoryHub';
import JigjigaDirectoryHub from '@/components/cities/JigjigaDirectoryHub';
import DebreMarkosDirectoryHub from '@/components/cities/DebreMarkosDirectoryHub';
import DebreBirhanDirectoryHub from '@/components/cities/DebreBirhanDirectoryHub';
import BishoftuDirectoryHub from '@/components/cities/BishoftuDirectoryHub';
import AssosaDirectoryHub from '@/components/cities/AssosaDirectoryHub';

interface Props {
  params: Promise<{ slug: string }>;
}

export default function CityPage({ params }: Props) {
  const { slug } = use(params);
  const { t, tCity } = useLanguage();

  const resolvedSlug =
    (slug === 'shashemene' || slug === 'shashamane') ? 'shashamane' :
    (slug === 'sodo' || slug === 'wolayita-soddo' || slug === 'wolaita-soddo') ? 'wolaita-sodo' :
    (slug === 'naqamtee' || slug === 'naqamte' || slug === 'nekemt') ? 'nekemte' :
    (slug === 'jigjiga' || slug === 'jijiga') ? 'jijiga' :
    (slug === 'debre-marqos' || slug === 'debremarkos' || slug === 'debre-markos') ? 'debre-markos' :
    (slug === 'debre-berhan' || slug === 'debreberhan' || slug === 'debrebirhan' || slug === 'debre-birhan') ? 'debre-birhan' :
    (slug === 'bishoftu' || slug === 'bishooftuu' || slug === 'debre-zeit' || slug === 'debrezeit' || slug === 'debre zeit') ? 'bishoftu' :
    (slug === 'assosa' || slug === 'asosa') ? 'assosa' :
    slug;
  const city = SAMPLE_CITIES.find((c) => c.slug === slug || c.slug === resolvedSlug);

  if (!city) {
    return (
      <>
        <Header />
        <main className="flex-1 max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('search.noResults', 'City Not Found')}</h1>
          <p className="text-gray-500 mb-6">{t('featured.noResultsSub', "We couldn't find destination listings for this city yet.")}</p>
          <Link href="/cities" className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-semibold">
            {t('cities.allCities', 'Browse All Ethiopian Cities')}
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  // Fetch verified businesses for this city
  const cityPlaces = getBusinessesByCitySlug(resolvedSlug);

  const hotels = cityPlaces.filter((b) => b.travelType === 'hotel' || b.category.slug === 'hotels');
  const sights = cityPlaces.filter((b) => b.travelType === 'sight' || b.travelType === 'nature' || b.travelType === 'cultural');
  const dining = cityPlaces.filter((b) => b.travelType === 'restaurant' || b.category.slug === 'restaurants');
  const institutions = cityPlaces.filter((b) =>
    ['education', 'finance', 'entertainment', 'transport', 'realestate', 'healthcare'].includes(b.category.slug)
  );

  const localCityName = tCity(city.name) || city.name;
  const hasListings = cityPlaces.length > 0;

  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 dark:bg-[#0d1117] pb-20 transition-colors">

        {/* Hero Banner */}
        <section className="relative h-80 sm:h-96 bg-gray-900 overflow-hidden flex items-end">
          {city.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={city.image}
              alt={localCityName}
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/40 to-transparent" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full text-white">
            <nav className="flex items-center gap-2 text-xs text-emerald-300 font-medium mb-3">
              <Link href="/" className="hover:underline">{t('detail.home', 'Home')}</Link>
              <span>/</span>
              <Link href="/cities" className="hover:underline">{t('cities.allCities', 'Cities')}</Link>
              <span>/</span>
              <span className="text-white/80">{localCityName}</span>
            </nav>

            <span className="inline-block px-3 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-bold uppercase tracking-wider mb-2">
              {city.region} · Ethiopia
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-3">
              {localCityName}
            </h1>
            <p className="max-w-2xl text-white/85 text-sm sm:text-base leading-relaxed">
              {city.description}
            </p>
          </div>
        </section>

        {/* Quick Travel Stats Bar */}
        <section className="bg-white dark:bg-[#161b22] border-b border-gray-200 dark:border-gray-800 py-4 shadow-xs transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-6 text-sm">
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">{t('featured.tabHotels', 'Hotels & Resorts')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{hotels.length} {t('cities.places', 'places')}</span>
              </div>
              <div className="h-8 w-px bg-gray-200 dark:bg-gray-800" />
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">{t('featured.tabSights', 'Sights & Heritage')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{sights.length} {t('cities.places', 'places')}</span>
              </div>
              <div className="h-8 w-px bg-gray-200 dark:bg-gray-800" />
              <div>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">{t('featured.tabDining', 'Dining & Coffee')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{dining.length} {t('cities.places', 'places')}</span>
              </div>
              {slug === 'addis-ababa' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-indigo-700">10 Sectors · 45+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'jimma' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-emerald-700">12 Sectors · 80+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'hawassa' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-cyan-700">12 Sectors · 100+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'adama' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-amber-600">13 Sectors · 80+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'bahir-dar' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-teal-700">13 Sectors · 80+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'dire-dawa' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-amber-600">13 Sectors · 80+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'mekelle' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Academic Hub</span>
                    <span className="font-bold text-amber-600">13 Sectors · 80+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'gondar' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Tourism Hub</span>
                    <span className="font-bold text-amber-600">13 Sectors · 80+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'dessie' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-emerald-700">13 Sectors · 165+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'harar' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">UNESCO World Heritage Hub</span>
                    <span className="font-bold text-amber-600">13 Sectors · 185+ Live Queries</span>
                  </div>
                </>
              )}
              {(slug === 'shashamane' || slug === 'shashemene') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Commercial Hub</span>
                    <span className="font-bold text-emerald-700">13 Sectors · 170+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'arba-minch' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Civic & Nature Safari Hub</span>
                    <span className="font-bold text-cyan-700">13 Sectors · 180+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'dilla' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">UNESCO Heritage & Coffee Hub</span>
                    <span className="font-bold text-emerald-700">13 Sectors · 165+ Live Queries</span>
                  </div>
                </>
              )}
              {slug === 'wolaita-sodo' && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Mount Damota & Kawo Tona Hub</span>
                    <span className="font-bold text-emerald-700">13 Sectors · 170+ Live Queries</span>
                  </div>
                </>
              )}
              {(slug === 'nekemte' || slug === 'naqamtee') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Kumsa Moroda & Wollega Hub</span>
                    <span className="font-bold text-amber-700">13 Sectors · 165+ Live Queries</span>
                  </div>
                </>
              )}
              {(slug === 'jijiga' || slug === 'jigjiga') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Karamara & Somali Region Hub</span>
                    <span className="font-bold text-amber-700">13 Sectors · 170+ Live Queries</span>
                  </div>
                </>
              )}
              {(slug === 'debre-markos' || slug === 'debre-marqos' || slug === 'debremarkos') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Choke Mountains & Gojjam Hub</span>
                    <span className="font-bold text-amber-700">13 Sectors · 175+ Live Queries</span>
                  </div>
                </>
              )}
              {(slug === 'debre-birhan' || slug === 'debre-berhan' || slug === 'debreberhan' || slug === 'debrebirhan') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Emperor Zara Yaqob Heritage</span>
                    <span className="font-bold text-indigo-700">13 Sectors · 165+ Live Queries</span>
                  </div>
                </>
              )}
              {(resolvedSlug === 'bishoftu') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">7 Volcanic Crater Lakes</span>
                    <span className="font-bold text-teal-700">13 Sectors · 180+ Live Queries</span>
                  </div>
                </>
              )}
              {(resolvedSlug === 'assosa') && (
                <>
                  <div className="h-8 w-px bg-gray-200" />
                  <div>
                    <span className="text-xs text-gray-500 block">Bamboo & Blue Nile Capital</span>
                    <span className="font-bold text-emerald-700">13 Sectors · 140+ Live Queries</span>
                  </div>
                </>
              )}
            </div>

            <div className="inline-flex items-center gap-2 text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60 font-bold">
              <span>✓</span>
              <span>{t('featured.googleBadge', 'Around Ethiopia — Verified Listings')}</span>
            </div>
          </div>
        </section>

        {/* Listings in this city */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">

          {hasListings ? (
            <div className="space-y-12">
              {hotels.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        🏨 {t('featured.tabHotels', 'Hotels & Resorts')} — {localCityName}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
                        {t('compareSec.facTitle', 'Accommodation options — contact each hotel for current rates.')}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hotels.map((b) => (
                      <BusinessCard key={b.id} business={b} showCompare />
                    ))}
                  </div>

                  {/* Hotel Meta-Search & Aggregators for Addis Ababa */}
                  {slug === 'addis-ababa' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-800/40">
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Jimma */}
                  {slug === 'jimma' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Jimma
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury suites, central business accommodations, or eco-friendly resorts? Compare real-time prices, verified guest reviews, satellite locations, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {JIMMA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Hawassa */}
                  {slug === 'hawassa' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-cyan-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-cyan-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Hawassa
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury lakefront resorts, executive suites, or boutique pensions? Compare real-time prices, verified guest reviews, satellite lakeside locations, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {HAWASSA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-cyan-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-cyan-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Adama */}
                  {slug === 'adama' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Adama
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury hillside resorts, executive conference suites, or cozy guest houses? Compare real-time prices, verified guest reviews, satellite district locations, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {ADAMA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Bahir Dar */}
                  {slug === 'bahir-dar' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-teal-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Bahir Dar
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury lakefront resorts along Lake Tana, traditional thatched eco-lodges, or city center suites? Compare real-time prices, verified guest reviews, satellite lakeside locations, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {BAHIR_DAR_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-400/20 text-teal-300 border border-teal-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-teal-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-teal-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-teal-500 hover:bg-teal-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Dire Dawa */}
                  {slug === 'dire-dawa' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Dire Dawa
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury suites, historic heritage hotels, or business stays in Dire Dawa? Compare real-time prices, verified guest reviews, district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {DIRE_DAWA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Mekelle */}
                  {slug === 'mekelle' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Mekelle
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury suites, historic castle lodging, or central business stays in Mekelle? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {MEKELLE_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Gondar */}
                  {slug === 'gondar' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Gondar
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for imperial castle panoramas, boutique mountain lodges, or central heritage stays in Gondar? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {GONDAR_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Dessie */}
                  {slug === 'dessie' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Dessie
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury suites, mountain-view balconies, or central business stays in Dessie? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {DESSIE_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Harar */}
                  {slug === 'harar' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          UNESCO Citadel Accommodations & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Harar
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for traditional Harari cultural courtyard guesthouses inside Jugol, panoramic heritage hotels, or modern business stays? Compare real-time prices, verified guest reviews, satellite old town maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {HARAR_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Arba Minch */}
                  {slug === 'arba-minch' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-teal-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Twin Lakes Lodging & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Arba Minch
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for luxury infinity pool resorts overlooking Lake Abaya and Lake Chamo, traditional thatched Dorze bamboo lodges, or downtown Shecha stays? Compare real-time prices, verified guest reviews, satellite ridge maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {ARBA_MINCH_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-cyan-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-cyan-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-cyan-500 hover:bg-cyan-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {(slug === 'shashamane' || slug === 'shashemene') && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Official Travel Portals & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Shashemene
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury suites, roadside highway lodges, or peaceful garden retreats in Shashemene? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {SHASHEMENE_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Dilla */}
                  {slug === 'dilla' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Gedeo Agroforestry Lodging & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Dilla
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier multi-storey city suites, lush coffee-forested eco-lodges, or highway transit rest stops in Dilla? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {DILLA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Wolaita Sodo */}
                  {slug === 'wolaita-sodo' && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Mount Damota Foothills Lodging & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Wolaita Sodo
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury mountain view resorts, vibrant city center business hotels, or leisure garden bungalows in Wolaita Sodo? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {WOLAITA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Nekemte */}
                  {(slug === 'nekemte' || slug === 'naqamtee') && (
                    <div className="mt-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Wollega Highland Lodging & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Nekemte (Naqamtee)
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier international highway hotels, scenic resort retreats, university guest accommodations, or budget pensions in Nekemte? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {NEKEMTE_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Jigjiga */}
                  {(slug === 'jijiga' || slug === 'jigjiga') && (
                    <div className="mt-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Somali Region Lodging & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Jigjiga (Jijiga)
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier garden oasis resorts, modern business hotels, or secure traveler lodges in Jigjiga? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {JIGJIGA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Debre Markos */}
                  {(slug === 'debre-markos' || slug === 'debre-marqos' || slug === 'debremarkos') && (
                    <div className="mt-8 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-amber-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Choke Watershed & Gojjam Highland Lodging
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Debre Markos
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier full-service city hotels, sustainable mountain ecovillages in the Choke ranges, or convenient highway stopover lodges in Debre Markos? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {DEBRE_MARKOS_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-amber-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-amber-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Debre Birhan */}
                  {(slug === 'debre-birhan' || slug === 'debre-berhan' || slug === 'debreberhan' || slug === 'debrebirhan') && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-indigo-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Highland Mountain Stays & Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Debre Birhan
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier luxury mountain resorts like Haile Resort, central business hotels like Getva and Ethio Bernos, or scenic escarpment lodges? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                        {DEBRE_BIRHAN_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-400/20 text-indigo-300 border border-indigo-400/30">
                                  {agg.badge}
                                </span>
                              </div>
                              <h4 className="text-lg font-bold text-white mb-1">{agg.name}</h4>
                              <span className="text-xs font-semibold text-cyan-400 block mb-2">{agg.hotelCount}</span>
                              <p className="text-xs text-gray-300 leading-relaxed mb-4">{agg.description}</p>
                              <ul className="text-[11px] text-gray-300 space-y-1.5 mb-5">
                                {agg.features.map((f, idx) => (
                                  <li key={idx} className="flex items-center gap-1.5">
                                    <span className="text-cyan-400 text-xs">✓</span>
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Bishoftu */}
                  {(slug === 'bishoftu' || slug === 'bishooftuu' || slug === 'debre-zeit' || slug === 'debrezeit' || slug === 'debre zeit') && (
                    <div className="mt-8 bg-gradient-to-br from-slate-900 via-teal-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-teal-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Crater Lake Lodging & Global Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Bishoftu (Debre Zeit)
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for world-famous crater lake retreats like Kuriftu, Babogaya, Adulala, or Asham Africa, water park resort suites, or lakeside family pensions? Compare real-time rates, verified guest reviews, satellite district maps, and amenities across verified booking platforms:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {BISHOFTU_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 border border-cyan-400/30">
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-teal-500 hover:bg-teal-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hotel Meta-Search & Aggregators for Assosa */}
                  {(resolvedSlug === 'assosa') && (
                    <div className="mt-8 bg-gradient-to-br from-stone-900 via-emerald-950 to-stone-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-emerald-800/40">
                      <div className="max-w-3xl mb-6">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold uppercase tracking-wider mb-2">
                          Benishangul-Gumuz Lodging & Verified Booking Networks
                        </span>
                        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                          Websites & Portals Listing Hotels in Assosa (Asosa)
                        </h3>
                        <p className="text-sm text-gray-300 mt-1 leading-relaxed">
                          Looking for premier full-service executive hotels like Akeza, bamboo eco-lodges, mango garden retreats, or central town accommodations in Assosa? Compare real-time prices, verified guest reviews, satellite district maps, and amenities across verified travel networks:
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {ASSOSA_HOTEL_AGGREGATORS.map((agg) => (
                          <div
                            key={agg.id}
                            className="bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <span className="text-3xl">{agg.logo || '🏨'}</span>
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
                            <ExternalActionLink
                              href={agg.url}
                              reason="official_page"
                              venueName={`${agg.name} (${city.name})`}
                              className="w-full text-center py-2.5 px-4 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <span>Explore on {agg.name}</span>
                              <span>→</span>
                            </ExternalActionLink>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {sights.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        🏛️ {t('featured.tabSights', 'Top Sights & Attractions')} — {localCityName}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
                        {t('guide.heritage', 'UNESCO landmarks, nature reserves, and cultural experiences.')}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sights.map((b) => (
                      <BusinessCard key={b.id} business={b} showCompare />
                    ))}
                  </div>
                </div>
              )}

              {dining.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        🍽️ {t('featured.tabDining', 'Dining & Traditional Coffee')} — {localCityName}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
                        {t('ai.guide.tip5', 'Authentic Habesha culinary delights and specialty coffee houses.')}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {dining.map((b) => (
                      <BusinessCard key={b.id} business={b} showCompare />
                    ))}
                  </div>
                </div>
              )}

              {institutions.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                        🏛️ Landmark Institutions, Financial Towers & Entertainment — {localCityName}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">
                        National universities, commercial bank headquarters, family shopping malls, and mobility hubs.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {institutions.map((b) => (
                      <BusinessCard key={b.id} business={b} showCompare />
                    ))}
                  </div>
                </div>
              )}

              {/* Addis Ababa Comprehensive Directory Hub (6 Civic Portals + 10 Sectors + 45+ Google Maps Searches) */}
              {slug === 'addis-ababa' && <AddisAbabaDirectoryHub />}

              {/* Jimma Comprehensive Directory Hub (7 Civic Portals + 12 Sectors + 80+ Google Maps Searches) */}
              {slug === 'jimma' && <JimmaDirectoryHub />}

              {/* Hawassa Comprehensive Directory Hub (8 Civic Portals + 12 Sectors + 100+ Google Maps Searches) */}
              {slug === 'hawassa' && <HawassaDirectoryHub />}

              {/* Adama Comprehensive Directory Hub (9 Civic Portals + 13 Sectors + 80+ Google Maps Searches) */}
              {slug === 'adama' && <AdamaDirectoryHub />}

              {/* Bahir Dar Comprehensive Directory Hub (12 Civic Portals + 13 Sectors + 80+ Google Maps Searches) */}
              {slug === 'bahir-dar' && <BahirDarDirectoryHub />}

              {/* Dire Dawa Comprehensive Directory Hub (11 Civic Portals + 13 Sectors + 80+ Google Maps Searches) */}
              {slug === 'dire-dawa' && <DireDawaDirectoryHub />}

              {/* Mekelle Comprehensive Directory Hub (16 Civic Portals + 13 Sectors + 80+ Google Maps Searches) */}
              {slug === 'mekelle' && <MekelleDirectoryHub />}

              {/* Gondar Comprehensive Directory Hub (10 Civic Portals + 13 Sectors + 80+ Google Maps Searches) */}
              {slug === 'gondar' && <GondarDirectoryHub />}

              {/* Dessie Comprehensive Directory Hub (12 Civic Portals + 13 Sectors + 165+ Google Maps Searches) */}
              {slug === 'dessie' && <DessieDirectoryHub />}

              {/* Harar Comprehensive Directory Hub (16 Civic Portals + 13 Sectors + 185+ Google Maps Searches) */}
              {slug === 'harar' && <HararDirectoryHub />}

              {/* Shashemene Comprehensive Directory Hub (14 Civic Portals + 13 Sectors + 170+ Google Maps Searches) */}
              {(slug === 'shashamane' || slug === 'shashemene') && <ShashemeneDirectoryHub />}

              {/* Arba Minch Comprehensive Directory Hub (11 Civic Portals + 13 Sectors + 180+ Google Maps Searches) */}
              {slug === 'arba-minch' && <ArbaMinchDirectoryHub />}

              {/* Dilla Comprehensive Directory Hub (17 Civic Portals + 13 Sectors + 165+ Google Maps Searches) */}
              {slug === 'dilla' && <DillaDirectoryHub />}

              {/* Wolaita Sodo Comprehensive Directory Hub (12 Civic Portals + 13 Sectors + 170+ Google Maps Searches) */}
              {slug === 'wolaita-sodo' && <WolaitaDirectoryHub />}

              {/* Nekemte Comprehensive Directory Hub (9 Civic Portals + 13 Sectors + 165+ Google Maps Searches) */}
              {(slug === 'nekemte' || slug === 'naqamtee') && <NekemteDirectoryHub />}

              {/* Jigjiga Comprehensive Directory Hub (12 Civic Portals + 13 Sectors + 170+ Google Maps Searches) */}
              {(slug === 'jijiga' || slug === 'jigjiga') && <JigjigaDirectoryHub />}

              {/* Debre Markos Comprehensive Directory Hub (10 Civic Portals + 13 Sectors + 175+ Google Maps Searches) */}
              {(slug === 'debre-markos' || slug === 'debre-marqos' || slug === 'debremarkos') && <DebreMarkosDirectoryHub />}

              {/* Debre Birhan Comprehensive Directory Hub (6 Civic Portals + 13 Sectors + 165+ Google Maps Searches) */}
              {(slug === 'debre-birhan' || slug === 'debre-berhan' || slug === 'debreberhan' || slug === 'debrebirhan') && <DebreBirhanDirectoryHub />}

              {/* Bishoftu Comprehensive Directory Hub (19 Civic Portals + 13 Sectors + 180+ Google Maps Searches) */}
              {(slug === 'bishoftu' || slug === 'bishooftuu' || slug === 'debre-zeit' || slug === 'debrezeit' || slug === 'debre zeit') && <BishoftuDirectoryHub />}

              {/* Assosa Comprehensive Directory Hub (11 Civic Portals + 13 Sectors + 140+ Google Maps Searches) */}
              {(slug === 'assosa' || slug === 'asosa' || resolvedSlug === 'assosa') && <AssosaDirectoryHub />}
            </div>
          ) : (
            /* Empty state — city exists but no verified listings yet */
            <div className="bg-white dark:bg-[#161b22] rounded-2xl border border-gray-200 dark:border-gray-800 p-12 text-center my-8 shadow-xs">
              <span className="text-5xl block mb-3">📍</span>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
                {localCityName} — {t('nearby.mapBadge', 'Listings Coming Soon')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-4 font-medium">
                {t('guide.noPlaces', 'We are actively building verified Ethiopian listings for this city. Check back soon.')}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-500 max-w-sm mx-auto mb-6">
                Are you a business owner in {localCityName}? Register your business and reach travelers.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/register" className="inline-block px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 shadow-xs">
                  Register a Business
                </Link>
                <Link href="/cities" className="inline-block px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-slate-800 dark:text-slate-200 rounded-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700 shadow-xs">
                  {t('cities.explore', 'Explore Other Cities')}
                </Link>
              </div>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </>
  );
}
