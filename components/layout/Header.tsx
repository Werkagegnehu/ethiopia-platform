'use client';

// components/layout/Header.tsx
// Navigation with auth state, dark mode toggle, and language switcher

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage, SUPPORTED_LANGUAGES } from '@/context/LanguageContext';

const SERVICE_LINKS = [
  { labelKey: 'nav.book',       label: 'Book Stays & Tours',   descKey: 'nav.book.desc',       desc: 'Hotels, lodges, guided tours & domestic flights', badge: '🏨', href: '/book' },
  { labelKey: 'nav.tourism',   label: 'Tourism Attractions', descKey: 'nav.tourism.desc',   desc: 'UNESCO heritage, national parks & cultural sights', badge: '🏛️', href: '/tourism' },
  { labelKey: 'nav.foodGuide',  label: 'Ethiopian Food',      descKey: 'nav.foodGuide.desc',  desc: 'Traditional cuisine, injera & coffee ceremonies',  badge: '🍲', href: '/food' },
  { labelKey: 'nav.airlines',   label: 'Ethiopian Airlines',  descKey: 'nav.airlines.desc',   desc: 'Domestic flights, routes & airport hubs',          badge: '✈️', href: '/airlines' },
];

const MAIN_NAV_LINKS = [
  { labelKey: 'nav.aboutEthiopia', label: 'About Ethiopia', href: '/about-ethiopia', badge: '🇪🇹' },
  { labelKey: 'nav.cities',        label: 'Cities',         href: '/cities',         badge: '🏙️' },
  { labelKey: 'nav.explore',       label: 'Explorer',       href: '/search',         badge: '🧭' },
];

