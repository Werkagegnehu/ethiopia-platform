'use client';

// app/book/page.tsx — Ethiopian Travel, Hotels & Tours Booking Page

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_BUSINESSES, SAMPLE_CITIES } from '@/lib/sampleData';

const BOOKING_CATEGORIES = [
  { id: 'hotels', labelKey: 'booking.cat.hotels', defaultLabel: 'Hotels & Lodges', icon: '🏨', descKey: 'booking.cat.hotelsDesc', defaultDesc: 'Luxury resorts, eco-lodges & city stays' },
  { id: 'tours', labelKey: 'booking.cat.tours', defaultLabel: 'Guided Tours & Treks', icon: '🏛️', descKey: 'booking.cat.toursDesc', defaultDesc: 'Lalibela, Simien Mountains & Danakil' },
  { id: 'flights', labelKey: 'booking.cat.flights', defaultLabel: 'Domestic Flights', icon: '✈️', descKey: 'booking.cat.flightsDesc', defaultDesc: 'Ethiopian Airlines city connections' },
  { id: 'transfers', labelKey: 'booking.cat.transfers', defaultLabel: 'Car & Airport Transfers', icon: '🚗', descKey: 'booking.cat.transfersDesc', defaultDesc: 'Private 4WD & chauffeur service' },
];

