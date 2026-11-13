'use client';

// components/ai/FloatingAIWidget.tsx
// Persistent floating AI Assistant widget mounted at the bottom-right of every page.
// Multilingual intelligence supporting English, Amharic (አማርኛ), Afaan Oromoo, Tigrinya (ትግርኛ), and Somali (Soomaali).
// Powered by the comprehensive aiAssistantEngine for organized, factual, and complete information dossiers.

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useLanguage, type LanguageCode } from '@/context/LanguageContext';
import { generateStructuredAIResponse } from '@/lib/aiAssistantEngine';
import AIMessageContent from '@/components/ai/AIMessageContent';
import type { AIMessage } from '@/types';

function formatETBPrice(amount: number): string {
  return new Intl.NumberFormat('en-ET').format(amount);
}

export default function FloatingAIWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, openAuthModal } = useAuth();
  const { language, setLanguage, t } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [guestQueriesCount, setGuestQueriesCount] = useState(0);

  const getWelcomeMessage = (lang: LanguageCode): string => {
    switch (lang) {
      case 'am':
        return `🇪🇹 **ሰላም! እኔ የ Around Ethiopia AI ረዳት ነኝ።**
ስለ ሆቴሎች፣ ቅርሶች፣ ዋጋዎች፣ ቪዛ፣ ትራንስፖርት እና ባህላዊ ምግቦች ዝርዝር መረጃዎችን በአማርኛ፣ በAfaan Oromoo፣ በትግርኛ፣ በSoomaali ወይም በእንግሊዝኛ መጠየቅ ይችላሉ!`;
      case 'om':
        return `🇪🇹 **Nagaa! Ani Gargaaraa AI Around Ethiopia ti.**
Waa'ee hoteelota, bakkeewwan seenaa, gatii, viizaa, geejjiba fi aadaa Itoophiyaa afaan feetaniin na gaafadhaa!`;
      case 'ti':
        return `🇪🇹 **ሰላም! ኣነ Around Ethiopia ናይ AI ረዳኢ ኢየ።**
ብዛዕባ ሆቴላት፣ ቅርስታት፣ ዋጋታት፣ ቪዛ፣ መጓዓዝያን ናይ ጉዕዞ ሓበሬታን ብትግርኛ ወይ ብዝደለኹሞ ቋንቋ ሕተቱኒ!`;
      case 'so':
        return `🇪🇹 **Nabad! Waxaan ahay Caawiyahaaga AI ee Around Ethiopia.**
I weydii wax ku saabsan hudheelada, goobaha taariikhiga ah, qiimaha, fiisaha, ama safarka af-Soomaali ama luqad kasta!`;
      default:
        return `🇪🇹 **Selam! I am your Around Ethiopia AI Concierge.**
Ask me anything about verified hotels, heritage sites, live ETB prices, entry visas, local transport with the Ride app, or authentic coffee and cultural dining!`;
    }
  };

  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: 'widget-welcome',
      role: 'assistant',
      content: getWelcomeMessage(language),
      timestamp: new Date().toISOString(),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Update welcome greeting when language changes if chat is clean
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length <= 1) {
        return [
          {
            id: 'widget-welcome',
            role: 'assistant',
            content: getWelcomeMessage(language),
            timestamp: new Date().toISOString(),
          },
        ];
      }
      return prev;
    });
  }, [language]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // If user is already on the full /ai page, do not render floating widget
  if (pathname === '/ai') {
    return null;
  }

  const suggestionsByLang: Record<LanguageCode, string[]> = {
    en: [
      '🏨 5-star hotels with pool',
      '🏛️ Lalibela heritage guide & entry',
      '☕ Authentic coffee in Piazza',
      '🛂 Ethiopian visa & entry guide',
      '💵 Currency, ATMs & Telebirr',
      '🚕 How to get around with Ride app',
      '💚 Stays under 4,500 ETB',
    ],
    am: [
      '🏨 አዲስ አበባ ውስጥ ምርጥ ባለ 5 ኮከብ ሆቴል',
      '🏛️ የላሊበላ ውቅር አብያተ ክርስቲያናት',
      '☕ ምርጥ ባህላዊ የቡና ሥነ-ሥርዓት',
      '🛂 የቪዛ እና የመግቢያ መመሪያ',
      '💵 የብር ምንዛሪ እና የቴሌብር ክፍያ',
      '🚕 የራይድ እና ታክሲ ትራንስፖርት',
      '💚 ተመጣጣኝ ማረፊያዎች',
    ],
    om: [
      '🏨 Finfinnee keessatti hoteela urjii 5',
      '🏛️ Hambaawwan seenaa Laallibalaa',
      '☕ Sirna buna aadaa Itoophiyaa',
      '🛂 Viizaa fi seensa Itoophiyaa',
      '💵 Gatii Birrii fi kaffaltii Telebirr',
      '🚕 Geejjiba Ride fi Feres',
      '💚 Hoteelota gatiin isaanii madaalawaa',
    ],
    ti: [
      '🏨 ኣብ ኣዲስ ኣበባ ዝበለጸ 5 ኮኾብ ሆቴል',
      '🏛️ ዑደት ቅርስታት ላሊበላ',
      '☕ ባህላዊ ስርዓተ ቡን ኢትዮጵያ',
      '🛂 መምርሒ ቪዛን ኣታእታውን',
      '💵 ባንኪ፣ ቅርሽን ቴሌብርን',
      '🚕 ናይ ታክሲን ራይድን ኣገልግሎት',
      '💚 ተመጣጣኒ መዕረፊታት',
    ],
    so: [
      '🏨 Huteellada 5-xiddig ee Addis Ababa',
      '🏛️ Goobaha taariikhda Lalibela',
      '☕ Xafladda bunka dhaqanka',
      '🛂 Qawaaniinta fiisaha Itoobiya',
      '💵 Lacagta Birr-ka & Telebirr',
      '🚕 Gaadiidka Ride app & tagaasida',
      '💚 Huteello jaban oo tayo leh',
    ],
  };

  const suggestions = suggestionsByLang[language] ?? suggestionsByLang.en;

  const handleSend = (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query) return;

    if (!user) {
      openAuthModal({
        reason: 'ai_assistant',
        subtitle:
          language === 'am'
            ? `የ AI ረዳትን ለመጠቀምና ስለ "${query}" ምላሽ ለማግኘት እባክዎ ይግቡ ወይም ነፃ አካውንት ይክፈቱ።`
            : `Please sign in or create a free account to get AI assistance for: "${query}"`,
      });
      return;
    }

    if (isTyping) return;

    const userMsg: AIMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      // Execute comprehensive reasoning engine
      const { text, sources } = generateStructuredAIResponse(query, language);

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: text,
          timestamp: new Date().toISOString(),
          sources,
        },
      ]);
      setIsTyping(false);
    }, 450);
  };

  return (
    <aside
      aria-label="AI Travel Assistant"
      className="fixed bottom-5 right-5 z-50 flex flex-col items-end pointer-events-auto"
    >
      {/* ── Expanded Chat Window ────────────────────────────── */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Around Ethiopia AI Assistant Chat"
          className="mb-3 w-[94vw] sm:w-[440px] h-[600px] max-h-[85vh] bg-white dark:bg-gray-950 rounded-3xl shadow-2xl border border-gray-200/90 dark:border-gray-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-emerald-600 px-4 py-3 text-white flex flex-col gap-2 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-base shadow-xs">
                  🤖
                </div>
                <div>
                  <div className="flex items-center gap-1.5 leading-none">
                    <h3 className="font-extrabold text-sm text-white">Around Ethiopia AI</h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
                  </div>
                  <p className="text-[10px] text-purple-200 mt-0.5 font-medium">
                    {user ? `${user.name} (Member)` : 'Verified Travel Concierge & Guide'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Link
                  href="/ai?mode=compare"
                  onClick={() => setIsOpen(false)}
                  title="Open AI Compare Tool"
                  className="p-1.5 rounded-lg bg-emerald-500/30 hover:bg-emerald-500/50 text-white text-xs font-bold flex items-center gap-1 transition-colors border border-emerald-400/40"
                >
                  <span>⚖️</span>
                  <span className="text-[10px] hidden sm:inline">Compare</span>
                </Link>
                <Link
                  href="/ai"
                  onClick={() => setIsOpen(false)}
                  title="Open Full AI Hub"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <span>⤢</span>
                  <span className="text-[10px] hidden sm:inline">Hub</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/20 text-white transition-colors text-sm cursor-pointer"
                  aria-label="Close AI Widget"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Quick Language Toggle Bar directly inside widget */}
            <div className="flex items-center justify-between bg-black/20 rounded-xl px-2 py-1 text-[10px]">
              <span className="text-purple-200 font-bold uppercase tracking-wider text-[9px]">
                Language:
              </span>
              <div className="flex items-center gap-1">
                {(
                  [
                    { code: 'en', label: 'EN' },
                    { code: 'am', label: 'አማ' },
                    { code: 'om', label: 'OM' },
                    { code: 'ti', label: 'ትግ' },
                    { code: 'so', label: 'SO' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setLanguage(item.code)}
                    className={`px-2 py-0.5 rounded-md font-bold transition-all cursor-pointer ${
                      language === item.code
                        ? 'bg-yellow-400 text-gray-950 shadow-xs'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs bg-gray-50/50 dark:bg-gray-900/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs flex-shrink-0 mt-0.5 shadow-2xs">
                    🤖
                  </div>
                )}
                <div className={`max-w-[88%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`p-3 rounded-2xl leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-purple-600 text-white rounded-tr-xs shadow-xs font-medium text-xs'
                        : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-xs shadow-xs'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <AIMessageContent content={msg.content} />
                    ) : (
                      <p className="whitespace-pre-line m-0">{msg.content}</p>
                    )}
                  </div>

                  {/* Sources Preview Cards */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2.5 space-y-2">
                      <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider px-1">
                        Verified Platform Listings:
                      </p>
                      {msg.sources.map((b) => {
                        const price = b.prices[0];
                        const priceStr = price?.amount
                          ? `${formatETBPrice(price.amount)} ${price.currency}`
                          : 'Live Rates';

                        return (
                          <div
                            key={b.id}
                            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-2.5 rounded-2xl flex flex-col gap-2 shadow-2xs hover:border-emerald-500 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <span className="font-extrabold text-gray-900 dark:text-white truncate text-xs">
                                    {b.name}
                                  </span>
                                  {b.isVerified && (
                                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold" title="Verified Badge">
                                      ✓
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                  📍 {b.location.city} {b.location.subCity ? `(${b.location.subCity})` : ''} · ⭐ {b.rating?.toFixed(1) ?? '4.8'}★ ({b.reviewCount.toLocaleString()} reviews)
                                </p>
                              </div>
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] whitespace-nowrap">
                                {priceStr}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-gray-100 dark:border-gray-800 text-[10px]">
                              <Link
                                href={`/business/${b.slug}`}
                                onClick={() => setIsOpen(false)}
                                className="font-bold text-purple-700 dark:text-purple-300 hover:underline"
                              >
                                View Full Dossier →
                              </Link>
                              <Link
                                href={`/book?venue=${b.slug}`}
                                onClick={(e) => {
                                  if (!user) {
                                    e.preventDefault();
                                    openAuthModal({
                                      reason: 'booking',
                                      venueName: b.name,
                                      redirectUrl: `/book?venue=${b.slug}`,
                                      onSuccess: () => {
                                        setIsOpen(false);
                                        router.push(`/book?venue=${b.slug}`);
                                      },
                                    });
                                  } else {
                                    setIsOpen(false);
                                  }
                                }}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg whitespace-nowrap shadow-2xs cursor-pointer"
                              >
                                Instant Book
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Unauthenticated Member Prompt in chat stream */}
            {!user && (
              <div className="p-3.5 rounded-2xl bg-gradient-to-br from-purple-50 via-indigo-50 to-emerald-50 dark:from-purple-950/40 dark:via-indigo-950/30 dark:to-emerald-950/30 border border-purple-200 dark:border-purple-800 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs">🔒</span>
                  <h4 className="font-extrabold text-xs text-gray-900 dark:text-white">
                    {language === 'am' ? 'የ AI ረዳት አገልግሎት ለተመዘገቡ አባላት' : 'Member Sign-In Required for AI Concierge'}
                  </h4>
                </div>
                <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
                  {language === 'am'
                    ? 'ስለ ሆቴሎች፣ ቅርሶች፣ የቪዛ መመሪያ፣ የብር ምንዛሪ እና የጉዞ እቅዶች ያልተገደበ የ AI ረዳት ለማግኘት ይግቡ ወይም ነፃ አካውንት ይክፈቱ።'
                    : 'Sign in or create a free account to unlock unlimited AI travel concierge queries across all Ethiopian destinations.'}
                </p>
                <div className="flex gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => openAuthModal({ reason: 'ai_assistant', initialTab: 'login' })}
                    className="flex-1 py-1.5 px-2.5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg text-[11px] shadow-xs cursor-pointer text-center"
                  >
                    {language === 'am' ? 'ግባ' : 'Sign In'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal({ reason: 'ai_assistant', initialTab: 'register' })}
                    className="flex-1 py-1.5 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-[11px] shadow-xs cursor-pointer text-center"
                  >
                    {language === 'am' ? 'ተመዝገብ (ነፃ)' : 'Register Free'}
                  </button>
                </div>
              </div>
            )}

            {isTyping && (
              <div className="flex gap-2 items-center text-gray-500 text-xs">
                <div className="w-6 h-6 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs">🤖</div>
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 px-3.5 py-2.5 rounded-2xl flex items-center gap-1 shadow-2xs">
                  <span className="text-[11px] font-medium text-gray-400 mr-1.5">Analyzing platform data</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick suggestions chips */}
          <div className="px-3 py-1.5 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 overflow-x-auto scrollbar-none flex gap-1.5 text-[11px]">
            {suggestions.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSend(s)}
                className="bg-gray-100 hover:bg-purple-50 dark:bg-gray-800 dark:hover:bg-purple-950/40 text-gray-700 dark:text-gray-300 hover:text-purple-700 px-2.5 py-1 rounded-full whitespace-nowrap transition-colors flex-shrink-0 font-medium cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>

          {/* Registration Gate or Input Bar */}
          {!user ? (
            <div className="p-2.5 bg-gradient-to-r from-purple-50 via-indigo-50 to-emerald-50 dark:from-gray-950 dark:to-purple-950/40 border-t border-purple-200/80 dark:border-purple-900/50">
              <button
                type="button"
                onClick={() => openAuthModal({ reason: 'ai_assistant' })}
                className="w-full py-2.5 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-xl text-xs shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>🔒</span>
                <span>{language === 'am' ? 'የ AI ረዳትን ለመጠቀም ይግቡ ወይም ይመዝገቡ →' : 'Sign In to Start Chatting with AI →'}</span>
              </button>
            </div>
          ) : (
            /* Input Bar for Authenticated Users */
            <div className="p-2.5 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-1.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    language === 'am'
                      ? 'ስለ ሆቴሎች፣ ቅርሶች፣ ቪዛ፣ ዋጋዎች ይጠይቁ...'
                      : language === 'om'
                      ? 'Waa\'ee hoteelota, viizaa, gatii gaafadhaa...'
                      : language === 'ti'
                      ? 'ብዛዕባ ሆቴላት፣ ቅርስታት፣ ቪዛ፣ ዋጋታት ሕተቱ...'
                      : language === 'so'
                      ? 'Weydii huteellada, fiisaha, qiimaha...'
                      : 'Ask about hotels, attractions, visa, transport, prices...'
                  }
                  className="flex-1 px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-900 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="px-3.5 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white font-bold rounded-xl text-xs transition shadow-2xs flex items-center justify-center cursor-pointer"
                >
                  ➤
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* ── Floating Trigger Button (Bottom-Right) ──────────── */}
      <button
        id="btn-floating-ai-assistant"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open AI Assistant"
        className={`group relative flex items-center gap-2.5 px-4 py-3 rounded-full text-white font-bold text-sm shadow-xl transition-all duration-300 cursor-pointer ${
          isOpen
            ? 'bg-gray-900 dark:bg-gray-800 text-white ring-2 ring-purple-500 scale-95'
            : 'bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 hover:from-purple-700 hover:to-emerald-700 hover:scale-105 shadow-purple-500/30'
        }`}
      >
        {/* Pulsing halo */}
        {!isOpen && (
          <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-purple-500 to-emerald-500 opacity-40 blur-xs group-hover:opacity-75 transition duration-300 animate-pulse pointer-events-none" />
        )}

        <span className="relative text-lg">🤖</span>
        <span className="relative flex items-center gap-1.5 font-bold tracking-tight">
          <span>{t('nav.aiAssistant', 'AI Assistant')}</span>
          <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping" />
        </span>
      </button>
    </aside>
  );
}
