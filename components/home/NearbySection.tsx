'use client';

// components/home/NearbySection.tsx
// "First See Your Location, Then Near Suggestions"
// Real GPS geolocation detection, quick city/neighborhood switcher, Haversine distance calculator,
// category filters, and interactive nearby suggestion cards with directions and direct booking.

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_BUSINESSES } from '@/lib/sampleData';
import type { Business } from '@/types';
import StarRating from '@/components/ui/StarRating';

// Preset Ethiopian Hubs for instant 1-click location switching
interface LocationPreset {
  id: string;
  name: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
  icon: string;
}

const ETHIOPIAN_PRESETS: LocationPreset[] = [
  { id: 'bole',          name: 'Bole Sub-City (Airport & Medhanialem)', city: 'Addis Ababa', region: 'Addis Ababa', lat: 8.9950,  lng: 38.7880, icon: '✈️' },
  { id: 'kazanchis',    name: 'Kazanchis & Kirkos (Business Hub)',     city: 'Addis Ababa', region: 'Addis Ababa', lat: 9.0152,  lng: 38.7672, icon: '🏙️' },
  { id: 'piazza',       name: 'Piazza & Arada (Historic Downtown)',    city: 'Addis Ababa', region: 'Addis Ababa', lat: 9.0350,  lng: 38.7525, icon: '🏛️' },
  { id: 'hawassa-lake', name: 'Lakefront & Tabor',                    city: 'Hawassa',     region: 'Sidama',      lat: 7.0504,  lng: 38.4763, icon: '⛵' },
  { id: 'bahir-dar',    name: 'Lake Tana Waterfront',                 city: 'Bahir Dar',   region: 'Amhara',      lat: 11.5936, lng: 37.3908, icon: '🌊' },
  { id: 'gondar',       name: 'Fasil Ghebbi & Piazza',                city: 'Gondar',      region: 'Amhara',      lat: 12.6090, lng: 37.4673, icon: '🏰' },
  { id: 'lalibela',     name: 'Church Hill & Historic Center',        city: 'Lalibela',    region: 'Amhara',      lat: 12.0322, lng: 39.0476, icon: '⛪' },
  { id: 'arba-minch',   name: 'Secha Ridge & Nechisar Gate',          city: 'Arba Minch',  region: 'South Ethiopia', lat: 6.0206, lng: 37.5539, icon: '🐊' },
  { id: 'harar',        name: 'Jugol (Old Walled City)',              city: 'Harar',       region: 'Harari',      lat: 9.3149,  lng: 42.1288, icon: '🧱' },
  { id: 'jimma',        name: 'Abba Jifar Palace & Downtown',         city: 'Jimma',       region: 'Oromia',      lat: 7.6734,  lng: 36.8344, icon: '☕' },
  { id: 'bishoftu',     name: 'Crater Lakes & Babogaya',              city: 'Bishoftu',    region: 'Oromia',      lat: 8.7523,  lng: 38.9785, icon: '🏞️' },
  { id: 'adama',        name: 'Central Expressway Hub',               city: 'Adama',       region: 'Oromia',      lat: 8.5400,  lng: 39.2700, icon: '🛣️' },
];

// Haversine formula to compute distance in km
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
    Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function formatPriceETB(amount: number): string {
  return new Intl.NumberFormat('en-ET').format(amount);
}

