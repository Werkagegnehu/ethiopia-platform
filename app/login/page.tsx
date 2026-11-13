'use client';

// app/login/page.tsx — Fully functional Login Page
// Internationalized for English, Amharic (አማርኛ), and other supported languages.
// Supports ?redirect= and contextual ?reason= alerts for booking, official page & AI concierge.

import { useState, Suspense } from 'react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '';
  const reason = searchParams.get('reason') || '';

  const { login, user } = useAuth();
  const { t, language } = useLanguage();
  const isAmharic = language === 'am';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    const roleRedirect: Record<string, string> = {
      ADMIN: '/admin',
      BUSINESS: '/business-dashboard',
      VERIFIER: '/verifier-dashboard',
      SUPPORT: '/support-dashboard',
      USER: '/dashboard',
    };

    if (result.success) {
      setSuccess(true);
      setTimeout(() => {
        if (redirectUrl) {
          router.push(redirectUrl);
        } else {
          router.push(roleRedirect[result.user?.role || ''] || '/');
        }
      }, 900);
    } else {
      setError(result.error || 'Failed to sign in. Please verify your credentials.');
    }
  };

  const getReasonBanner = () => {
    if (reason === 'booking') {
      return {
        icon: '🏨',
        title: isAmharic ? 'የቦታ ማስያዣ አገልግሎት' : 'Reservation Sign-In Required',
        desc: isAmharic
          ? 'ቦታዎን ለማረጋገጥ እና የቫውቸር ኮድ ለመቀበል እባክዎ መጀመሪያ ይግቡ።'
          : 'Please sign in to confirm and lock in your reservation with verified rates.',
      };
    }
    if (reason === 'official_page') {
      return {
        icon: '🌐',
        title: isAmharic ? 'ኦፊሴላዊ ገጽ መዳረሻ' : 'Official Portal Member Access',
        desc: isAmharic
          ? 'የተረጋገጡ የሆቴሎች ኦፊሴላዊ ድረ-ገጾችን ለመጎብኘት እባክዎ ይግቡ።'
          : 'Sign in to access verified official websites and direct manager desks.',
      };
    }
    if (reason === 'ai_assistant') {
      return {
        icon: '🤖',
        title: isAmharic ? 'የ AI ረዳት አገልግሎት' : 'AI Concierge Access',
        desc: isAmharic
          ? 'ከ AI ረዳቱ ጋር በአማርኛ ወይም በእንግሊዝኛ ለመወያየት እባክዎ ይግቡ።'
          : 'Sign in or register to get AI travel assistance and personalized itineraries.',
      };
    }
    return null;
  };

  const reasonBanner = getReasonBanner();

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-16 bg-slate-50 dark:bg-[#0d1117] transition-colors">
      <div className="bg-white dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-xl p-8 sm:p-10 w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-3 shadow-xs">
            {reasonBanner ? reasonBanner.icon : '👋'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
            {t('login.welcome', 'Welcome back')}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-sm mt-1 font-semibold">
            {t('login.subtitle', 'Log in to explore and save your favorite Ethiopian places')}
          </p>
        </div>

        {/* Contextual Reason Banner */}
        {reasonBanner && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border-2 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 text-xs flex items-start gap-3">
            <span className="text-xl flex-shrink-0">{reasonBanner.icon}</span>
            <div>
              <p className="font-extrabold text-xs text-emerald-950 dark:text-emerald-200">{reasonBanner.title}</p>
              <p className="text-[11px] text-emerald-900 dark:text-emerald-300 mt-0.5 leading-relaxed font-medium">{reasonBanner.desc}</p>
            </div>
          </div>
        )}

        {/* If already logged in */}
        {user && !success && (
          <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-2xl p-4 text-center mb-6">
            <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
              {t('login.loggedInAs', 'You are currently logged in as')} <strong>{user.name}</strong> ({user.role}).
            </p>
            <div className="mt-3 flex gap-2 justify-center flex-wrap">
              {redirectUrl ? (
                <Link
                  href={redirectUrl}
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-extrabold hover:bg-emerald-700 shadow-xs"
                >
                  Continue to Destination →
                </Link>
              ) : (
                <Link
                  href={
                    user.role === 'ADMIN' ? '/admin' :
                    user.role === 'BUSINESS' ? '/business-dashboard' :
                    user.role === 'VERIFIER' ? '/verifier-dashboard' :
                    user.role === 'SUPPORT' ? '/support-dashboard' :
                    '/dashboard'
                  }
                  className="px-4 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-extrabold hover:bg-emerald-700 shadow-xs"
                >
                  Open {user.role} Dashboard →
                </Link>
              )}
              <Link
                href="/"
                className="px-4 py-1.5 bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-700 text-slate-800 dark:text-gray-200 rounded-lg text-xs font-bold hover:bg-slate-50 dark:hover:bg-gray-700"
              >
                {t('login.goHome', 'Homepage')}
              </Link>
            </div>
          </div>
        )}

        {/* Success Banner */}
        {success && (
          <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 rounded-2xl p-4 mb-6 text-sm font-bold flex items-center gap-3">
            <span className="text-xl">✓</span>
            <div>
              <p>{t('login.success', 'Welcome back! Logging you in...')}</p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                {redirectUrl ? 'Redirecting to your destination...' : t('login.redirect', 'Redirecting to your dashboard...')}
              </p>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-700 text-red-900 dark:text-red-200 rounded-2xl p-4 mb-6 text-xs sm:text-sm font-bold flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <span className="text-base flex-shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
            {email && (
              <Link
                href={`/forgot-password?email=${encodeURIComponent(email.trim())}`}
                className="text-xs font-black underline text-red-800 dark:text-red-300 hover:text-emerald-700 dark:hover:text-emerald-400 whitespace-nowrap cursor-pointer flex-shrink-0"
              >
                {isAmharic ? 'የይለፍ ቃል ቀይር →' : 'Reset password →'}
              </Link>
            )}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider mb-1.5">
              {t('login.email', 'Email Address')}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-black text-slate-900 dark:text-gray-200 uppercase tracking-wider">
                {t('login.password', 'Password')}
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer font-bold"
              >
                {showPassword ? t('login.hide', 'Hide') : t('login.show', 'Show')}
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all text-slate-950 dark:text-white placeholder:text-slate-400 dark:placeholder:text-gray-500 font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md text-sm transition-all duration-150 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>{t('login.loading', 'Signing in...')}</span>
              </>
            ) : (
              <span>{t('login.submit', 'Sign in to Account')}</span>
            )}
          </button>
        </form>

        {/* Footer links: Register & Forgot password */}
        <div className="text-center mt-6 pt-6 border-t border-slate-200 dark:border-gray-800">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-slate-700 dark:text-gray-300 font-medium">
            <span>{t('login.noAccount', "Don't have an account?")}</span>
            <Link
              href={redirectUrl ? `/register?redirect=${encodeURIComponent(redirectUrl)}` : '/register'}
              className="font-extrabold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              {t('login.create', 'Create account')}
            </Link>
            <span className="text-slate-300 dark:text-gray-600 select-none">•</span>
            <Link
              href={email.trim() ? `/forgot-password?email=${encodeURIComponent(email.trim())}` : '/forgot-password'}
              className="font-bold text-slate-600 hover:text-emerald-700 dark:text-gray-400 dark:hover:text-emerald-400 hover:underline"
            >
              {isAmharic ? 'የይለፍ ቃል ረሱ?' : 'Forgot password?'}
            </Link>
          </div>
        </div>

      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div className="p-16 text-center text-xs text-gray-500">Loading sign in...</div>}>
        <LoginContent />
      </Suspense>
      <Footer />
    </>
  );
}
