'use client';

// components/auth/AuthModal.tsx
// Professional, high-converting Auth Gate Modal for:
// 1. Booking confirmations ("want to book")
// 2. Official website & direct portal access ("go to offical page")
// 3. AI Concierge assistant ("to get any ai assistance")
// Internationalized with Amharic, English, Afaan Oromoo, and Tigrinya.

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, type AuthModalReason } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { SAMPLE_CITIES } from '@/lib/sampleData';

export default function AuthModal() {
  const router = useRouter();
  const { isAuthModalOpen, authModalConfig, closeAuthModal, login, register, user } = useAuth();
  const { language, t, tCity } = useLanguage();
  const isAmharic = language === 'am';

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState<'USER' | 'BUSINESS'>('USER');
  const [regCity, setRegCity] = useState('Addis Ababa');
  const [showRegPassword, setShowRegPassword] = useState(false);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sync initial tab when modal opens
  useEffect(() => {
    if (isAuthModalOpen) {
      setActiveTab(authModalConfig?.initialTab || 'login');
      setError(null);
      setSuccessMsg(null);
      setLoading(false);
    }
  }, [isAuthModalOpen, authModalConfig]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isAuthModalOpen) {
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const reason: AuthModalReason = authModalConfig?.reason || 'general';
  const venueName = authModalConfig?.venueName;

  // Contextual modal headers and descriptions
  const getContextualContent = () => {
    switch (reason) {
      case 'booking':
        return {
          icon: '🏨',
          badgeText: isAmharic ? 'የቦታ ማስያዣ አገልግሎት' : 'Verified Venue Reservation',
          badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          title: venueName
            ? isAmharic
              ? `${venueName} ለማስያዝ ይግቡ`
              : `Sign In to Book ${venueName}`
            : isAmharic
            ? 'የቦታ ማስያዣ አገልግሎት ለማግኘት ይግቡ'
            : 'Sign In to Confirm Your Booking',
          subtitle: isAmharic
            ? 'ትክክለኛ የኢትዮጵያ ዋጋዎች፣ ፈጣን የ SMS/Email ማረጋገጫ ቫውቸር እና በቴሌብር/CBE የክፍያ ዋስትና ለማግኘት ይግቡ ወይም ይመዝገቡ።'
            : 'Sign in to finalize your reservation with verified Ethiopian Birr rates, instant confirmation voucher, and flexible Telebirr / CBE payment.',
          featureHighlights: [
            isAmharic ? 'ቀጥታ ከሆቴል ማኔጅመንት ጋር የተገናኘ ማስያዣ' : 'Direct reservation with venue management',
            isAmharic ? 'በቴሌብር፣ CBE Birr ወይም ካርድ ክፍያ' : 'Pay via Telebirr, CBE Birr, or Reception',
            isAmharic ? 'ነፃ የመሰረዝ እና የቀን ለውጥ አስተዳደር' : 'Free cancellation & itinerary management',
          ],
        };
      case 'official_page':
        return {
          icon: '🌐',
          badgeText: isAmharic ? 'ኦፊሴላዊ ድረ-ገጽ እና ቀጥታ ግንኙነት' : 'Verified Official Partner Portal',
          badgeColor: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
          title: venueName
            ? isAmharic
              ? `የ ${venueName} ኦፊሴላዊ ገጽ ለመጎብኘት ይግቡ`
              : `Sign In to Visit ${venueName} Official Page`
            : isAmharic
            ? 'ወደ ኦፊሴላዊ ድረ-ገጽ ለመሄድ ይግቡ'
            : 'Sign In to Access Official Partner Websites',
          subtitle: isAmharic
            ? 'የተረጋገጡ የሆቴሎች እና ድርጅቶች ኦፊሴላዊ ድረ-ገጾች እና ቀጥታ የአድራሻ መረጃዎች ለተመዘገቡ አባላት ብቻ ክፍት ናቸው።'
            : 'Verified official venue websites, direct manager contacts, and partner privileges are reserved for registered platform members.',
          featureHighlights: [
            isAmharic ? 'የተረጋገጡ የሆቴል እና የድርጅት ኦፊሴላዊ ሊንኮች' : 'Verified direct hotel and business portal links',
            isAmharic ? 'የቀጥታ ስልክ እና የቦታ አስተዳዳሪ አድራሻ' : 'Direct general manager phone & desk contacts',
            isAmharic ? 'የአባላት ልዩ የቅናሽ ተጠቃሚነት' : 'Member-only direct booking perks & rates',
          ],
        };
      case 'ai_assistant':
        return {
          icon: '🤖',
          badgeText: isAmharic ? 'የ AI ረዳት አገልግሎት' : 'Around Ethiopia AI Concierge',
          badgeColor: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200 dark:border-purple-800',
          title: isAmharic ? 'የ AI ረዳት አገልግሎት ለማግኘት ይግቡ' : 'Sign In for AI Travel Assistance',
          subtitle: isAmharic
            ? 'ስለ ሆቴሎች፣ ቅርሶች፣ የቪዛ መመሪያ፣ የብር ምንዛሪ እና የጉዞ እቅዶች በአማርኛ፣ በኦሮምኛ፣ በትግርኛ ወይም በእንግሊዝኛ ያልተገደበ የ AI ረዳት ለማግኘት ይግቡ።'
            : 'Sign in or create a free account to get AI assistance for verified hotels, UNESCO heritage itineraries, live ETB rates, visa rules, and transport.',
          featureHighlights: [
            isAmharic ? 'በአማርኛ፣ ኦሮምኛ፣ ትግርኛ እና እንግሊዝኛ ያልተገደበ ጥያቄ' : 'Multilingual reasoning in Amharic, Oromo, Tigrinya & English',
            isAmharic ? 'የ 45+ የኢትዮጵያ ከተሞች እና የሆቴሎች የቀጥታ መረጃ' : 'Instant facts & verified rates across 45+ Ethiopian cities',
            isAmharic ? 'ለግል የተዘጋጀ የጉዞ እና የቱሪዝም እቅድ' : 'Personalized 7-day itineraries & budget calculations',
          ],
        };
      default:
        return {
          icon: '🇪🇹',
          badgeText: isAmharic ? 'የ Around Ethiopia አባልነት' : 'Around Ethiopia Membership',
          badgeColor: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
          title: isAmharic ? 'ወደ አካውንትዎ ይግቡ' : 'Sign In to Your Account',
          subtitle: isAmharic
            ? 'ነፃ አካውንት በመክፈት የሆቴል ማስያዣ፣ የ AI ረዳት እና የኢትዮጵያ ከተሞች መረጃዎችን ያግኙ።'
            : 'Access exclusive booking rates, save your favorite places, and chat with the Around Ethiopia AI Concierge.',
          featureHighlights: [
            isAmharic ? 'ቀጥታ የሆቴል እና የጉዞ ማስያዣ' : 'Direct hotel, tour & domestic flight bookings',
            isAmharic ? 'የ 24/7 AI ረዳት አገልግሎት' : '24/7 Multilingual AI concierge access',
            isAmharic ? 'የተወደዱ ቦታዎችን ማስቀመጥና ማስተዳደር' : 'Save favorites & track booking vouchers',
          ],
        };
    }
  };

  const content = getContextualContent();

  const handlePostAuthSuccess = (authenticatedUser?: { name?: string }) => {
    const displayName = authenticatedUser?.name || 'Traveler';
    setSuccessMsg(
      isAmharic
        ? `እንኳን ደህና መጡ ${displayName}! አገልግሎቱ ተከፍቶልዎታል።`
        : `Welcome back, ${displayName}! Your access is unlocked.`
    );

    setTimeout(() => {
      // If there's an onSuccess callback, trigger it
      if (authModalConfig?.onSuccess) {
        authModalConfig.onSuccess();
      }

      // If redirectUrl was specified, navigate
      if (authModalConfig?.redirectUrl) {
        router.push(authModalConfig.redirectUrl);
      }

      closeAuthModal();
    }, 700);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await login(loginEmail, loginPassword);
    setLoading(false);

    if (res.success && res.user) {
      handlePostAuthSuccess(res.user);
    } else {
      setError(res.error || (isAmharic ? 'መግባት አልተቻለም። እባክዎ ኢሜይልዎንና የይለፍ ቃልዎን ያረጋግጡ።' : 'Failed to sign in. Please verify your credentials.'));
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (regPassword !== regConfirmPassword) {
      setError(isAmharic ? 'የይለፍ ቃሎች አይመሳሰሉም።' : 'Passwords do not match. Please re-enter.');
      return;
    }

    if (regPassword.length < 6) {
      setError(isAmharic ? 'የይለፍ ቃል ቢያንስ 6 ፊደላት/ቁጥሮች መሆን አለበት።' : 'Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    const res = await register(regName, regEmail, regPassword, regRole, regCity);
    setLoading(false);

    if (res.success) {
      handlePostAuthSuccess({ name: regName });
    } else {
      setError(res.error || (isAmharic ? 'መመዝገብ አልተቻለም።' : 'Failed to create account. Please try again.'));
    }
  };

  // Demo fill helper for fast testing
  const handleQuickDemoFill = (role: 'USER' | 'BUSINESS') => {
    if (role === 'USER') {
      setLoginEmail('traveler@example.com');
      setLoginPassword('password123');
    } else {
      setLoginEmail('hotel@example.com');
      setLoginPassword('password123');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-950 rounded-3xl shadow-2xl border border-gray-200/90 dark:border-gray-800 overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">

        {/* ── Top Header Banner ────────────────────────────────────────── */}
        <div className="relative p-5 sm:p-6 pb-4 bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-950 text-white flex-shrink-0">
          {/* Close button */}
          <button
            type="button"
            onClick={closeAuthModal}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center text-sm transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            ✕
          </button>

          <div className="flex items-start gap-3.5 pr-8">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center text-2xl flex-shrink-0 shadow-inner">
              {content.icon}
            </div>
            <div>
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border mb-1.5 ${content.badgeColor}`}>
                {content.badgeText}
              </span>
              <h2 id="auth-modal-title" className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug">
                {content.title}
              </h2>
              <p className="text-xs text-emerald-100/90 leading-relaxed mt-1 line-clamp-2">
                {content.subtitle}
              </p>
            </div>
          </div>

          {/* Quick value checkmarks */}
          <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10px] text-emerald-200 font-medium">
            {content.featureHighlights.map((feat, idx) => (
              <div key={idx} className="flex items-center gap-1.5 truncate">
                <span className="text-emerald-400 font-bold">✓</span>
                <span className="truncate">{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tab Switcher: Sign In vs Create Account ──────────────────── */}
        <div className="px-5 pt-3 pb-1 border-b border-slate-200 dark:border-gray-800 bg-slate-100/80 dark:bg-gray-900/50 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => { setActiveTab('login'); setError(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white dark:bg-gray-800 text-emerald-800 dark:text-emerald-300 shadow-sm border border-slate-300 dark:border-gray-700'
                  : 'text-slate-700 hover:text-slate-950 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              {isAmharic ? 'ግባ (Sign In)' : 'Sign In'}
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('register'); setError(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white dark:bg-gray-800 text-emerald-800 dark:text-emerald-300 shadow-sm border border-slate-300 dark:border-gray-700'
                  : 'text-slate-700 hover:text-slate-950 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              {isAmharic ? 'አካውንት ይክፈቱ (Free)' : 'Create Free Account'}
            </button>
          </div>

          {activeTab === 'login' && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-700 dark:text-gray-400 font-semibold">
              <span>Demo:</span>
              <button
                type="button"
                onClick={() => handleQuickDemoFill('USER')}
                className="text-emerald-700 dark:text-emerald-400 font-extrabold hover:underline cursor-pointer"
              >
                Traveler
              </button>
            </div>
          )}
        </div>

        {/* ── Scrollable Form Container ─────────────────────────────────── */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4 bg-white dark:bg-gray-950">

          {/* Success Banner */}
          {successMsg && (
            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center gap-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-200 animate-in fade-in">
              <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs flex-shrink-0">✓</span>
              <span>{successMsg}</span>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="p-3.5 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl flex items-center justify-between gap-2 text-xs font-medium text-red-700 dark:text-red-300 animate-in fade-in">
              <div className="flex items-center gap-2">
                <span className="text-base flex-shrink-0">⚠️</span>
                <span>{error}</span>
              </div>
              {activeTab === 'login' && loginEmail && (
                <button
                  type="button"
                  onClick={() => {
                    closeAuthModal();
                    router.push(`/forgot-password?email=${encodeURIComponent(loginEmail.trim())}`);
                  }}
                  className="text-[11px] font-black underline text-red-800 dark:text-red-300 hover:text-emerald-700 dark:hover:text-emerald-400 whitespace-nowrap cursor-pointer flex-shrink-0"
                >
                  {isAmharic ? 'የይለፍ ቃል ቀይር →' : 'Reset password →'}
                </button>
              )}
            </div>
          )}

          {/* ── TAB 1: LOGIN FORM ──────────────────────────────────────── */}
          {activeTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 mb-1.5">
                  {t('login.email', 'Email Address')}
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200">
                    {t('login.password', 'Password')}
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((v) => !v)}
                    className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer font-bold"
                  >
                    {showLoginPassword ? (isAmharic ? 'ደብቅ' : 'Hide') : (isAmharic ? 'አሳይ' : 'Show')}
                  </button>
                </div>
                <input
                  type={showLoginPassword ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all font-medium"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>{t('login.loading', 'Signing in...')}</span>
                    </>
                  ) : (
                    <span>{isAmharic ? 'ግባና ቀጥል →' : 'Sign In & Continue →'}</span>
                  )}
                </button>
              </div>

              {/* Footer links: Create account & Forgot password */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-gray-800 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-slate-700 dark:text-gray-300 font-medium text-center">
                <span>{isAmharic ? 'አካውንት የለዎትም? ' : "Don't have an account yet? "}</span>
                <button
                  type="button"
                  onClick={() => { setActiveTab('register'); setError(null); }}
                  className="font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {isAmharic ? 'አዲስ ነፃ አካውንት ይክፈቱ' : 'Create Free Account'}
                </button>
                <span className="text-slate-300 dark:text-gray-600 select-none">•</span>
                <button
                  type="button"
                  onClick={() => {
                    const targetUrl = loginEmail.trim()
                      ? `/forgot-password?email=${encodeURIComponent(loginEmail.trim())}`
                      : '/forgot-password';
                    closeAuthModal();
                    router.push(targetUrl);
                  }}
                  className="font-bold text-slate-600 hover:text-emerald-700 dark:text-gray-400 dark:hover:text-emerald-400 hover:underline cursor-pointer"
                >
                  {isAmharic ? 'የይለፍ ቃል ረሱ?' : 'Forgot password?'}
                </button>
              </div>
            </form>
          ) : (
            /* ── TAB 2: REGISTER FORM ────────────────────────────────────── */
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              {/* Role Toggle */}
              <div>
                <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
                  {isAmharic ? 'የአካውንት አይነት' : 'Account Type'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegRole('USER')}
                    className={`py-2 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      regRole === 'USER'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                        : 'border-slate-300 dark:border-gray-800 text-slate-700 dark:text-gray-400 bg-slate-50 dark:bg-gray-900'
                    }`}
                  >
                    <span>🎒</span>
                    <span>{isAmharic ? 'ተጓዥ (Traveler)' : 'Traveler'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegRole('BUSINESS')}
                    className={`py-2 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      regRole === 'BUSINESS'
                        ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                        : 'border-slate-300 dark:border-gray-800 text-slate-700 dark:text-gray-400 bg-slate-50 dark:bg-gray-900'
                    }`}
                  >
                    <span>🏢</span>
                    <span>{isAmharic ? 'ድርጅት (Business)' : 'Business'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 mb-1.5">
                  {t('register.name', 'Full Name')}
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Abebe Bikila"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs sm:text-sm text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 mb-1.5">
                    {t('login.email', 'Email Address')}
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 mb-1.5">
                    {t('featured.city', 'City')}
                  </label>
                  <select
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs text-slate-950 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500 font-medium cursor-pointer"
                  >
                    {SAMPLE_CITIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {tCity(c.name)} ({c.region})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 mb-1.5">
                    {t('login.password', 'Password')}
                  </label>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-slate-900 dark:text-gray-200 mb-1.5">
                    {t('register.confirmPassword', 'Confirm')}
                  </label>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-xs text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>{t('register.loading', 'Creating account...')}</span>
                    </>
                  ) : (
                    <span>{isAmharic ? 'ይመዝገቡና አገልግሎቱን ይክፈቱ →' : 'Create Free Account & Unlock →'}</span>
                  )}
                </button>
              </div>

              {/* Toggle to Login */}
              <div className="pt-1.5 text-center text-xs text-slate-700 dark:text-gray-300 font-medium">
                <span>{isAmharic ? 'ቀድሞውንም አካውንት አለዎት? ' : 'Already have an account? '}</span>
                <button
                  type="button"
                  onClick={() => { setActiveTab('login'); setError(null); }}
                  className="font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer ml-1"
                >
                  {isAmharic ? 'ግባ' : 'Sign In'}
                </button>
              </div>
            </form>
          )}

        </div>

        {/* ── Footer Link to Full Pages ───────────────────────────────── */}
        <div className="px-5 py-3 bg-slate-100 dark:bg-gray-900/80 border-t border-slate-200 dark:border-gray-800 text-center text-xs text-slate-700 dark:text-gray-400 flex items-center justify-center gap-3 font-medium">
          <span>Around Ethiopia Secure Platform</span>
          <span>•</span>
          <button
            type="button"
            onClick={() => {
              closeAuthModal();
              const redirectParam = authModalConfig?.redirectUrl ? `?redirect=${encodeURIComponent(authModalConfig.redirectUrl)}` : '';
              router.push(`/login${redirectParam}`);
            }}
            className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer font-bold"
          >
            {isAmharic ? 'ሙሉ የመግቢያ ገጽ ክፈት →' : 'Open Full Login Page →'}
          </button>
        </div>

      </div>
    </div>
  );
}
