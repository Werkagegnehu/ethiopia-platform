'use client';

// components/business/BusinessCard.tsx
// Reusable card used across search results, category pages, and featured sections.
// Styled with Google Travel aesthetics and full multi-language support (Amharic, etc.)

import Link from 'next/link';
import type { Business } from '@/types';
import StarRating from '@/components/ui/StarRating';
import Badge from '@/components/ui/Badge';
import { useLanguage } from '@/context/LanguageContext';

interface BusinessCardProps {
  business: Business;
  /** Show a compare checkbox / Google Travel link */
  showCompare?: boolean;
}

/** Format ETB price with comma thousands separator */
function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-ET').format(amount);
}

export default function BusinessCard({ business, showCompare = false }: BusinessCardProps) {
  const { t, tCity, tCategory, tFacility, tPriceUnit } = useLanguage();
  const mainPrice = business.prices?.[0];
  const availableFacilities = (business.facilities ?? []).filter((f) => f.available).slice(0, 4);
  const isPending = business.verificationStatus === 'pending' || business.verificationStatus === 'unverified';
  const mapsUrl = business.googleMapsUrl;

  const localizedCity = tCity(business.location.city);
  const localizedCat = tCategory(business.category.slug) || business.category.name;
  const cardImage = business.coverImage || (business.images && business.images.length > 0 ? business.images[0] : null);

  return (
    <article className="group bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 shadow-xs hover:shadow-xl hover:-translate-y-1 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all duration-300 overflow-hidden flex flex-col">

      {/* ── Image & Overlay Badges ──────────────────────────── */}
      <div className="relative h-48 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-gray-800 dark:to-gray-900 flex-shrink-0 overflow-hidden">
        {cardImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cardImage}
            alt={business.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-1">
            <span className="text-4xl">{business.category.icon}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold">{localizedCat}</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

        {/* Badges top-left */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
          {business.hotelStars && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-black bg-amber-500 text-white shadow-xs">
              ★ {business.hotelStars} {t('card.stars', 'Star')}
            </span>
          )}
          {business.travelType === 'sight' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-600 text-white shadow-xs">
              🏛️ {t('card.landmark', 'Landmark')}
            </span>
          )}
          {business.isVerified && (
            <Badge variant="verified">✓ {t('card.verified', 'Verified')}</Badge>
          )}
          {business.isFeatured && (
            <Badge variant="default">⭐ {t('card.popular', 'Popular')}</Badge>
          )}
        </div>

        {/* Price top-right (Google Travel style pricing pill) */}
        {mainPrice && mainPrice.amount != null && (
          <div className="absolute top-3 right-3 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md rounded-xl px-2.5 py-1 shadow-md border border-white/60 dark:border-gray-700">
            <div className="text-right">
              <span className="text-sm font-black text-slate-950 dark:text-white">
                {formatPrice(mainPrice.amount)} {mainPrice.currency}
              </span>
              <span className="block text-[10px] font-bold text-slate-600 dark:text-slate-300 leading-tight">
                {tPriceUnit(mainPrice.unit)}
              </span>
            </div>
          </div>
        )}

        {/* Location pill bottom-left */}
        <div className="absolute bottom-2.5 left-3 text-white text-xs font-bold drop-shadow-sm flex items-center gap-1">
          <svg className="w-3.5 h-3.5 text-emerald-300 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
          </svg>
          <span className="truncate max-w-[200px]">
            {business.location.subCity || business.location.area
              ? `${business.location.subCity || business.location.area}, ${localizedCity}`
              : localizedCity}
          </span>
        </div>
      </div>

      {/* ── Content ──────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 p-4">

        {/* Category & Data status */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-black text-emerald-800 dark:text-emerald-400 tracking-wider uppercase">
            {localizedCat}
          </span>
          {isPending ? (
            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold">⏳ Pending review</span>
          ) : (
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-black">✓ Verified</span>
          )}
        </div>

        {/* Name */}
        <h3 className="font-extrabold text-slate-950 dark:text-white text-base leading-snug mb-1.5 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
          <Link href={`/business/${business.slug}`}>
            {business.name}
          </Link>
        </h3>

        {/* Rating (Google Travel style) */}
        {business.rating !== undefined && (
          <div className="flex items-center gap-2 mb-2.5">
            <div className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-md text-xs font-black text-emerald-950 dark:text-emerald-300">
              <span>{business.rating.toFixed(1)}</span>
              <StarRating rating={business.rating} size="sm" />
            </div>
            <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
              ({new Intl.NumberFormat('en-US').format(business.reviewCount)} {t('card.reviews', 'reviews')})
            </span>
          </div>
        )}

        {/* Short Description */}
        {business.shortDescription && (
          <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed mb-3 font-medium">
            {business.shortDescription}
          </p>
        )}

        {/* Highlights / Facilities */}
        {availableFacilities.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {availableFacilities.map((f) => (
              <span
                key={f.id}
                className="inline-flex items-center gap-1 text-[11px] bg-slate-100 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 text-slate-800 dark:text-slate-200 rounded-md px-2 py-0.5 font-bold"
              >
                {f.icon && <span className="text-xs">{f.icon}</span>}
                {tFacility(f.label)}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto pt-2 border-t border-slate-200 dark:border-gray-800 flex gap-2 items-center">
          <Link
            href={`/business/${business.slug}`}
            className="flex-1 text-center px-3 py-2 text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-xs"
          >
            {t('card.viewDetails', 'View Details')}
          </Link>
          {showCompare && mapsUrl && (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 border-2 border-slate-300 dark:border-gray-700 hover:border-emerald-500 hover:text-emerald-700 dark:hover:text-emerald-400 rounded-xl transition-colors inline-flex items-center gap-1 cursor-pointer"
              title="View on Google Maps"
            >
              📍
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
