'use client';

// components/layout/Footer.tsx
// Site-wide footer — fully internationalized for all supported languages.

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  const footerLinks = {
    [t('nav.tourism', 'Travel & Tourism')]: [
      { label: t('nav.tourism', 'Tourism Attractions'),     href: '/tourism'            },
      { label: t('nav.aboutEthiopia', 'About Ethiopia'),   href: '/about-ethiopia'     },
      { label: t('nav.foodGuide', 'Ethiopian Food Guide'), href: '/food'               },
      { label: t('nav.gallery', 'Photo Gallery'),          href: '/gallery'            },
      { label: t('nav.airlines', 'Ethiopian Airlines'),    href: '/airlines'           },
    ],
    [t('footer.platform', 'Platform')]: [
      { label: t('footer.cities', 'Cities'),            href: '/cities'             },
      { label: t('footer.categories', 'Categories'),    href: '/search'             },
      { label: t('footer.aiAssistant', 'AI Assistant'), href: '/ai'                 },
      { label: t('footer.listBusiness', 'List Your Business'), href: '/business-dashboard' },
      { label: t('footer.dashboard', 'Business Dashboard'),    href: '/business-dashboard' },
    ],
    [t('footer.support', 'Support')]: [
      { label: t('footer.helpCenter', 'Help Center'),      href: '/help'            },
      { label: t('footer.contactUs', 'Contact Us'),        href: '/contact'         },
      { label: t('footer.reportIssue', 'Report an Issue'), href: '/report'          },
      { label: t('footer.dataCorrect', 'Data Correction'), href: '/data-correction' },
    ],
    [t('footer.legal', 'Legal')]: [
      { label: t('footer.privacy', 'Privacy Policy'),    href: '/privacy' },
      { label: t('footer.terms', 'Terms of Service'),    href: '/terms'   },
      { label: t('footer.cookies', 'Cookie Policy'),     href: '/cookies' },
    ],
  };

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* ── Top Section ────────────────────────────────────── */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 pb-10 border-b border-gray-800">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-500 text-white font-bold text-lg">
                A
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-bold text-white text-base">Around</span>
                <span className="font-semibold text-emerald-400 text-xs tracking-widest uppercase">Ethiopia</span>
              </div>
            </Link>
            <p className="text-sm text-gray-400 max-w-xs leading-relaxed">
              {t('hero.subtitle', 'Discover places, services, businesses and experiences across Ethiopia.')}
            </p>
            {/* Social links */}
            <div className="flex items-center gap-3 mt-4">
              {[
                { label: 'Telegram', icon: '✈️', href: '#' },
                { label: 'Facebook', icon: 'f',  href: '#' },
                { label: 'Instagram',icon: '📷', href: '#' },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-lg bg-gray-800 hover:bg-emerald-600 flex items-center justify-center text-sm transition-colors"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group}>
              <h3 className="text-white font-semibold text-sm mb-3">{group}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-gray-400 hover:text-emerald-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ── Bottom Bar ──────────────────────────────────────── */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Around Ethiopia. {t('footer.rights', 'All rights reserved.')}</p>
          <p className="flex items-center gap-1">
            {t('footer.builtWith', 'Built with ❤️ for Ethiopia')}
          </p>
        </div>
      </div>
    </footer>
  );
}