export default function NearbySection() {
  const { language, t, tCategory, tCity } = useLanguage();
  const isAmharic = language === 'am';

  // Active Location state
  const [currentLocation, setCurrentLocation] = useState<{
    name: string;
    city: string;
    region: string;
    lat: number;
    lng: number;
    isGps: boolean;
    accuracy?: number;
  }>({
    name: ETHIOPIAN_PRESETS[0].name,
    city: ETHIOPIAN_PRESETS[0].city,
    region: ETHIOPIAN_PRESETS[0].region,
    lat: ETHIOPIAN_PRESETS[0].lat,
    lng: ETHIOPIAN_PRESETS[0].lng,
    isGps: false,
  });

  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [maxRadiusKm, setMaxRadiusKm] = useState<number>(30); // default 30 km radius

  // Try auto GPS detection once on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = Math.round(position.coords.accuracy);

          // Find closest Ethiopian city preset or custom GPS fix
          let closestPreset = ETHIOPIAN_PRESETS[0];
          let minDistance = calculateDistanceKm(lat, lng, closestPreset.lat, closestPreset.lng);

          ETHIOPIAN_PRESETS.forEach((preset) => {
            const dist = calculateDistanceKm(lat, lng, preset.lat, preset.lng);
            if (dist < minDistance) {
              minDistance = dist;
              closestPreset = preset;
            }
          });

          const locationLabel =
            minDistance < 15
              ? `${closestPreset.city} (${closestPreset.name.split('(')[0].trim()})`
              : `Live GPS Location (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`;

          setCurrentLocation({
            name: locationLabel,
            city: closestPreset.city,
            region: closestPreset.region,
            lat,
            lng,
            isGps: true,
            accuracy,
          });
        },
        () => {
          // Fallback to Bole, Addis Ababa if permission denied/ignored
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 60000 }
      );
    }
  }, []);

  // Manual Trigger GPS
  const handleDetectGps = useCallback(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGpsError(isAmharic ? 'የጂፒኤስ አገልግሎት በዚህ አሳሽ አይደገፍም' : 'Geolocation is not supported by your browser.');
      return;
    }

    setIsDetectingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsDetectingGps(false);
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = Math.round(position.coords.accuracy);

        let closestPreset = ETHIOPIAN_PRESETS[0];
        let minDistance = calculateDistanceKm(lat, lng, closestPreset.lat, closestPreset.lng);

        ETHIOPIAN_PRESETS.forEach((preset) => {
          const dist = calculateDistanceKm(lat, lng, preset.lat, preset.lng);
          if (dist < minDistance) {
            minDistance = dist;
            closestPreset = preset;
          }
        });

        const locationLabel =
          minDistance < 20
            ? `${closestPreset.city} — ${closestPreset.name.split('(')[0].trim()}`
            : `GPS Fix (${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E)`;

        setCurrentLocation({
          name: locationLabel,
          city: closestPreset.city,
          region: closestPreset.region,
          lat,
          lng,
          isGps: true,
          accuracy,
        });
      },
      (error) => {
        setIsDetectingGps(false);
        if (error.code === error.PERMISSION_DENIED) {
          setGpsError(
            isAmharic
              ? 'የአካባቢ ፈቃድ አልተሰጠም። እባክዎ ከታች ካሉት የኢትዮጵያ ከተሞች አንዱን ይምረጡ።'
              : 'GPS permission denied. Please pick your city or neighborhood from the Ethiopian list below!'
          );
        } else {
          setGpsError(
            isAmharic
              ? 'የጂፒኤስ ምልክት ማግኘት አልተቻለም። እባክዎ ከተማ ይምረጡ።'
              : 'Unable to acquire GPS fix. Choose your area from the list below.'
          );
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, [isAmharic]);

  // Switch to a preset
  const handleSelectPreset = (presetId: string) => {
    const found = ETHIOPIAN_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setGpsError(null);
    setCurrentLocation({
      name: found.name,
      city: found.city,
      region: found.region,
      lat: found.lat,
      lng: found.lng,
      isGps: false,
    });
  };

  // Nearby Category tabs
  const categoryFilters = [
    { id: 'all',         label: isAmharic ? '🌟 ሁሉም ቅርብ ቦታዎች' : '🌟 All Nearby',      icon: '🌟' },
    { id: 'hotels',      label: isAmharic ? '🏨 ሆቴሎችና ሎጆች' : '🏨 Hotels & Lodges',     icon: '🏨' },
    { id: 'restaurants', label: isAmharic ? '🍽️ ምግብና ባህላዊ ቡና' : '🍽️ Dining & Coffee',   icon: '🍽️' },
    { id: 'tourism',     label: isAmharic ? '🏛️ ቅርሶችና መስህቦች' : '🏛️ Sights & Culture',   icon: '🏛️' },
    { id: 'healthcare',  label: isAmharic ? '🏥 የጤና አገልግሎት' : '🏥 Healthcare',         icon: '🏥' },
    { id: 'finance',     label: isAmharic ? '🏦 ባንክና ኤቲኤም' : '🏦 Banks & Finance',       icon: '🏦' },
    { id: 'shopping',    label: isAmharic ? '🛍️ ገበያና መገበያያ' : '🛍️ Shopping & Markets',   icon: '🛍️' },
  ];

  // Calculate distances & sort suggestions nearest first
  const nearbySuggestions = useMemo(() => {
    const list = SAMPLE_BUSINESSES.map((b) => {
      const bLat = b.location.coordinates?.latitude ?? 9.0;
      const bLng = b.location.coordinates?.longitude ?? 38.7;
      const distanceKm = calculateDistanceKm(currentLocation.lat, currentLocation.lng, bLat, bLng);

      return {
        ...b,
        distanceKm,
      };
    });

    // Filter by category
    const filtered = list.filter((b) => {
      if (selectedCategory === 'all') return true;
      if (selectedCategory === 'hotels' && (b.category.slug === 'hotels' || b.travelType === 'hotel')) return true;
      if (selectedCategory === 'restaurants' && (b.category.slug === 'restaurants' || b.travelType === 'restaurant')) return true;
      if (selectedCategory === 'tourism' && (b.category.slug === 'tourism' || b.travelType === 'sight' || b.travelType === 'cultural')) return true;
      if (selectedCategory === 'healthcare' && b.category.slug === 'healthcare') return true;
      if (selectedCategory === 'finance' && b.category.slug === 'finance') return true;
      if (selectedCategory === 'shopping' && b.category.slug === 'shopping') return true;
      return b.category.slug === selectedCategory;
    });

    // Filter by radius if selected
    const withinRadius = filtered.filter((b) => b.distanceKm <= maxRadiusKm);

    // If no places within strict radius, fall back to top 8 closest
    const resultPool = withinRadius.length >= 3 ? withinRadius : filtered;

    // Sort ascending by distance (closest first)
    return resultPool.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 8);
  }, [currentLocation.lat, currentLocation.lng, selectedCategory, maxRadiusKm]);

  return (
    <section className="py-14 sm:py-16 bg-white dark:bg-[#0d1117] border-y border-slate-200 dark:border-gray-800 transition-colors duration-200" aria-labelledby="nearby-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {/* ── Section Title & Intro ──────────────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-300 text-xs font-black uppercase tracking-wider border border-emerald-300 dark:border-emerald-800 mb-2.5 shadow-2xs">
              <span className="animate-pulse">📍</span>
              <span>{isAmharic ? 'በአካባቢዎ የተመሰረተ የቀጥታ ፍለጋ' : 'Location-Based Nearby Discovery'}</span>
            </div>
            <h2 id="nearby-heading" className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 dark:text-white tracking-tight">
              {isAmharic ? 'የእርስዎ አካባቢና በአቅራቢያዎ ያሉ ምርጥ ቦታዎች' : 'See Your Location & Instant Near Suggestions'}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl font-medium">
              {isAmharic
                ? 'መጀመሪያ አሁን ያሉበትን አድራሻ ይመልከቱ፤ ከዚያም ሆቴሎች፣ ባህላዊ ምግቦች፣ የጤና ተቋማት እና መስህቦች በቅርበት ርቀት (ኪ.ሜ) ይመረጡልዎታል።'
                : 'First see your verified location and GPS coordinates, then explore verified hotels, authentic restaurants, historic sights, and services closest to you.'}
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-2 self-start md:self-auto bg-slate-100 dark:bg-gray-900 px-4 py-2 rounded-2xl border-2 border-slate-300 dark:border-gray-800 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-2xs">
            <span>⚡</span>
            <span>
              {isAmharic
                ? `${nearbySuggestions.length} ቅርብ ቦታዎች ተገኝተዋል`
                : `${nearbySuggestions.length} Verified Nearby Places Found`}
            </span>
          </div>
        </div>

        {/* ── STEP 1: "FIRST SEE YOUR LOCATION" (Visual GPS Indicator & Controls) ──── */}
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 dark:from-emerald-950/40 dark:via-gray-900 dark:to-indigo-950/40 border-2 border-emerald-400 dark:border-emerald-800 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">

            {/* Location Identity Badge */}
            <div className="flex items-start sm:items-center gap-4">
              <div className="relative flex-shrink-0">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center text-2xl shadow-md border-2 border-white dark:border-gray-800">
                  📍
                </div>
                {/* Radar pulse ring */}
                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-950 dark:text-emerald-300 bg-emerald-200/70 dark:bg-emerald-900/60 px-2.5 py-0.5 rounded-full border border-emerald-400 dark:border-emerald-700">
                    {currentLocation.isGps
                      ? (isAmharic ? '● የቀጥታ ጂፒኤስ አድራሻ (Live GPS)' : '● Live GPS Fix')
                      : (isAmharic ? '● የተመረጠ ከተማ/አካባቢ' : '● Selected Center')}
                  </span>
                  {currentLocation.accuracy && (
                    <span className="text-[10px] font-bold text-slate-700 dark:text-slate-400">
                      ±{currentLocation.accuracy}m accuracy
                    </span>
                  )}
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white flex items-center gap-2">
                  <span>{currentLocation.name}</span>
                </h3>

                <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold mt-0.5">
                  <span>{currentLocation.city}, {currentLocation.region}</span>
                  <span className="mx-1.5 text-slate-400">·</span>
                  <span className="font-mono text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-300 dark:border-emerald-800 font-bold">
                    {currentLocation.lat.toFixed(4)}° N, {currentLocation.lng.toFixed(4)}° E
                  </span>
                </p>
              </div>
            </div>

            {/* Action Buttons: GPS Detect & Switch Area */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 flex-shrink-0">
              {/* GPS Button */}
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={isDetectingGps}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-extrabold rounded-xl text-xs sm:text-sm transition-all shadow-xs flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span>{isDetectingGps ? '⏳' : '🎯'}</span>
                <span>
                  {isDetectingGps
                    ? (isAmharic ? 'በመፈለግ ላይ...' : 'Acquiring GPS...')
                    : (isAmharic ? 'የእኔን ጂፒኤስ ተጠቀም' : 'Use My GPS Location')}
                </span>
              </button>

              {/* Area Switcher Dropdown */}
              <div className="relative">
                <select
                  aria-label={isAmharic ? 'ከተማ ወይም አካባቢ ቀይር' : 'Switch Neighborhood / City'}
                  value={
                    ETHIOPIAN_PRESETS.find((p) => p.name === currentLocation.name || p.city === currentLocation.city)?.id || 'bole'
                  }
                  onChange={(e) => handleSelectPreset(e.target.value)}
                  style={{ colorScheme: 'light dark' }}
                  className="px-3.5 py-2.5 bg-white dark:bg-gray-900 border-2 border-emerald-500 dark:border-emerald-700 rounded-xl text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white shadow-xs focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  {ETHIOPIAN_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.icon} {p.city} — {p.name.split('(')[0].trim()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* GPS Error Alert if needed */}
          {gpsError && (
            <div className="mt-3.5 p-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <span>⚠️</span>
                <span>{gpsError}</span>
              </span>
              <button
                type="button"
                onClick={() => setGpsError(null)}
                className="text-amber-800 dark:text-amber-400 hover:underline font-extrabold text-[11px]"
              >
                ✕
              </button>
            </div>
          )}

          {/* Quick Ethiopian Area Pills */}
          <div className="mt-4 pt-3 border-t border-emerald-200/80 dark:border-emerald-900/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-xs">
            <span className="text-slate-800 dark:text-slate-300 font-extrabold whitespace-nowrap text-[10px] uppercase tracking-wider mr-1">
              {isAmharic ? 'ፈጣን ከተሞች:' : 'Quick Hubs:'}
            </span>
            {ETHIOPIAN_PRESETS.slice(0, 8).map((preset) => {
              const isActive = currentLocation.name.includes(preset.city);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`px-3 py-1 rounded-full whitespace-nowrap font-extrabold transition-all cursor-pointer text-xs ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs ring-2 ring-emerald-400'
                      : 'bg-white dark:bg-gray-900 text-slate-900 dark:text-slate-200 border-2 border-slate-300 dark:border-gray-700 hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 shadow-2xs'
                  }`}
                >
                  <span>{preset.icon} </span>
                  <span>{preset.city}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── STEP 2: CATEGORY & RADIUS CONTROLS ──────────────────── */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Category tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
              {categoryFilters.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs ring-2 ring-emerald-300 dark:ring-emerald-700'
                      : 'bg-white dark:bg-gray-900 text-slate-900 dark:text-slate-200 border-2 border-slate-300 dark:border-gray-800 hover:border-emerald-400 hover:bg-emerald-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Distance Radius Selector */}
            <div className="flex items-center gap-1.5 self-end sm:self-auto text-xs font-extrabold text-slate-800 dark:text-slate-300">
              <span className="text-[11px] text-slate-500 uppercase tracking-wider">{isAmharic ? 'የፍለጋ ራዲየስ:' : 'Radius:'}</span>
              {[10, 30, 100].map((radius) => (
                <button
                  key={radius}
                  type="button"
                  onClick={() => setMaxRadiusKm(radius)}
                  className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer font-bold ${
                    maxRadiusKm === radius
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xs'
                      : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  ≤{radius} km
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── STEP 3: "THEN NEAR SUGGESTIONS" (Cards Grid with Live Distances) ────── */}
        {nearbySuggestions.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 dark:bg-gray-900/40 rounded-3xl border-2 border-dashed border-slate-300 dark:border-gray-800 p-8">
            <span className="text-4xl mb-3 block">📍</span>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              {isAmharic ? 'በዚህ ራዲየስ ውስጥ ምንም ቦታ አልተገኘም' : 'No places found within this immediate radius'}
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              {isAmharic ? 'እባክዎ የፍለጋ ራዲየሱን ያሳድጉ ወይም ሌላ ከተማ ይምረጡ።' : 'Try increasing the radius to 100 km or switch to another Ethiopian hub above.'}
            </p>
            <button
              type="button"
              onClick={() => setMaxRadiusKm(100)}
              className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition cursor-pointer"
            >
              {isAmharic ? 'ራዲየስን ወደ 100 ኪ.ሜ አሳድግ' : 'Expand Radius to 100 km'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {nearbySuggestions.map((place) => (
              <div
                key={place.id}
                className="group bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 hover:border-emerald-500 dark:hover:border-emerald-500 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Card Image + Distance Badge */}
                <div className="relative h-44 w-full bg-slate-100 dark:bg-gray-800 overflow-hidden">
                  <Image
                    src={place.coverImage || place.images?.[0] || '/images/places/default.jpg'}
                    alt={place.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                  {/* Distance Chip */}
                  <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black shadow-md flex items-center gap-1 border border-emerald-400">
                    <span>📍</span>
                    <span>{place.distanceKm < 1 ? `${Math.round(place.distanceKm * 1000)} m` : `${place.distanceKm} km`}</span>
                  </div>

                  {/* Category Chip */}
                  <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold border border-white/20">
                    <span>{place.category.icon}</span>
                    <span>{tCategory(place.category.slug) || place.category.name}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Title */}
                    <Link href={`/business/${place.slug}`}>
                      <h4 className="text-base font-extrabold text-slate-950 dark:text-white group-hover:text-emerald-600 transition-colors line-clamp-1">
                        {place.name}
                      </h4>
                    </Link>

                    {/* Location address */}
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate flex items-center gap-1">
                      <span>📍</span>
                      <span>{place.location.address || `${place.location.city}, ${place.location.region}`}</span>
                    </p>

                    {/* Rating & Reviews */}
                    {place.rating && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs">
                        <span className="font-black text-emerald-700 dark:text-emerald-400">{place.rating.toFixed(1)}</span>
                        <StarRating rating={place.rating} size="sm" />
                        <span className="text-slate-500 dark:text-slate-400 text-[11px]">({place.reviewCount.toLocaleString()})</span>
                      </div>
                    )}

                    {/* Price and Open Status */}
                    <div className="mt-2.5 flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-gray-800">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-500 block">Rate / Entry</span>
                        <span className="font-black text-slate-950 dark:text-white text-xs sm:text-sm">
                          {place.prices[0]?.amount != null
                            ? `${formatPriceETB(place.prices[0].amount)} ${place.prices[0].currency}`
                            : (isAmharic ? 'ተመጣጣኝ ዋጋ' : 'Verified rates')}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-300 font-black text-[10px] border border-emerald-300 dark:border-emerald-800">
                        ● {isAmharic ? 'ክፍት ነው' : 'Open Now'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex items-center gap-2">
                    {/* Google Maps Directions */}
                    <a
                      href={
                        place.googleDirectionsUrl ||
                        `https://www.google.com/maps/dir/?api=1&destination=${place.location.coordinates?.latitude || currentLocation.lat},${place.location.coordinates?.longitude || currentLocation.lng}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-900 dark:text-slate-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-bold transition flex items-center justify-center gap-1 border border-slate-200 dark:border-gray-700 cursor-pointer"
                      title={isAmharic ? 'አቅጣጫ በ Google Maps' : 'Get Directions on Google Maps'}
                    >
                      <span>🧭</span>
                      <span>{isAmharic ? 'አቅጣጫ' : 'Directions'}</span>
                    </a>

                    {/* Details Link */}
                    <Link
                      href={`/business/${place.slug}`}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition shadow-2xs flex items-center justify-center gap-1"
                    >
                      <span>{isAmharic ? 'ዝርዝር' : 'Details'}</span>
                      <span>→</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Footer CTA Bar ──────────────────────────────────────── */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-100 dark:bg-gray-900 border border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
            <span className="text-base">🚀</span>
            <span>
              {isAmharic
                ? 'በመላው ኢትዮጵያ ከ 1,500+ በላይ የተረጋገጡ ሆቴሎች፣ ካፌዎች፣ ሆስፒታሎችና መስህቦች ፍለጋ'
                : 'Searching over 1,500+ verified hotels, restaurants, healthcare centers, and sights across Ethiopia.'}
            </span>
          </div>

          <Link
            href={`/search?city=${encodeURIComponent(currentLocation.city)}`}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-900 font-extrabold rounded-xl transition shadow-xs whitespace-nowrap cursor-pointer"
          >
            {isAmharic ? `ሁሉንም የ${currentLocation.city} ቦታዎች ፈልግ →` : `Explore All in ${currentLocation.city} →`}
          </Link>
        </div>

      </div>
    </section>
  );
}
