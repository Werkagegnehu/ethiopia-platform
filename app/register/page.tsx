'use client';

// app/register/page.tsx — Enterprise-Grade Registration Page
// Distinguishes between "Traveler" and "Business & Enterprise"
// Fully internationalized for English, Amharic (አማርኛ), with rich corporate onboarding.

import { useState, Suspense } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_CITIES, MAIN_CATEGORIES } from '@/lib/sampleData';

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '';
  const reason = searchParams.get('reason') || '';

  const { register } = useAuth();
  const { t, tCity, language } = useLanguage();
  const isAmharic = language === 'am';

  // Base Credentials
  const [role, setRole] = useState<'USER' | 'BUSINESS'>('USER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('Addis Ababa');

  // Business / Enterprise Specific Fields
  const [businessName, setBusinessName] = useState('');
  const [categoryName, setCategoryName] = useState(MAIN_CATEGORIES[0]?.name || 'Hotels & Accommodations');
  const [departmentHead, setDepartmentHead] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError(isAmharic ? 'የይለፍ ቃሎች አይመሳሰሉም። እባክዎ እንደገና ያረጋግጡ።' : 'Passwords do not match. Please re-enter.');
      return;
    }

    if (password.length < 8) {
      setError(isAmharic ? 'የይለፍ ቃል ቢያንስ 8 ፊደላት/ቁጥሮች መሆን አለበት።' : 'Password must be at least 8 characters long.');
      return;
    }

    if (role === 'BUSINESS' && (!businessName.trim() || !departmentHead.trim())) {
      setError(isAmharic ? 'እባክዎ የድርጅቱን ስም እና የዲፓርትመንት ኃላፊ ስም ያስገቡ።' : 'Please provide company name and department head name.');
      return;
    }

    setLoading(true);

    const extra = role === 'BUSINESS' ? {
      businessName: businessName.trim(),
      categoryName,
      phone: phone.trim(),
      website: website.trim(),
      departmentHead: departmentHead.trim(),
    } : undefined;

    const result = await register(
      role === 'BUSINESS' ? (businessName.trim() || name.trim()) : name.trim(),
      email.trim(),
      password,
      role,
      city,
      extra
    );

    setLoading(false);

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        if (role === 'BUSINESS') {
          router.push('/business-dashboard');
        } else {
          router.push(redirectUrl || '/book');
        }
      }, 1100);
    } else {
      setError(result.error || (isAmharic ? 'መመዝገብ አልተቻለም። እባክዎ እንደገና ይሞክሩ።' : 'Failed to create account. Please try again.'));
    }
  };

  const getReasonBanner = () => {
    if (reason === 'booking') {
      return {
        icon: '🏨',
        title: isAmharic ? 'የቦታ ማስያዣ አገልግሎት' : 'Sign Up to Confirm Booking',
        desc: isAmharic
          ? 'ቦታዎን ለማስያዝ እና ማረጋገጫ ቫውቸር ለመቀበል ነፃ አካውንት ይክፈቱ።'
          : 'Create an account to finalize your reservation and receive instant booking vouchers.',
      };
    }
    if (reason === 'official_page') {
      return {
        icon: '🌐',
        title: isAmharic ? 'ኦፊሴላዊ ገጽ መዳረሻ' : 'Member Access to Official Portals',
        desc: isAmharic
          ? 'የተረጋገጡ የሆቴሎች ኦፊሴላዊ ድረ-ገጾችን ለመጎብኘት ነፃ አካውንት ይክፈቱ።'
          : 'Create an account to access verified enterprise portals and direct manager desks.',
      };
    }
    if (reason === 'ai_assistant') {
      return {
        icon: '🤖',
        title: isAmharic ? 'የ AI ረዳት አገልግሎት' : 'Unlock Around Ethiopia AI Concierge',
        desc: isAmharic
          ? 'ከ AI ረዳቱ ጋር በአማርኛ እና በእንግሊዝኛ ለመወያየት ነፃ አካውንት ይክፈቱ።'
          : 'Register free to chat with the AI concierge and get customized Ethiopian itineraries.',
      };
    }
    return null;
  };

  const reasonBanner = getReasonBanner();

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16 bg-gradient-to-b from-slate-50 via-slate-100/60 to-slate-200/50 dark:from-[#090d13] dark:via-[#0d1117] dark:to-[#161b22] transition-colors">
      <div className="bg-white/95 dark:bg-[#161b22]/95 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-gray-800 shadow-2xl p-6 sm:p-10 w-full max-w-xl transition-all">

        {/* Top Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-600/10 dark:bg-emerald-500/15 border border-emerald-500/20 text-3xl mb-3 shadow-inner">
            {role === 'BUSINESS' ? '🏢' : (reasonBanner ? reasonBanner.icon : '🎒')}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            {role === 'BUSINESS'
              ? (isAmharic ? 'የድርጅት እና ቢዝነስ ምዝገባ' : 'Business & Enterprise Registration')
              : (isAmharic ? 'የተጓዥ መለያ መክፈቻ' : 'Create Traveler Account')}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm mt-1.5 font-medium max-w-md mx-auto">
            {role === 'BUSINESS'
              ? (isAmharic
                  ? 'የስራ ቅጥር ክፍት ቦታዎችን፣ የ HR አስተዳደር፣ ቅርንጫፎችን እና ይፋዊ ገጽዎን በአንድ ቦታ ያስተዳድሩ።'
                  : 'Manage job vacancies, HR delegation, multi-city branches, and official verified portal.')
              : (isAmharic
                  ? 'በመላው ኢትዮጵያ የሚገኙ ውብ ቦታዎችን፣ ሆቴሎችን እና መዳረሻዎችን ያስሱ እና ያስይዙ።'
                  : 'Explore Ethiopia, book authentic verified stays, write reviews, and save your favorites.')}
          </p>
        </div>

        {/* Account Type Selector (Traveler vs Business) */}
        <div className="mb-6 p-1.5 bg-slate-100 dark:bg-gray-900/90 rounded-2xl border border-slate-200 dark:border-gray-800 flex gap-1.5">
          <button
            type="button"
            onClick={() => setRole('USER')}
            className={`flex-1 py-3 px-3 rounded-xl text-left transition-all cursor-pointer flex items-center gap-3 ${
              role === 'USER'
                ? 'bg-white dark:bg-[#1f2937] text-slate-950 dark:text-white shadow-md border border-slate-200/60 dark:border-gray-700 ring-2 ring-emerald-500/30'
                : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${
              role === 'USER' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-gray-800'
            }`}>
              🎒
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold truncate">
                {isAmharic ? 'ተጓዥ (Traveler)' : 'Traveler'}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                {isAmharic ? 'የጉዞ እና ቦታ ማስያዣ' : 'Explore & Book Stays'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRole('BUSINESS')}
            className={`flex-1 py-3 px-3 rounded-xl text-left transition-all cursor-pointer flex items-center gap-3 ${
              role === 'BUSINESS'
                ? 'bg-white dark:bg-[#1f2937] text-slate-950 dark:text-white shadow-md border border-slate-200/60 dark:border-gray-700 ring-2 ring-emerald-500/30'
                : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 ${
              role === 'BUSINESS' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-gray-800'
            }`}>
              🏢
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold truncate">
                {isAmharic ? 'ቢዝነስ (Business)' : 'Business & Enterprise'}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                {isAmharic ? 'ስራ ማስታወቂያ & HR' : 'Vacancies, HR & Branches'}
              </div>
            </div>
          </button>
        </div>

        {/* Reason Banner if present */}
        {reasonBanner && role === 'USER' && (
          <div className="mb-6 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 text-xs flex items-start gap-3">
            <span className="text-xl flex-shrink-0">{reasonBanner.icon}</span>
            <div>
              <p className="font-extrabold text-xs text-emerald-950 dark:text-emerald-200">{reasonBanner.title}</p>
              <p className="text-[11px] text-emerald-900 dark:text-emerald-300 mt-0.5 leading-relaxed font-medium">{reasonBanner.desc}</p>
            </div>
          </div>
        )}

        {/* Corporate Notice Banner */}
        {role === 'BUSINESS' && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-teal-500/10 border border-emerald-500/30 text-xs text-slate-800 dark:text-slate-200 flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">🛡️</span>
            <div>
              <p className="font-extrabold text-xs text-emerald-800 dark:text-emerald-300">
                {isAmharic ? 'የስርዓት አስተዳዳሪ ማረጋገጫ (System Admin Verification)' : 'Verified Corporate Status & Admin Approval'}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                {isAmharic
                  ? 'ምዝገባው እንደተጠናቀቀ የድርጅቱ ዳሽቦርድ ይከፈታል። የስራ ማስታወቂያዎችና ይፋዊ ገጽዎ በሲስተም አስተዳዳሪ ተረጋግጠው ይፀድቃሉ። ለርስዎም ሆነ ለአስተዳዳሪው ማሳወቂያ ወዲያውኑ ይላካል።'
                  : 'Upon registration, your Corporate Dashboard unlocks instantly. Job vacancies and official profile submissions are submitted for System Admin approval with real-time notifications dispatched to both parties.'}
              </p>
            </div>
          </div>
        )}

        {/* Success Banner */}
        {success && (
          <div className="bg-emerald-500/15 border-2 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 rounded-2xl p-4 mb-6 text-sm font-bold flex items-center gap-3 animate-pulse">
            <span className="text-2xl text-emerald-600 dark:text-emerald-400">✓</span>
            <div>
              <p className="text-sm font-extrabold">{t('register.createdSuccess', 'Account created successfully!')}</p>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold mt-0.5">
                {role === 'BUSINESS'
                  ? (isAmharic ? 'ወደ ድርጅት ዳሽቦርድ በመግባት ላይ...' : 'Redirecting to your Corporate Dashboard...')
                  : (redirectUrl ? 'Redirecting to your destination...' : t('register.redirectToBook', 'Redirecting you to the booking portal...'))}
              </p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-950 dark:text-red-200 rounded-2xl p-4 mb-6 text-xs sm:text-sm font-bold flex items-center gap-2.5">
            <span className="text-lg flex-shrink-0">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Traveler Mode: Name */}
          {role === 'USER' && (
            <div>
              <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                {isAmharic ? 'ሙሉ ስም (Full Name)' : 'Traveler Full Name'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Abebe Bikila"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
              />
            </div>
          )}

          {/* Business Mode: Corporate Fields */}
          {role === 'BUSINESS' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                    {isAmharic ? 'የድርጅት ስም (Company Name)' : 'Enterprise / Company Name'}
                  </label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      if (!name) setName(e.target.value);
                    }}
                    placeholder="e.g. Skylight Luxury Hotel & Suites"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                    {isAmharic ? 'የዲፓርትመንት ኃላፊ (Dept Head / HR)' : 'Head of Department / HR Director'}
                  </label>
                  <input
                    type="text"
                    required
                    value={departmentHead}
                    onChange={(e) => setDepartmentHead(e.target.value)}
                    placeholder="e.g. Almaz Tadesse (HR Director)"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                    {isAmharic ? 'የስራ ዘርፍ (Industry Category)' : 'Industry Category'}
                  </label>
                  <select
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-950 dark:text-white bg-white dark:bg-gray-900 cursor-pointer font-medium"
                  >
                    {MAIN_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                    <option value="Airlines & Aviation Services">✈️ Airlines & Aviation Services</option>
                    <option value="Tour Operator & Travel Agency">🧭 Tour Operator & Travel Agency</option>
                    <option value="Hospitality & Event Services">🎪 Hospitality & Event Services</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                    {isAmharic ? 'ኦፊሴላዊ ስልክ (Corporate Phone)' : 'Official Phone / Contact'}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 11 681 0000"
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                  {isAmharic ? 'ኦፊሴላዊ ድረ-ገጽ (Official Website)' : 'Official Website / Company URL'}
                </label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com.et"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
                />
              </div>
            </>
          )}

          {/* Email Address */}
          <div>
            <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
              {role === 'BUSINESS'
                ? (isAmharic ? 'የድርጅት ኢሜይል (Corporate Email)' : 'Corporate / Official Email Address')
                : (isAmharic ? 'የኢሜይል አድራሻ (Email Address)' : 'Email Address')}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={role === 'BUSINESS' ? 'hr@company.et' : 'you@example.com'}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
            />
          </div>

          {/* City / HQ Branch Location */}
          <div>
            <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
              {role === 'BUSINESS'
                ? (isAmharic ? 'ዋና መሥሪያ ቤት ከተማ (HQ Branch Location)' : 'Headquarter City / Branch Location')
                : (isAmharic ? 'ከተማ (City)' : 'Home City')}
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-950 dark:text-white bg-white dark:bg-gray-900 cursor-pointer font-medium"
            >
              {SAMPLE_CITIES.map((c) => (
                <option key={c.id} value={c.name} className="text-slate-950 dark:text-white bg-white dark:bg-gray-900">
                  {tCity(c.name)} ({c.region})
                </option>
              ))}
            </select>
          </div>

          {/* Password & Confirm */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                {t('login.password', 'Password')}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
              />
              <span className="text-[10px] text-slate-400 dark:text-gray-500 mt-1 block">At least 8 characters</span>
            </div>

            <div>
              <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                {t('register.confirmPassword', 'Confirm Password')}
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold rounded-xl shadow-lg shadow-emerald-600/20 text-sm transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>
                  {role === 'BUSINESS'
                    ? (isAmharic ? 'የድርጅት አካውንት በማዘጋጀት ላይ...' : 'Setting Up Corporate Portal...')
                    : t('register.loading', 'Creating account...')}
                </span>
              </>
            ) : (
              <span>
                {role === 'BUSINESS'
                  ? (isAmharic ? 'የቢዝነስ አካውንት ክፈት & ዳሽቦርድ ግባ' : 'Register Enterprise & Open Dashboard')
                  : (isAmharic ? 'የተጓዥ መለያ ፍጠር' : 'Create Traveler Account')}
              </span>
            )}
          </button>
        </form>

        {/* Footer link to Login */}
        <div className="text-center mt-6 pt-6 border-t border-slate-200 dark:border-gray-800">
          <p className="text-sm text-slate-700 dark:text-gray-300 font-medium">
            {t('register.hasAccount', 'Already have an account?')}{' '}
            <Link
              href={redirectUrl ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : '/login'}
              className="font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline ml-1"
            >
              {t('register.login', 'Log in')}
            </Link>
          </p>
        </div>

      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="p-16 text-center text-xs text-gray-500">Loading registration...</div>}>
        <RegisterContent />
      </Suspense>
      <Footer />
    </>
  );
}