// ── Moon / Sun SVG icons ──────────────────────────────────────
function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M12 3v1m0 16v1m8-9h1M3 12H2m15.364-6.364l.707.707M5.636 18.364l-.707-.707M18.364 18.364l-.707-.707M5.636 5.636l-.707-.707M12 7a5 5 0 100 10A5 5 0 0012 7z" />
    </svg>
  );
}
function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M21 12.79A9 9 0 1111.21 3a7 7 0 0010 9.79z" />
    </svg>
  );
}
function GlobeIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M12 2a10 10 0 100 20A10 10 0 0012 2zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" />
    </svg>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen]     = useState(false);
  const [langOpen, setLangOpen]         = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const langRef                         = useRef<HTMLDivElement>(null);
  const servicesRef                     = useRef<HTMLDivElement>(null);

  const { user, logout }            = useAuth();
  const { theme, toggleTheme }      = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const pathname                    = usePathname();

  const currentLang = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0];
  const isServicesActive = SERVICE_LINKS.some((s) => pathname === s.href || pathname.startsWith(s.href));

  // Close dropdowns on outside click
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg border-b border-gray-200/50 dark:border-gray-800/50 shadow-[0_4px_30px_rgba(0,0,0,0.03)] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ─────────────────────────────────────────── */}
          <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 text-white font-bold text-xl select-none shadow-lg shadow-purple-500/30 group-hover:shadow-purple-500/50 group-hover:-translate-y-0.5 transition-all duration-300">
              A
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-extrabold text-gray-900 dark:text-white text-lg tracking-tight group-hover:text-purple-600 transition-colors">Around</span>
              <span className="font-bold text-purple-600 text-[10px] tracking-[0.2em] uppercase">Ethiopia</span>
            </div>
          </Link>

          {/* ── Desktop Nav ───────────────────────────────────── */}
          <nav className="hidden lg:flex items-center gap-1.5">
            {/* Services Dropdown */}
            <div ref={servicesRef} className="relative">
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                onMouseEnter={() => setServicesOpen(true)}
                className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 group cursor-pointer ${
                  isServicesActive
                    ? 'text-green-950 bg-yellow-400 dark:bg-yellow-500 shadow-sm ring-1 ring-yellow-500/50'
                    : 'text-green-800 hover:text-green-950 hover:bg-yellow-100 dark:text-green-400 dark:hover:bg-yellow-900/30'
                }`}
              >
                <span className="text-[14px]">✨</span>
                <span>{t('nav.services', 'Services')}</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${servicesOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Dropdown panel */}
              {servicesOpen && (
                <div
                  onMouseLeave={() => setServicesOpen(false)}
                  className="absolute left-0 top-full mt-1.5 w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 mb-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                      {t('nav.services', 'Services')}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {t('nav.services.desc', 'Bookings, tourism, authentic food & airlines')}
                    </p>
                  </div>
                  {SERVICE_LINKS.map((sub) => {
                    const isSubActive = pathname === sub.href || (pathname.startsWith(sub.href) && sub.href !== '/');
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setServicesOpen(false)}
                        className={`flex items-start gap-3 p-2.5 rounded-xl transition-all ${
                          isSubActive
                            ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-900 dark:text-yellow-300'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-800 dark:text-gray-200'
                        }`}
                      >
                        <span className="text-xl p-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg flex-shrink-0">
                          {sub.badge}
                        </span>
                        <div>
                          <p className="text-xs font-bold leading-tight flex items-center gap-1.5">
                            {t(sub.labelKey, sub.label)}
                            {isSubActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                            {t(sub.descKey, sub.desc)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Main links: About Ethiopia, Cities, Explorer */}
            {MAIN_NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 group ${
                    isActive
                      ? 'text-green-950 bg-yellow-400 dark:bg-yellow-500/80 dark:text-green-900 shadow-sm ring-1 ring-yellow-500/50'
                      : 'text-green-800 hover:text-green-950 hover:bg-yellow-100 dark:text-green-400 dark:hover:bg-yellow-900/30'
                  }`}
                >
                  {link.badge && <span className="text-[14px]">{link.badge}</span>}
                  <span>{t(link.labelKey, link.label)}</span>
                </Link>
              );
            })}
          </nav>

          {/* ── Right Controls ──────────────────────────────── */}
          <div className="hidden lg:flex items-center gap-2">

            {/* Dark mode toggle */}
            <button
              id="btn-theme-toggle"
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:text-gray-200 dark:hover:bg-gray-800 transition-colors"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>

            {/* Language picker */}
            <div ref={langRef} className="relative">
              <button
                id="btn-lang-toggle"
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-white dark:hover:text-gray-200 dark:hover:bg-gray-800 transition-colors"
                aria-label="Change language"
              >
                <GlobeIcon />
                <span className="hidden sm:inline">{currentLang.nativeLabel}</span>
                <span className="text-[10px] text-gray-400">▾</span>
              </button>

              {langOpen && (
                <div
                  className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 z-50"
                  role="menu"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      role="menuitem"
                      onClick={() => { setLanguage(lang.code); setLangOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${language === lang.code ? 'text-purple-700 dark:text-purple-400 font-semibold' : 'text-gray-700 dark:text-white'}`}
                    >
                      <span>{lang.flag}</span>
                      <span className="flex-1">{lang.nativeLabel}</span>
                      {language === lang.code && (
                        <svg className="w-3.5 h-3.5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Auth */}
            {user ? (
              <div className="flex items-center gap-2">
                {(() => {
                  const getDashboardHref = (role?: string) => {
                    switch (role) {
                      case 'ADMIN': return '/admin';
                      case 'BUSINESS': return '/business-dashboard';
                      case 'VERIFIER': return '/verifier-dashboard';
                      case 'SUPPORT': return '/support-dashboard';
                      default: return '/dashboard';
                    }
                  };
                  const dashHref = getDashboardHref(user.role);
                  return (
                    <Link
                      href={dashHref}
                      className="flex items-center gap-2 bg-slate-50 hover:bg-purple-50/50 border border-slate-300 hover:border-purple-300 dark:bg-gray-900 dark:border-gray-700 dark:hover:bg-purple-950/40 rounded-xl px-3 py-1.5 transition group"
                    >
                      <div className="w-7 h-7 rounded-full bg-purple-600 text-white font-bold text-xs flex items-center justify-center overflow-hidden flex-shrink-0">
                        {user.avatar ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          user.name.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="text-left leading-tight">
                        <span className="block text-xs font-bold text-slate-900 dark:text-white group-hover:text-purple-700 dark:group-hover:text-purple-400 transition truncate max-w-[110px]">
                          {user.name}
                        </span>
                        <span className="block text-[10px] text-purple-700 dark:text-purple-400 font-bold uppercase">
                          Dashboard →
                        </span>
                      </div>
                    </Link>
                  );
                })()}
                <button
                  type="button"
                  onClick={logout}
                  className="px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-300 dark:border-gray-700 rounded-lg transition-colors cursor-pointer"
                >
                  {t('nav.logout', 'Log out')}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login"
                  className="px-4 py-2 text-sm font-medium text-purple-600 hover:text-purple-800 dark:text-white dark:hover:text-gray-200 transition-colors">
                  {t('nav.login', 'Log in')}
                </Link>
                <Link href="/register"
                  className="px-4 py-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors shadow-sm">
                  {t('nav.signup', 'Sign up')}
                </Link>
              </div>
            )}
          </div>

          {/* ── Mobile: theme + hamburger ────────────────────── */}
          <div className="lg:hidden flex items-center gap-1">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800 transition-colors"
            >
              {mobileOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ───────────────────────────────────────── */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-100 dark:border-gray-800 py-3 space-y-2">
            {/* Services Group */}
            <div className="bg-gray-50 dark:bg-gray-900/60 rounded-2xl p-2.5 border border-gray-100 dark:border-gray-800">
              <div className="px-2 py-1 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  ✨ {t('nav.services', 'Services')}
                </span>
                <span className="text-[10px] text-gray-400">4 services</span>
              </div>
              <div className="space-y-1 mt-1">
                {SERVICE_LINKS.map((link) => {
                  const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/');
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-yellow-400 text-green-950 font-bold'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-gray-800'
                      }`}
                    >
                      <span className="text-base">{link.badge}</span>
                      <span className="flex-1">{t(link.labelKey, link.label)}</span>
                      <span className="text-gray-400 text-[10px]">→</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Main Links */}
            {MAIN_NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || (pathname.startsWith(link.href) && link.href !== '/');
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-yellow-400 text-green-950 font-bold'
                      : 'text-green-800 dark:text-green-400 hover:bg-yellow-100 dark:hover:bg-yellow-900/30'
                  }`}
                >
                  <span className="text-base">{link.badge}</span>
                  <span>{t(link.labelKey, link.label)}</span>
                </Link>
              );
            })}

            {/* Mobile Language Picker */}
            <div className="px-3 py-2">
              <p className="text-[10px] font-bold text-gray-400 uppercase mb-1.5">{t('nav.language', 'Language')}</p>
              <div className="flex flex-wrap gap-1.5">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button key={lang.code} type="button"
                    onClick={() => setLanguage(lang.code)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${language === lang.code ? 'bg-purple-600 text-white border-purple-600' : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:hover:bg-gray-700'}`}>
                    <span>{lang.flag}</span>
                    <span>{lang.nativeLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 mt-2">
              {user ? (
                <div className="space-y-2">
                  <div className="px-3 py-2 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-purple-600 text-white font-bold text-xs flex items-center justify-center">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
                        <p className="text-[10px] text-slate-600 dark:text-gray-400">{user.email}</p>
                      </div>
                    </div>
                    <button onClick={() => { logout(); setMobileOpen(false); }}
                      className="text-xs font-bold text-red-600 hover:underline px-2 py-1 cursor-pointer">
                      {t('nav.logout', 'Log out')}
                    </button>
                  </div>
                  {(() => {
                    const getDashboardHref = (role?: string) => {
                      switch (role) {
                        case 'ADMIN': return '/admin';
                        case 'BUSINESS': return '/business-dashboard';
                        case 'VERIFIER': return '/verifier-dashboard';
                        case 'SUPPORT': return '/support-dashboard';
                        default: return '/dashboard';
                      }
                    };
                    return (
                      <Link
                        href={getDashboardHref(user.role)}
                        onClick={() => setMobileOpen(false)}
                        className="w-full py-2.5 px-4 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold text-center block transition shadow-sm"
                      >
                        Open {user.role === 'ADMIN' ? 'Admin' : user.role === 'BUSINESS' ? 'Business' : user.role === 'VERIFIER' ? 'Verifier' : user.role === 'SUPPORT' ? 'Support' : 'Traveler'} Dashboard →
                      </Link>
                    );
                  })()}
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link href="/login" onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 text-sm font-medium text-purple-600 hover:bg-purple-50 dark:text-white dark:hover:bg-gray-800 rounded-lg text-center">
                    {t('nav.login', 'Log in')}
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg text-center shadow-sm">
                    {t('nav.signup', 'Sign up')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
