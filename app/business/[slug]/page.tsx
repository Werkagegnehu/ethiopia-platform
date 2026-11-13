'use client';

// app/business/[slug]/page.tsx — Place / Stay / Sight Profile Page
// Fully internationalized for English, Amharic (አማርኛ), Afaan Oromoo, and Tigrinya.
// Client component so language context (useLanguage) can be consumed.

import { use } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { SAMPLE_BUSINESSES } from '@/lib/sampleData';
import StarRating from '@/components/ui/StarRating';
import BusinessCard from '@/components/business/BusinessCard';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';

interface Props {
  params: Promise<{ slug: string }>;
}

function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-ET').format(amount);
}

export default function BusinessDetailPage({ params }: Props) {
  const { slug } = use(params);
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const { t, tCity, tCategory, tFacility, tPriceUnit } = useLanguage();

  const business = SAMPLE_BUSINESSES.find((b) => b.slug === slug);

  if (!business) {
    notFound();
  }

  const mainPrice = business.prices[0];
  const relatedPlaces = SAMPLE_BUSINESSES.filter(
    (b) => b.id !== business.id && b.location.city === business.location.city
  ).slice(0, 3);

  const googleTravelSearchUrl = `https://www.google.com/travel/search?q=${encodeURIComponent(
    `${business.name} ${business.location.city} Ethiopia`
  )}`;

  const mapsUrl = business.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${business.name},${business.location.address}`)}`;
  const directionsUrl = business.googleDirectionsUrl || mapsUrl;

  const handleBookClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      openAuthModal({
        reason: 'booking',
        venueName: business.name,
        redirectUrl: `/book?venue=${business.slug}`,
        onSuccess: () => {
          router.push(`/book?venue=${business.slug}`);
        },
      });
    }
  };

  const handleOfficialWebsiteClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault();
      openAuthModal({
        reason: 'official_page',
        venueName: business.name,
        targetUrl: business.website,
        onSuccess: () => {
          if (business.website) {
            window.open(business.website, '_blank', 'noopener,noreferrer');
          }
        },
      });
    }
  };

  const handlePortalClick = (e: React.MouseEvent, url: string, portalName: string) => {
    if (!user) {
      e.preventDefault();
      openAuthModal({
        reason: 'official_page',
        venueName: portalName,
        targetUrl: url,
        onSuccess: () => {
          window.open(url, '_blank', 'noopener,noreferrer');
        },
      });
    }
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-gray-50 dark:bg-[#0d1117] pb-20 transition-colors">

        {/* Breadcrumbs */}
        <div className="bg-white dark:bg-[#161b22] border-b border-gray-200 dark:border-gray-800 py-3 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <Link href="/" className="hover:text-emerald-700 dark:hover:text-emerald-400">{t('detail.home', 'Home')}</Link>
              <span>/</span>
              <Link href={`/cities/${business.location.city.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-emerald-700 dark:hover:text-emerald-400">
                {tCity(business.location.city)}
              </Link>
              <span>/</span>
              <span className="text-slate-900 dark:text-white font-bold truncate">{business.name}</span>
            </nav>
          </div>
        </div>

        {/* Main Content Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

          {/* Header Title Section */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60">
                  {tCategory(business.category.slug) || business.category.name}
                </span>
                {business.hotelStars && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-amber-500 text-slate-950">
                    ★ {business.hotelStars}-{t('detail.stars', 'Star Hotel')}
                  </span>
                )}
                {business.travelType === 'sight' && (
                  <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-teal-600 text-white">
                    🏛️ {t('detail.topSight', 'Top Sight')}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-200 dark:bg-gray-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-gray-700">
                  {tCity(business.location.city)}, Ethiopia
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-2">
                {business.name}
              </h1>

              {/* Rating & Location info */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                {business.rating && (
                  <div className="flex items-center gap-1.5 font-bold text-gray-900">
                    <span className="bg-emerald-600 text-white text-xs px-2 py-0.5 rounded font-mono">
                      {business.rating.toFixed(1)}
                    </span>
                    <StarRating rating={business.rating} size="sm" />
                    <span className="text-gray-500 font-normal text-xs">
                      ({new Intl.NumberFormat('en-US').format(business.reviewCount)} {t('detail.guestReviews', 'Google Travel reviews')})
                    </span>
                  </div>
                )}
                <span>•</span>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-700 hover:underline"
                >
                  <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <span>{business.location.address}</span>
                </a>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={`/book?venue=${business.slug}`}
                onClick={handleBookClick}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                <span>🏨 Book This Venue</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
              <a
                href={googleTravelSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border-2 border-slate-300 dark:border-gray-700 hover:border-slate-400 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                <span>{t('detail.googleTravel', 'View on Google Travel')}</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                <span>{t('detail.googleMaps', 'Open in Google Maps')}</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
              </a>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
              >
                <span>Get Directions</span>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Photo Gallery */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl overflow-hidden mb-10 shadow-sm">
            <div className="md:col-span-2 h-72 sm:h-96 relative bg-gray-200">
              {business.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={business.coverImage}
                  alt={business.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">
                  {business.category.icon}
                </div>
              )}
            </div>
            <div className="hidden md:flex flex-col gap-3 h-96">
              {business.images && business.images[1] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={business.images[1]}
                  alt={`${business.name} interior`}
                  className="w-full h-1/2 object-cover bg-gray-200"
                />
              ) : business.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={business.coverImage}
                  alt={`${business.name} cover`}
                  className="w-full h-1/2 object-cover bg-gray-200"
                />
              ) : (
                <div className="w-full h-1/2 bg-gray-100 flex items-center justify-center text-3xl">
                  {business.category.icon}
                </div>
              )}
              <div className="w-full h-1/2 bg-emerald-950 text-white p-6 flex flex-col justify-between">
                <div>
                  <span className="text-xs text-emerald-300 font-bold uppercase tracking-wider block mb-1">
                    {t('detail.travelContext', 'Ethiopia Travel Context')}
                  </span>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">
                    {business.location.coordinates?.latitude.toFixed(4)}, {business.location.coordinates?.longitude.toFixed(4)}
                  </p>
                </div>
                <div className="text-[10px] text-emerald-200/70 mt-2">
                  <p>Source: {business.sourceName || 'Unverified'}</p>
                  <p>Verification: <span className="uppercase font-bold">{business.verificationStatus}</span></p>
                  {business.lastUpdated && <p>Updated: {new Date(business.lastUpdated).toLocaleDateString()}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left 2 Columns */}
            <div className="lg:col-span-2 space-y-8">

              {/* Highlights */}
              {business.highlights && business.highlights.length > 0 && (
                <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-xs transition-colors">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <span>✨</span> {t('compare.highlights', 'Key Highlights & Features')}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {business.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-medium">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* About / Description */}
              <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-xs transition-colors">
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-3">{t('detail.overview', 'Overview & About')}</h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line mb-4 font-normal">
                  {business.description || business.shortDescription}
                </p>
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-gray-800 font-medium">
                  <span>Ethiopia</span>
                  <span>{business.location.region}</span>
                  <span>{tCity(business.location.city)}</span>
                </div>
              </div>

              {/* Facilities / Amenities */}
              {business.facilities.length > 0 && (
                <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-xs transition-colors">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-4">
                    {t('detail.facilities', 'Amenities & Facilities')}
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {business.facilities.map((f) => (
                      <div
                        key={f.id}
                        className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-bold ${
                          f.available
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-950 dark:text-emerald-200'
                            : 'bg-slate-100 dark:bg-gray-800/50 border-slate-200 dark:border-gray-700 text-slate-400 dark:text-gray-500 line-through'
                        }`}
                      >
                        {f.icon && <span className="text-base">{f.icon}</span>}
                        <span>{tFacility(f.label) || f.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Traveler Reviews */}
              <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-xs transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{t('detail.guestReviews', 'Guest & Traveler Reviews')}</h2>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Google Travel</span>
                </div>
                {business.reviews && business.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {business.reviews.map((r) => (
                      <div key={r.id} className="border-b border-slate-100 dark:border-gray-800 pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">{r.userName}</span>
                          <StarRating rating={r.rating} size="sm" />
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{r.text}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-slate-50 dark:bg-gray-800/60 rounded-xl p-4 text-center border border-slate-200 dark:border-gray-700">
                    <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                      {business.rating?.toFixed(1)} / 5.0
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {new Intl.NumberFormat('en-US').format(business.reviewCount)} {t('card.reviews', 'reviews')}
                    </p>
                  </div>
                )}
              </div>

            </div>

            {/* Right Column: Verified Price */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-sm sticky top-24 transition-colors">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-gray-800 mb-4">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    {t('detail.pricing', 'Verified Rates & Pricing')}
                  </span>
                  <span className="text-[11px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full font-bold border border-emerald-300 dark:border-emerald-800/60">
                    ✓ Google Travel
                  </span>
                </div>

                {mainPrice ? (
                  <div className="mb-6">
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                        {mainPrice.amount != null ? formatPrice(mainPrice.amount) : '—'}
                      </span>
                      <span className="text-base font-bold text-slate-700 dark:text-slate-300">
                        {mainPrice.currency}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5 font-medium">
                      {tPriceUnit(mainPrice.unit)}
                    </span>
                  </div>
                ) : (
                  <div className="mb-6 text-sm text-slate-500 dark:text-slate-400 font-medium">
                    {t('detail.pricing', 'Contact venue directly for current pricing.')}
                  </div>
                )}

                <div className="space-y-2.5 mb-6">
                  {business.website && (
                    <a
                      href={business.website}
                      onClick={handleOfficialWebsiteClick}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <span>🌐</span>
                      <span>{t('detail.website', 'Official Website & Direct Booking')}</span>
                    </a>
                  )}

                  {business.phone && (
                    <a
                      href={`tel:${business.phone}`}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold transition-colors"
                    >
                      <span>📞</span>
                      <span>{t('detail.callNow', 'Call')} {business.phone}</span>
                    </a>
                  )}

                  <a
                    href={googleTravelSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 rounded-xl text-xs font-bold transition-colors"
                  >
                    <span>🔍</span>
                    <span>{t('detail.googleTravel', 'View Rates on Google Travel')}</span>
                  </a>

                  {(business.travelType === 'hotel' || business.category.slug === 'hotels') && business.location.city === 'Addis Ababa' && (
                    <div className="pt-2 border-t border-slate-100 dark:border-gray-800 space-y-1.5">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Compare on Top Portals:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                        <a
                          href="https://www.booking.com/city/et/addis-ababa.html?utm_source=chatgpt.com"
                          onClick={(e) => handlePortalClick(e, 'https://www.booking.com/city/et/addis-ababa.html?utm_source=chatgpt.com', 'Booking.com')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 bg-slate-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-gray-700 rounded-lg text-center transition-colors cursor-pointer"
                        >
                          Booking.com ↗
                        </a>
                        <a
                          href="https://www.tripadvisor.com/Hotels-g293791-Addis_Ababa-Hotels.html?utm_source=chatgpt.com"
                          onClick={(e) => handlePortalClick(e, 'https://www.tripadvisor.com/Hotels-g293791-Addis_Ababa-Hotels.html?utm_source=chatgpt.com', 'TripAdvisor')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 bg-slate-50 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-gray-700 rounded-lg text-center transition-colors cursor-pointer"
                        >
                          TripAdvisor ↗
                        </a>
                      </div>
                    </div>
                  )}

                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full block text-center py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition-colors"
                  >
                    {t('detail.googleMaps', 'Open in Google Maps')}
                  </a>
                </div>

                {/* Location Quick Info */}
                <div className="pt-4 border-t border-slate-100 dark:border-gray-800 text-xs text-slate-600 dark:text-slate-300 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400 font-medium">{t('compare.location', 'City')}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{tCity(business.location.city)}</span>
                  </div>
                  {business.location.subCity && (
                    <div className="flex justify-between">
                      <span className="text-slate-400 font-medium">{t('bizDash.area', 'Sub-City')}</span>
                      <span className="font-bold text-slate-900 dark:text-white">{business.location.subCity}</span>
                    </div>
                  )}
                  {business.location.coordinates && (
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-400 font-medium">GPS</span>
                      <span className="text-slate-800 dark:text-slate-200 font-semibold">
                        {business.location.coordinates.latitude.toFixed(3)}, {business.location.coordinates.longitude.toFixed(3)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Related places */}
          {relatedPlaces.length > 0 && (
            <div className="mt-16 pt-10 border-t border-slate-200 dark:border-gray-800">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-6">
                {t('detail.similarPlaces', 'Similar Places Nearby')} — {tCity(business.location.city)}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedPlaces.map((b) => (
                  <BusinessCard key={b.id} business={b} showCompare />
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </>
  );
}
