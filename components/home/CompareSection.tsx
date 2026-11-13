'use client';

// components/home/CompareSection.tsx
// Explains the price comparison and facilities comparison features
// Fully translated for Amharic and other supported languages.

import { useLanguage } from '@/context/LanguageContext';

export default function CompareSection() {
  const { t } = useLanguage();

  const compareFeatures = [
    {
      icon: '💰',
      title: t('compareSec.priceTitle', 'Price Comparison'),
      description: t('compareSec.priceDesc', 'Compare prices across hotels, apartments, services and more — always with verified sources in ETB.'),
    },
    {
      icon: '📋',
      title: t('compareSec.facTitle', 'Facilities Comparison'),
      description: t('compareSec.facDesc', 'Side-by-side comparison of Wi-Fi, parking, meals, pools, and hundreds of category attributes.'),
    },
    {
      icon: '⭐',
      title: t('compareSec.ratingsTitle', 'Ratings & Reviews'),
      description: t('compareSec.ratingsDesc', 'See aggregated ratings and read verified traveler reviews from Google Travel before you decide.'),
    },
    {
      icon: '📍',
      title: t('compareSec.distTitle', 'Distance & Location'),
      description: t('compareSec.distDesc', 'Instantly see which option is closest to you or to key hubs like universities, airports, or hospitals.'),
    },
  ];

  return (
    <section className="py-14 sm:py-16 bg-slate-50 dark:bg-[#0d1117] border-b border-slate-200 dark:border-gray-800 transition-colors duration-200" aria-labelledby="compare-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-wider mb-1">
            {t('compareSec.badge', 'Smart Comparison')}
          </p>
          <h2 id="compare-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white mb-3">
            {t('compareSec.title', "Don't Guess — Compare")}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-semibold">
            {t('compareSec.subtitle', 'Around Ethiopia lets you compare businesses side-by-side on price, facilities, distance, and ratings — so you always make an informed choice.')}
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {compareFeatures.map((feature) => (
            <div
              key={feature.title}
              className="bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 p-6 shadow-xs hover:shadow-md hover:border-emerald-500 transition-all"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="font-extrabold text-slate-950 dark:text-white text-base mb-2">{feature.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Example comparison table */}
        <div className="mt-10 bg-white dark:bg-[#161b22] rounded-2xl border-2 border-slate-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-gray-800 bg-slate-100 dark:bg-gray-900">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              {t('compareSec.exampleTitle', 'Example: "Hotels in Ethiopia with Wi-Fi and swimming pool"')}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 dark:bg-gray-900 text-xs text-slate-700 dark:text-slate-300 font-extrabold uppercase tracking-wide border-b border-slate-200 dark:border-gray-800">
                <tr>
                  <th className="px-5 py-3.5 text-left">{t('compareSec.hotel', 'Hotel')}</th>
                  <th className="px-4 py-3.5 text-right">{t('compare.priceFrom', 'Price / night')}</th>
                  <th className="px-4 py-3.5 text-center">{t('compareSec.distance', 'Distance')}</th>
                  <th className="px-4 py-3.5 text-center">{t('compareSec.wifi', 'Wi-Fi')}</th>
                  <th className="px-4 py-3.5 text-center">{t('compareSec.pool', 'Pool')}</th>
                  <th className="px-4 py-3.5 text-center">{t('compareSec.breakfast', 'Breakfast')}</th>
                  <th className="px-4 py-3.5 text-left">{t('compareSec.availability', 'Availability')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                {[
                  { name: 'Sheraton Addis', price: '6,200 ETB', dist: '1.2 km', wifi: true,  pool: true,  breakfast: true,  avail: t('compareSec.available', 'Available'), best: true  },
                  { name: 'Haile Resort',   price: '4,500 ETB', dist: '2.1 km', wifi: true,  pool: true,  breakfast: true,  avail: t('compareSec.available', 'Available'), best: false },
                  { name: 'Kuriftu Resort', price: '5,000 ETB', dist: '500 m',  wifi: true,  pool: true,  breakfast: false, avail: t('compareSec.limited', 'Limited'),   best: false },
                ].map((row) => (
                  <tr key={row.name} className={row.best ? 'bg-emerald-50/90 dark:bg-emerald-950/40' : 'hover:bg-slate-50 dark:hover:bg-gray-800/40'}>
                    <td className="px-5 py-3 font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                      {row.name}
                      {row.best && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-300 text-xs font-black border border-emerald-300 dark:border-emerald-800">
                          ✓ {t('compareSec.bestMatch', 'Best match')}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-black text-slate-900 dark:text-slate-100">{row.price}</td>
                    <td className="px-4 py-3 text-center text-slate-700 dark:text-slate-300 font-bold">{row.dist}</td>
                    <td className="px-4 py-3 text-center">{row.wifi  ? '✅' : '❌'}</td>
                    <td className="px-4 py-3 text-center">{row.pool  ? '✅' : '❌'}</td>
                    <td className="px-4 py-3 text-center">{row.breakfast ? '✅' : '❌'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${row.avail === t('compareSec.available', 'Available') ? 'bg-green-100 dark:bg-green-950 text-green-900 dark:text-green-300 border border-green-300 dark:border-green-800' : 'bg-yellow-100 dark:bg-yellow-950 text-yellow-900 dark:text-yellow-300 border border-yellow-300 dark:border-yellow-800'}`}>
                        {row.avail}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
}
