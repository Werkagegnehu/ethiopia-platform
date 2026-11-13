'use client';

// components/home/AISection.tsx
// Explains the AI assistant feature with multi-language and Amharic previews

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

export default function AISection() {
  const { language, t } = useLanguage();

  const isAmharic = language === 'am';

  const bullets = [
    t('aiSection.bullet1', 'Understands natural language requests'),
    t('aiSection.bullet2', 'Searches and compares real platform data'),
    t('aiSection.bullet3', 'Explains which option best matches your needs'),
    t('aiSection.bullet4', 'Clearly states when information is unavailable'),
    t('aiSection.bullet5', 'Never fabricates prices or availability'),
  ];

  const exampleQueriesByLang: Record<string, Array<{ icon: string; text: string }>> = {
    am: [
      { icon: '🏨', text: 'አዲስ አበባ ውስጥ ርካሽ ሆቴል ከዋይፋይ ጋር' },
      { icon: '🍽️', text: 'አቅራቢያዬ የት ባህላዊ ምግብ እና ቡና ይገኛል?' },
      { icon: '🏛️', text: 'የላሊበላ ውቅር አብያተ ክርስቲያናት መግቢያ ዋጋ' },
    ],
    om: [
      { icon: '🏨', text: 'Finfinnee keessaa hoteela gaarii wi-fi qabu' },
      { icon: '🍽️', text: 'Naannoo kiyya nyaata aadaa fi buna eessatti argadha?' },
      { icon: '🏛️', text: 'Gatii seensa kiliisiyaawwan Laallibalaa meeqa?' },
    ],
    ti: [
      { icon: '🏨', text: 'ኣብ ኣዲስ ኣበባ ቅሩብ ዋጋ ሆቴል ምስ ዋይፋይ' },
      { icon: '🍽️', text: 'ኣብ ከባቢይ ባህላዊ መግቢን ቡንን ኣበይ ይርከብ?' },
      { icon: '🏛️', text: 'ዋጋ መእተዊ ኣብያተ ክርስቲያን ላሊበላ' },
    ],
    so: [
      { icon: '🏨', text: 'Huteel raqiis ah oo Addis Ababa ku yaalla oo leh Wi-Fi' },
      { icon: '🍽️', text: 'Xaggee baan ka heli karaa cunto dhaqameed iyo bun?' },
      { icon: '🏛️', text: 'Qiimaha gelitaanka kaniisadaha Lalibela' },
    ],
    en: [
      { icon: '🏨', text: 'Find me a hotel under 1,500 ETB near Jimma University' },
      { icon: '🍽️', text: 'Where can I eat Ethiopian food near me right now?' },
      { icon: '🏛️', text: 'UNESCO churches in Lalibela with entrance fees' },
    ],
  };

  const exampleQueries = exampleQueriesByLang[language] ?? exampleQueriesByLang.en;

  const demoUserMsg =
    language === 'am'
      ? 'አዲስ አበባ ውስጥ ዋይፋይ እና መዋኛ ገንዳ ያለው ጥሩ ሆቴል በዋጋ አወዳድረህ አሳየኝ።'
      : language === 'om'
      ? 'Finfinnee keessatti hoteela wi-fi fi haroo dhiqannaa qabu gatiidhaan wal bira qabii naaf agarsiisi.'
      : language === 'ti'
      ? 'ኣብ ኣዲስ ኣበባ ዋይፋይን መዋገዪን ዘለዎ ጽቡቕ ሆቴል ብዋጋ ኣወዳዲርካ ኣርእየኒ።'
      : language === 'so'
      ? 'I tus huteel fiican oo Addis Ababa ku yaalla oo leh Wi-Fi iyo barkad dabbaal, adoo isbarbardhigaya qiimaha.'
      : 'Find me a great hotel in Addis Ababa with Wi-Fi and swimming pool with price comparison.';

  const demoAiTitle =
    language === 'am'
      ? '3 የተረጋገጡ ሆቴሎችን አግኝቻለሁ። እነሆ ንፅፅር:'
      : language === 'om'
      ? 'Hoteelota mirkanaa\'an 3 argadheera. Isaan kunooti:'
      : language === 'ti'
      ? '3 ዝተረጋገጹ ሆቴላት ረኺበ ኣለኹ። እነሆ ንጽጽር:'
      : language === 'so'
      ? 'Waxaan helay 3 huteel oo la xaqiijiyey. Waa kan isbarbardhigga:'
      : "I found 3 verified hotels in Addis Ababa. Here's a comparison:";

  const demoAiVerdict =
    language === 'am'
      ? 'Sheraton Addis በከፍተኛ ደረጃ (4.8★) እና በተሟላ አገልግሎቱ ቀዳሚ ምርጫ ነው።'
      : language === 'om'
      ? 'Sheraton Addis sadarkaa ol\'aanaa (4.8★) fi tajaajila guutuun filannoo kooti.'
      : language === 'ti'
      ? 'Sheraton Addis ብልዑል ደረጃ (4.8★) ዝበለጸ ምርጫ እዩ።'
      : language === 'so'
      ? 'Sheraton Addis waa xulashada ugu sarreysa (4.8★) oo leh adeegyo dhammaystiran.'
      : 'Sheraton Addis is the top match with a 4.8★ rating and premier amenities.';

  return (
    <section className="py-14 sm:py-16 bg-white dark:bg-[#0d1117] border-b border-slate-200/80 dark:border-gray-800 transition-colors duration-200" aria-labelledby="ai-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10 items-center">

          {/* Left — Feature explanation */}
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-950 dark:text-purple-300 text-xs font-black uppercase tracking-wider mb-4 border border-purple-300 dark:border-purple-800 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
              {t('aiSection.badge', 'AI-Powered')}
            </div>
            <h2 id="ai-heading" className="text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white mb-4">
              {t('aiSection.title', 'Just Ask — AI Finds the Best Match')}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed mb-6 font-semibold">
              {t('aiSection.subtitle', 'Our AI assistant understands natural language. Tell it what you need, and it searches the platform database, compares real options, and explains its recommendation.')}
            </p>

            <ul className="space-y-2.5 mb-8">
              {bullets.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                  <span className="text-emerald-600 dark:text-emerald-400 font-black mt-0.5 text-base">✓</span>
                  {point}
                </li>
              ))}
            </ul>

            <Link
              href="/ai"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-xl transition-all text-sm shadow-md cursor-pointer"
            >
              {t('aiSection.cta', 'Try AI Assistant')}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Right — Example chat interface */}
          <div className="bg-slate-50 dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-md overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-3.5 flex items-center gap-2 shadow-xs">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">🤖</div>
              <span className="text-white font-extrabold text-sm">Around Ethiopia AI</span>
              <span className="ml-auto text-xs text-purple-200 font-bold">{t('aiSection.powered', 'Powered by AI')}</span>
            </div>

            <div className="p-5 space-y-4">
              {/* Example user message */}
              <div className="flex justify-end">
                <div className="bg-purple-700 text-white rounded-2xl rounded-tr-xs px-4 py-3 text-xs sm:text-sm font-semibold max-w-sm shadow-xs">
                  {demoUserMsg}
                </div>
              </div>

              {/* Example AI response */}
              <div className="flex justify-start">
                <div className="bg-white dark:bg-gray-900 border-2 border-slate-200 dark:border-gray-800 rounded-2xl rounded-tl-xs px-4 py-3 text-sm text-slate-800 dark:text-slate-200 max-w-md shadow-sm space-y-2">
                  <p className="font-extrabold text-slate-950 dark:text-white text-xs sm:text-sm">{demoAiTitle}</p>
                  <div className="space-y-1.5 text-xs">
                    {[
                      { name: 'Sheraton Addis', price: '6,200 ETB', wifi: true, pool: true, match: true },
                      { name: 'Skylight Hotel', price: '5,400 ETB', wifi: true, pool: true, match: false },
                      { name: 'Radisson Blu',   price: '5,000 ETB', wifi: true, pool: false, match: false },
                    ].map((h) => (
                      <div key={h.name} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border ${h.match ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 font-extrabold' : 'bg-slate-100 dark:bg-gray-800 border-slate-200 dark:border-gray-700 font-medium'}`}>
                        <span className="font-extrabold w-24 text-slate-950 dark:text-white truncate">{h.name}</span>
                        <span className="text-slate-700 dark:text-slate-300 font-bold">{h.price}</span>
                        <span>{h.wifi ? '📶' : '—'}</span>
                        <span>{h.pool ? '🏊' : '—'}</span>
                        {h.match && <span className="ml-auto text-emerald-800 dark:text-emerald-300 font-black text-[11px]">✓ {t('compareSec.bestMatch', 'Best match')}</span>}
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-slate-700 dark:text-slate-300 text-xs font-semibold leading-relaxed">
                    <strong>{demoAiVerdict}</strong>
                  </p>
                </div>
              </div>

              {/* Input bar preview */}
              <div className="flex gap-2 mt-2">
                <input
                  type="text"
                  placeholder={t('aiSection.placeholder', 'Ask anything about Ethiopia...')}
                  disabled
                  className="flex-1 px-4 py-2.5 bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 rounded-xl text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium cursor-not-allowed"
                />
                <Link
                  href="/ai"
                  className="px-5 py-2.5 bg-purple-700 text-white rounded-xl text-xs sm:text-sm font-extrabold hover:bg-purple-800 transition-colors shadow-xs"
                >
                  {t('aiSection.ask', 'Ask')}
                </Link>
              </div>
            </div>

            {/* Example queries */}
            <div className="px-5 pb-4">
              <p className="text-xs font-extrabold text-slate-800 dark:text-slate-300 mb-2">{t('aiSection.try', 'Try asking:')}</p>
              <div className="flex flex-wrap gap-1.5">
                {exampleQueries.map((q) => (
                  <Link
                    key={q.text}
                    href={`/ai?q=${encodeURIComponent(q.text)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-900 border border-slate-300 dark:border-gray-700 hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/40 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 transition-all shadow-2xs"
                  >
                    <span>{q.icon}</span>
                    <span>{q.text}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
