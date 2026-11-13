'use client';

// components/home/ForBusinessSection.tsx
// Explains the business listing / registration feature
// Fully internationalized for Amharic and other supported languages.

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function ForBusinessSection() {
  const { t } = useLanguage();

  const benefits = [
    {
      icon: '📍',
      title: t('biz.benefit1.title', 'Get Discovered'),
      desc: t('biz.benefit1.desc', 'Put your business in front of thousands of people searching in your city.'),
    },
    {
      icon: '📊',
      title: t('biz.benefit2.title', 'Manage Your Profile'),
      desc: t('biz.benefit2.desc', 'Add services, prices, opening hours, photos, and keep your information current.'),
    },
    {
      icon: '⭐',
      title: t('biz.benefit3.title', 'Collect Reviews'),
      desc: t('biz.benefit3.desc', 'Receive customer feedback and build credibility with authentic reviews.'),
    },
    {
      icon: '📈',
      title: t('biz.benefit4.title', 'Track Performance'),
      desc: t('biz.benefit4.desc', 'See how many people viewed, clicked, and contacted your business.'),
    },
  ];

  return (
    <section className="py-14 bg-emerald-700" aria-labelledby="business-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 items-center">

          {/* Left — CTA */}
          <div>
            <p className="text-emerald-300 text-sm font-semibold uppercase tracking-wider mb-1">
              {t('biz.badge', 'For Business Owners')}
            </p>
            <h2 id="business-heading" className="text-2xl sm:text-3xl font-bold text-white mb-4">
              {t('biz.title', 'Grow Your Business with Around Ethiopia')}
            </h2>
            <p className="text-emerald-100 text-base leading-relaxed mb-8">
              {t('biz.subtitle', 'Register your hotel, restaurant, clinic, shop, or any service and immediately reach customers actively searching in your area. Free to get started.')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/business-dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white dark:bg-white text-emerald-900 dark:text-emerald-950 font-extrabold rounded-xl hover:bg-emerald-50 transition-colors text-sm shadow-md"
              >
                {t('biz.listFree', 'List Your Business Free')}
              </Link>
              <Link
                href="/business-dashboard?tab=new"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border-2 border-emerald-300 text-white font-bold rounded-xl hover:bg-emerald-600 transition-colors text-sm"
              >
                {t('biz.howItWorks', 'Learn How It Works')}
              </Link>
            </div>
          </div>

          {/* Right — Benefits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {benefits.map((b) => (
              <div key={b.title} className="bg-emerald-600/90 border border-emerald-500/40 rounded-2xl p-5 hover:bg-emerald-500/90 transition-colors">
                <span className="text-3xl block mb-3">{b.icon}</span>
                <h3 className="text-white font-bold mb-1 text-base">{b.title}</h3>
                <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
