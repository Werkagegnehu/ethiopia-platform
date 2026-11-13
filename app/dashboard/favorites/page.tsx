'use client';

// app/dashboard/favorites/page.tsx — Traveler Saved Favorites

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { SAMPLE_BUSINESSES } from '@/lib/sampleData';

export default function FavoritesPage() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const fetchFavorites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/user/favorites');
      const data = await res.json();
      setFavoriteIds(data.favorites || []);
    } catch {} finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const removeFavorite = async (id: string) => {
    try {
      await fetch('/api/user/favorites', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ placeId: id }),
      });
      setFavoriteIds((prev) => prev.filter((item) => item !== id));
    } catch {}
  };

  // Resolve details from sample data or provide fallback
  const resolvedPlaces = favoriteIds.map((id) => {
    const found = SAMPLE_BUSINESSES.find((b) => b.id === id || b.slug === id);
    if (found) {
      return {
        id,
        name: found.name,
        slug: found.slug,
        category: found.category?.name || 'Local Destination',
        cityName: found.location?.city || 'Ethiopia',
        rating: found.rating || 4.5,
        reviewCount: found.reviewCount || 10,
        image: found.coverImage || found.images?.[0] || '/images/places/default.jpg',
        phone: found.phone,
      };
    }
    return {
      id,
      name: `Saved Place (${id.slice(0, 12)})`,
      slug: id,
      category: 'Saved Destination',
      cityName: 'Ethiopia',
      rating: 4.5,
      reviewCount: 0,
      image: '/images/places/default.jpg',
      phone: undefined,
    };
  });

  const filteredPlaces = filterCategory === 'all'
    ? resolvedPlaces
    : resolvedPlaces.filter((p) => p.category.toLowerCase().includes(filterCategory.toLowerCase()));

  const uniqueCategories = Array.from(new Set(resolvedPlaces.map((p) => p.category)));

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Saved Favorites</h1>
          <p className="text-sm text-gray-500 mt-1">
            Quickly access your bookmarked hotels, dining spots, and cultural sites across Ethiopia.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/search"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            Explore More Places →
          </Link>
        </div>
      </div>

      {/* Filter bar */}
      {resolvedPlaces.length > 0 && uniqueCategories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setFilterCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              filterCategory === 'all'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            All Categories ({resolvedPlaces.length})
          </button>
          {uniqueCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                filterCategory === cat
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : resolvedPlaces.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm max-w-lg mx-auto">
          <span className="text-4xl block mb-3">❤️</span>
          <h2 className="font-bold text-gray-900 text-base">No favorites saved yet</h2>
          <p className="text-xs text-gray-500 mt-2 leading-relaxed">
            While exploring Ethiopian destinations, tap the heart icon on any listing to save it here for fast itinerary planning.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            <Link
              href="/cities"
              className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl hover:bg-emerald-700 transition"
            >
              Browse Cities
            </Link>
            <Link
              href="/search"
              className="px-4 py-2 border border-gray-200 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-50 transition"
            >
              Search Venues
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlaces.map((place) => (
            <div
              key={place.id}
              className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition group flex flex-col justify-between"
            >
              <div>
                <div className="relative h-44 bg-gray-100 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={place.image}
                    alt={place.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/places/south-star-hotel.jpg';
                    }}
                  />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-bold bg-white/90 backdrop-blur-md text-emerald-800 px-2.5 py-1 rounded-full shadow-sm">
                      {place.category}
                    </span>
                  </div>
                  <button
                    onClick={() => removeFavorite(place.id)}
                    title="Remove from favorites"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:text-rose-600 shadow-sm transition"
                  >
                    ❤️
                  </button>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold">
                    <span>★ {place.rating}</span>
                    <span className="text-gray-400 font-normal">({place.reviewCount} reviews)</span>
                    <span className="text-gray-300">·</span>
                    <span className="text-gray-500 font-normal">📍 {place.cityName}</span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900 group-hover:text-emerald-700 transition line-clamp-1">
                    {place.name}
                  </h3>

                  {place.phone && (
                    <p className="text-xs text-gray-500 font-mono">
                      📞 {place.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="p-4 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <Link
                  href={`/business/${place.slug}`}
                  className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  View Details ↗
                </Link>
                <button
                  onClick={() => removeFavorite(place.id)}
                  className="text-gray-400 hover:text-rose-600 font-medium transition"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