function BookingContent() {
  const { user, openAuthModal } = useAuth();
  const { language, t } = useLanguage();
  const isAmharic = language === 'am';
  const searchParams = useSearchParams();
  const venueSlug = searchParams.get('venue') || searchParams.get('place') || '';

  // Booking type
  const [bookingType, setBookingType] = useState('hotels');

  // Pre-selected business or default
  const [selectedPlaceId, setSelectedPlaceId] = useState('');
  const [cityFilter, setCityFilter] = useState('all');

  // Dates & Guests
  const [checkInDate, setCheckInDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [checkOutDate, setCheckOutDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return d.toISOString().split('T')[0];
  });
  const [guestsCount, setGuestsCount] = useState(2);
  const [roomsCount, setRoomsCount] = useState(1);

  // Guest Contact Information
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('+251 9');
  const [specialRequests, setSpecialRequests] = useState('');

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState<'telebirr' | 'cbe' | 'card' | 'reception'>('telebirr');

  // Submitting / Confirmed
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingRef: string;
    placeName: string;
    totalAmount: number;
    dates: string;
    payment: string;
  } | null>(null);

  // Update contact if user loads
  useEffect(() => {
    if (user) {
      if (!guestName) setGuestName(user.name);
      if (!guestEmail) setGuestEmail(user.email);
    }
  }, [user, guestName, guestEmail]);

  // Set default venue if query param matches
  useEffect(() => {
    if (venueSlug) {
      const match = SAMPLE_BUSINESSES.find((b) => b.slug === venueSlug || b.id === venueSlug);
      if (match) {
        setSelectedPlaceId(match.id);
        return;
      }
    }
    if (SAMPLE_BUSINESSES[0]) {
      setSelectedPlaceId(SAMPLE_BUSINESSES[0].id);
    }
  }, [venueSlug]);

  const activeVenue = SAMPLE_BUSINESSES.find((b) => b.id === selectedPlaceId) || SAMPLE_BUSINESSES[0];

  // Pricing math
  const pricePerNight = activeVenue?.prices?.[0]?.amount || 4500;
  const nights = Math.max(
    1,
    Math.round(
      (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (1000 * 60 * 60 * 24)
    ) || 3
  );
  const baseSubtotal = pricePerNight * nights * roomsCount;
  const vatAmount = Math.round(baseSubtotal * 0.15);
  const serviceCharge = Math.round(baseSubtotal * 0.1);
  const totalAmount = baseSubtotal + vatAmount + serviceCharge;

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      openAuthModal({
        reason: 'booking',
        venueName: activeVenue?.name,
        subtitle: isAmharic
          ? `የ ${activeVenue?.name || 'ቦታ'} ማስያዣዎን ለማጠናቀቅና ማረጋገጫ ለመቀበል እባክዎ ይግቡ ወይም ይመዝገቡ።`
          : `Please sign in or create an account to confirm your reservation for ${activeVenue?.name || 'this venue'} and receive your official voucher.`,
        onSuccess: () => {
          // User now logged in, proceed with confirmation
        },
      });
      return;
    }

    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);
      setConfirmedBooking({
        bookingRef: `AE-BK-${Math.floor(100000 + Math.random() * 900000)}`,
        placeName: activeVenue?.name || 'Ethiopian Resort & Lodge',
        totalAmount,
        dates: `${checkInDate} to ${checkOutDate} (${nights} nights)`,
        payment:
          paymentMethod === 'telebirr'
            ? 'Telebirr Mobile Gateway'
            : paymentMethod === 'cbe'
            ? 'Commercial Bank of Ethiopia (CBE)'
            : paymentMethod === 'card'
            ? 'Visa / Mastercard'
            : 'Pay at Reception upon Arrival',
      });
    }, 1200);
  };

  const filteredPlaces = SAMPLE_BUSINESSES.filter((b) => {
    if (cityFilter === 'all') return true;
    return b.location.city.toLowerCase() === cityFilter.toLowerCase();
  });

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0d1117] transition-colors">
      <Header />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-900 rounded-3xl p-6 sm:p-10 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 bg-white/10 px-3 py-1 rounded-full inline-block backdrop-blur-md">
              {t('booking.portal')}
            </span>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
              {t('booking.title')}
            </h1>
            <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
              {t('booking.subtitle')}
            </p>
          </div>
          <div className="absolute right-0 bottom-0 text-9xl opacity-10 select-none pointer-events-none">
            🏨
          </div>
        </div>

        {/* Guest Member Auth Notice Banner (Guests can configure & see rates, but must sign in to confirm) */}
        {!user && (
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-indigo-950/40 border-2 border-emerald-300 dark:border-emerald-800 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
                🔒
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                    {isAmharic ? 'የቦታ ማስያዣ አገልግሎትን ለማጠናቀቅ ይግቡ' : 'Sign In Required to Confirm Your Reservation'}
                  </h3>
                  <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 font-black px-2 py-0.5 rounded-full uppercase">
                    Member Feature
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl font-medium">
                  {isAmharic
                    ? 'ቀኖችንና የቀጥታ ዋጋዎችን በነፃነት ማየት ይችላሉ። ቦታውን ለማረጋገጥ እና ፈጣን የ SMS/ኢሜይል ቫውቸር ለመቀበል እባክዎ መጀመሪያ ይግቡ ወይም ነፃ አካውንት ይክፈቱ።'
                    : 'Guests can explore dates, rooms, and verified ETB rates. To lock in this reservation with venue management and receive your official confirmation voucher, please sign in or create an account.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() =>
                  openAuthModal({
                    reason: 'booking',
                    venueName: activeVenue?.name,
                    initialTab: 'login',
                  })
                }
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs shadow-xs transition cursor-pointer"
              >
                {isAmharic ? 'ግባ (Sign In)' : 'Sign In to Book'}
              </button>
              <button
                type="button"
                onClick={() =>
                  openAuthModal({
                    reason: 'booking',
                    venueName: activeVenue?.name,
                    initialTab: 'register',
                  })
                }
                className="px-4 py-2.5 bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-gray-700 border-2 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                {isAmharic ? 'አካውንት ይክፈቱ (ነፃ)' : 'Create Free Account'}
              </button>
            </div>
          </div>
        )}

        {/* Booking Category Selector */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {BOOKING_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setBookingType(cat.id)}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                bookingType === cat.id
                  ? 'border-emerald-600 bg-white dark:bg-gray-900 shadow-md ring-2 ring-emerald-500/30'
                  : 'border-slate-300 dark:border-gray-800 bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
              }`}
            >
              <span className="text-2xl block mb-1">{cat.icon}</span>
              <p className={`text-xs font-black ${bookingType === cat.id ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                {t(cat.labelKey, cat.defaultLabel)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 font-medium">
                {t(cat.descKey, cat.defaultDesc)}
              </p>
            </button>
          ))}
        </div>

        {/* Main Booking Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Booking Form (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleConfirmBooking} className="space-y-6">
              {/* Step 1: Destination & Venue Selection */}
              <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-sm space-y-4 transition-colors">
                <div className="border-b border-slate-100 dark:border-gray-800 pb-3 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">1. {t('booking.destination')}</h2>
                  <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                    Step 1 of 3
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.cityFilter')}</label>
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-700 text-xs font-bold bg-white dark:bg-gray-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                    >
                      <option value="all">{t('booking.allCities')}</option>
                      {SAMPLE_CITIES.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name} ({c.region})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.destination')}</label>
                    <select
                      value={selectedPlaceId}
                      onChange={(e) => setSelectedPlaceId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-700 text-xs font-bold bg-white dark:bg-gray-900 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                    >
                      {filteredPlaces.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} — {b.location.city}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Selected Venue Mini Card */}
                {activeVenue && (
                  <div className="p-3.5 bg-slate-50 dark:bg-gray-800/60 rounded-xl border border-slate-200 dark:border-gray-700 flex items-center gap-3">
                    <div className="w-16 h-16 rounded-xl bg-gray-200 overflow-hidden flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeVenue.coverImage || activeVenue.images?.[0] || '/images/places/south-star-hotel.jpg'}
                        alt={activeVenue.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/places/south-star-hotel.jpg';
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{activeVenue.name}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">📍 {activeVenue.location.city}, {activeVenue.location.region}</p>
                      <p className="text-xs font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {pricePerNight.toLocaleString()} ETB / night
                      </p>
                    </div>
                    <Link
                      href={`/business/${activeVenue.slug}`}
                      target="_blank"
                      className="text-xs text-slate-600 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 font-bold underline whitespace-nowrap"
                    >
                      {t('card.viewDetails')} ↗
                    </Link>
                  </div>
                )}
              </div>

              {/* Step 2: Dates & Guests */}
              <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-sm space-y-4 transition-colors">
                <div className="border-b border-slate-100 dark:border-gray-800 pb-3 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">2. {t('booking.checkIn')} &amp; {t('booking.guests')}</h2>
                  <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                    Step 2 of 3
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.checkIn')}</label>
                    <input
                      type="date"
                      required
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.checkOut')}</label>
                    <input
                      type="date"
                      required
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.guests')}</label>
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white font-bold text-xs focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                    >
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={4}>4+</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.rooms')}</label>
                    <select
                      value={roomsCount}
                      onChange={(e) => setRoomsCount(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white font-bold text-xs focus:ring-2 focus:ring-emerald-500 outline-none cursor-pointer"
                    >
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 3: Traveler Details & Ethiopian Payment */}
              <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-sm space-y-4 transition-colors">
                <div className="border-b border-slate-100 dark:border-gray-800 pb-3 flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">3. {t('booking.guestInfo')} &amp; {t('booking.paymentMethod')}</h2>
                  <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800">
                    Step 3 of 3
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.name')}</label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Dawit Tadesse"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.email')}</label>
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="dawit@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.phone')}</label>
                    <input
                      type="text"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="+251 91 123 4567"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white text-xs font-mono font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">{t('booking.specialRequests')}</label>
                    <input
                      type="text"
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="e.g. Airport shuttle pickup, high floor"
                      className="w-full px-3.5 py-2.5 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                {/* Payment Options */}
                <div className="pt-2">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-2">{t('booking.paymentMethod')}</label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {[
                      { id: 'telebirr', label: '📱 Telebirr', desc: 'Instant mobile QR / push' },
                      { id: 'cbe', label: '🏦 CBE Birr', desc: 'Commercial Bank of Ethiopia' },
                      { id: 'card', label: '💳 Visa / Mastercard', desc: 'International & local card' },
                      { id: 'reception', label: '🏨 Pay at Property', desc: 'Cash / card at check-in' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id as any)}
                        className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                          paymentMethod === m.id
                            ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 font-bold shadow-xs'
                            : 'border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-slate-800 dark:text-slate-200 hover:border-emerald-500'
                        }`}
                      >
                        <p className="font-black text-xs">{m.label}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{m.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md text-sm transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{t('booking.processing')}</span>
                      </>
                    ) : !user ? (
                      <span>🔒 {isAmharic ? 'ለመመዝገብና ቦታውን ለማረጋገጥ ይግቡ' : 'Sign In to Confirm Reservation'} ({totalAmount.toLocaleString()} ETB) →</span>
                    ) : (
                      <span>{t('booking.confirmBtn')} ({totalAmount.toLocaleString()} ETB) →</span>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Right Column: Pricing Breakdown & Guarantee (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-sm space-y-5 sticky top-24 transition-colors">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-gray-800 pb-3">
                {t('booking.summary')}
              </h2>

              <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Venue:</span>
                  <strong className="text-slate-900 dark:text-white font-bold">{activeVenue?.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Destination:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    📍 {activeVenue?.location.city}, {activeVenue?.location.region}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Dates:</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{checkInDate} to {checkOutDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Duration:</span>
                  <span className="font-black text-emerald-700 dark:text-emerald-400">{nights} Nights · {roomsCount} Room</span>
                </div>
              </div>

              {/* Price Calculation breakdown */}
              <div className="pt-3 border-t border-slate-100 dark:border-gray-800 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Nightly Rate:</span>
                  <span className="font-mono font-bold">{pricePerNight.toLocaleString()} ETB</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t('booking.subtotal')} ({nights} nights):</span>
                  <span className="font-mono font-bold">{baseSubtotal.toLocaleString()} ETB</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t('booking.vat')}:</span>
                  <span className="font-mono font-bold">+{vatAmount.toLocaleString()} ETB</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>{t('booking.serviceCharge')}:</span>
                  <span className="font-mono font-bold">+{serviceCharge} ETB</span>
                </div>
                <div className="pt-3 border-t border-slate-200 dark:border-gray-700 flex justify-between text-base font-black text-slate-900 dark:text-white">
                  <span>{t('booking.total')}:</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono font-extrabold">{totalAmount.toLocaleString()} ETB</span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 text-right font-medium">
                  ≈ ${(totalAmount / 125).toFixed(2)} USD (at current NBE rate)
                </p>
              </div>

              {/* Guarantees */}
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <span>✓</span>
                  <span>Around Ethiopia Verified Booking Guarantee</span>
                </div>
                <ul className="list-disc list-inside space-y-1 text-[11px] text-emerald-900 dark:text-emerald-300 font-medium">
                  <li>Direct reservation sent to property management</li>
                  <li>Free cancellation up to 48 hours prior to check-in</li>
                  <li>Official VAT tax invoice provided upon check-in</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Modal: Confirmation Screen */}
        {confirmedBooking && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#161b22] border-2 border-slate-200 dark:border-gray-800 rounded-3xl max-w-lg w-full p-8 shadow-2xl space-y-6 text-center animate-in fade-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-full flex items-center justify-center text-3xl mx-auto shadow-inner border border-emerald-300 dark:border-emerald-800">
                ✓
              </div>

              <div>
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800 inline-block mb-1">
                  {t('booking.ref')}: {confirmedBooking.bookingRef}
                </span>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">{t('booking.successTitle')}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 font-medium">
                  Your reservation for <strong className="text-slate-900 dark:text-white">{confirmedBooking.placeName}</strong> has been confirmed.
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-2 font-bold">
                  {t('booking.instantSMS')}
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-gray-800/60 rounded-2xl border border-slate-200 dark:border-gray-700 text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Traveler:</span>
                  <strong className="text-slate-900 dark:text-white">{guestName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Itinerary:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedBooking.dates}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Payment Channel:</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{confirmedBooking.payment}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 dark:border-gray-700 pt-2 font-black text-slate-900 dark:text-white text-sm">
                  <span>Gross Total:</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono font-extrabold">{confirmedBooking.totalAmount.toLocaleString()} ETB</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/dashboard"
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold text-center transition shadow-sm"
                >
                  View in My Dashboard →
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmedBooking(null)}
                  className="flex-1 py-3 border-2 border-slate-300 dark:border-gray-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-gray-800 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  {t('booking.newBooking')}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-500">Loading booking portal…</div>}>
      <BookingContent />
    </Suspense>
  );
}
