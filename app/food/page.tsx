'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useLanguage } from '@/context/LanguageContext';
import { ETHIOPIAN_FOOD_DATA } from '@/lib/foodData';

const DISH_CATEGORIES = ['All Dishes', 'Main Dishes', 'Breakfast & Bread', 'Snacks & Street Food', 'Fasting & Vegetarian'] as const;
const DRINK_CATEGORIES = ['All Drinks', 'Coffee & Tea', 'Fermented & Alcoholic', 'Juices & Non-Alcoholic'] as const;

export default function FoodPage() {
  const { t, language } = useLanguage();
  const [selectedDishCategory, setSelectedDishCategory] = useState<string>('All Dishes');
  const [selectedDrinkCategory, setSelectedDrinkCategory] = useState<string>('All Drinks');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCoffeeRound, setActiveCoffeeRound] = useState<'Abol' | 'Tona' | 'Baraka'>('Abol');
  const [activeTab, setActiveTab] = useState<'Food' | 'Drinks' | 'Culture & Ordering'>('Food');

  // Expanded items state to show details on click
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredDishes = useMemo(() => {
    return ETHIOPIAN_FOOD_DATA.dishes.filter((dish) => {
      const matchesCategory = selectedDishCategory === 'All Dishes' || dish.category === selectedDishCategory;
      const matchesSearch =
        dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dish.amharicName.includes(searchQuery) ||
        dish.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedDishCategory, searchQuery]);

  const filteredDrinks = useMemo(() => {
    return ETHIOPIAN_FOOD_DATA.drinks.filter((drink) => {
      const matchesCategory = selectedDrinkCategory === 'All Drinks' || drink.category === selectedDrinkCategory;
      const matchesSearch =
        drink.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        drink.amharicName.includes(searchQuery) ||
        drink.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedDrinkCategory, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-slate-100 transition-colors">
      <Header />

      <main className="flex-1 pb-20">
        {/* ── Top Announcement Banner ── */}
        <div className="bg-amber-950 text-amber-200 text-xs py-2 px-4 shadow-sm">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-amber-800 text-amber-100 font-bold text-[10px] uppercase">
                {t('food.culinaryGuide', 'Culinary & Coffee Guide')}
              </span>
              <span>{t('food.bannerText', 'Discover the rich, diverse flavors of Ethiopian cuisine, from Doro Wat to authentic Tej and coffee ceremonies.')}</span>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <a href="https://ethiopian-food.org/" target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                Ethiopian-Food.org ↗
              </a>
              <span>•</span>
              <a href="https://eatethiopian.com/" target="_blank" rel="noopener noreferrer" className="hover:text-white underline">
                Eat Ethiopian ↗
              </a>
            </div>
          </div>
        </div>

        {/* ── Hero Banner ── */}
        <section className="relative bg-slate-900 text-white overflow-hidden py-20 lg:py-28">
          <div
            className="absolute inset-0 opacity-30 bg-cover bg-center"
            style={{
              backgroundImage: `url('/images/food/beyaynetu.jpg')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/80 to-transparent" />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-semibold mb-6">
                <span>🍽️</span>
                <span>{t('nav.foodGuide', 'Ethiopian Food')} · {t('food.culinaryGuide', 'Culinary & Coffee Guide')}</span>
              </div>
              <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
                {t('food.title', 'Ethiopian Food & Culinary Heritage')}
              </h1>
              <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-8">
                {t('food.subtitle', 'Experience the centuries-old gastronomy of Ethiopia: sourdough teff injera, slow-simmered wats, vibrant vegetarian fasting platters (Beyaynetu), and the sacred 3-round Jebena Buna coffee ritual.')}
              </p>

              {/* Search & Tabs */}
              <div className="bg-white/10 backdrop-blur-md p-2 rounded-3xl flex flex-col sm:flex-row gap-2 border border-white/20">
                <div className="relative flex-1 flex items-center bg-white dark:bg-gray-900 rounded-2xl overflow-hidden">
                  <span className="pl-4 text-slate-400 text-lg">🔍</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('food.searchPlaceholder', 'Search dishes, drinks, or spices (e.g. Doro Wat, Injera, Tej, Buna)...')}
                    className="w-full pl-3 pr-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-slate-400 hover:text-slate-600 pr-4 font-semibold cursor-pointer"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Main Content Navigation (Tabs) ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
          <div className="flex bg-white dark:bg-[#161b22] rounded-2xl shadow-lg border-2 border-slate-200 dark:border-gray-800 p-2 overflow-x-auto hide-scrollbar gap-2 transition-colors">
            <button
              onClick={() => setActiveTab('Food')}
              className={`flex-1 min-w-[150px] py-3 text-sm font-extrabold rounded-xl transition-all cursor-pointer ${
                activeTab === 'Food'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              🍲 {t('food.tabFood', 'Dishes & Breads')}
            </button>
            <button
              onClick={() => setActiveTab('Drinks')}
              className={`flex-1 min-w-[150px] py-3 text-sm font-extrabold rounded-xl transition-all cursor-pointer ${
                activeTab === 'Drinks'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              ☕ {t('food.tabDrinks', 'Drinks & Honey Wine (Tej)')}
            </button>
            <button
              onClick={() => setActiveTab('Culture & Ordering')}
              className={`flex-1 min-w-[150px] py-3 text-sm font-extrabold rounded-xl transition-all cursor-pointer ${
                activeTab === 'Culture & Ordering'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800'
              }`}
            >
              🌍 {t('food.tabCulture', 'Coffee Ceremony & Dining Etiquette')}
            </button>
          </div>
        </section>

        {/* ── Tab Content ── */}
        <div className="mt-12">
          {activeTab === 'Food' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
              <div className="flex flex-wrap items-center gap-3 mb-8">
                {DISH_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedDishCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      selectedDishCategory === cat
                        ? 'bg-slate-900 text-white dark:bg-amber-600 dark:text-white shadow-md scale-105'
                        : 'bg-white dark:bg-gray-900 border-2 border-slate-300 dark:border-gray-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    {cat === 'All Dishes' ? t('food.allDishes', 'All Dishes') : cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDishes.map((dish) => {
                  const isExpanded = !!expandedItems[dish.id];
                  return (
                    <article
                      key={dish.id}
                      className="bg-white dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
                    >
                      <div className="relative h-48 w-full overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                        <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                          <div className="text-white">
                            <h3 className="font-extrabold text-lg leading-tight">{dish.name}</h3>
                            <p className="text-xs text-amber-300 font-serif mt-0.5">{dish.amharicName}</p>
                          </div>
                          <div className="bg-amber-500 text-slate-950 font-black px-2.5 py-1 rounded-lg text-sm shadow-md">
                            {dish.priceETB} ETB
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-5 flex flex-col">
                        <button 
                          onClick={() => toggleExpand(dish.id)}
                          className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-gray-800 border-2 border-slate-200 dark:border-gray-700 text-slate-800 dark:text-slate-200 font-bold text-sm hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                        >
                          {isExpanded ? `${t('gallery.close', 'Close Details')} ▲` : `${t('card.viewDetails', 'View Details')} ▼`}
                        </button>

                        {/* Collapsible Details Area */}
                        <div className={`transition-all duration-300 overflow-hidden ${isExpanded ? 'max-h-[500px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                          <div className="flex items-center justify-between text-[10px] pb-3 border-b border-slate-100 dark:border-gray-800 mb-3">
                            <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{dish.category}</span>
                            <div className="flex gap-1.5">
                              {dish.isFastingVegan && (
                                <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                                  {t('food.fasting', 'Fasting Friendly')}
                                </span>
                              )}
                              {dish.spiciness && dish.spiciness !== 'Non-Spicy' && (
                                <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800">
                                  {t('food.spicy', 'Spicy')} ({dish.spiciness})
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mb-3 font-normal">
                            {dish.description}
                          </p>

                          {dish.keyIngredients && dish.keyIngredients.length > 0 && (
                            <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 dark:border-amber-800 text-xs mb-3">
                              <strong className="text-amber-900 dark:text-amber-300 block mb-1 font-bold">Key Ingredients:</strong>
                              <span className="text-slate-700 dark:text-slate-300 font-medium">{dish.keyIngredients.join(', ')}</span>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-gray-800 text-xs">
                            <span className="text-slate-400 dark:text-slate-400 font-medium">Typical Price:</span>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">{dish.priceETB} ETB</span>
                          </div>

                          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-gray-800">
                            <Link
                              href={`/book?venue=dashen-traditional-addis`}
                              className="w-full text-center py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-colors block shadow-xs"
                            >
                              Find Stays &amp; Dine Nearby →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'Drinks' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
              <div className="flex flex-wrap items-center gap-3 mb-8">
                {DRINK_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedDrinkCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      selectedDrinkCategory === cat
                        ? 'bg-slate-900 text-white shadow-md scale-105'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat === 'All Drinks' ? t('food.allDrinks', 'All Drinks') : cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredDrinks.map((drink) => {
                  const isExpanded = !!expandedItems[drink.id];
                  return (
                    <article
                      key={drink.id}
                      className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
                    >
                      <div className="relative h-48 w-full overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={drink.image} alt={drink.name} className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                        <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                          <div className="text-white">
                            <h3 className="font-extrabold text-lg leading-tight">{drink.name}</h3>
                            <p className="text-xs text-amber-300 font-serif mt-0.5">{drink.amharicName}</p>
                          </div>
                          <div className="bg-amber-500 text-slate-900 font-bold px-2 py-1 rounded-lg text-sm shadow-md">
                            {drink.priceETB} ETB
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-5 flex flex-col">
                        <button 
                          onClick={() => toggleExpand(drink.id)}
                          className="w-full py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-bold text-sm hover:bg-slate-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                        >
                          {isExpanded ? `${t('gallery.close', 'Close Details')} ▲` : `${t('card.viewDetails', 'View Details')} ▼`}
                        </button>

                        <div className={`transition-all duration-300 overflow-hidden ${isExpanded ? 'max-h-[300px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                          <div className="flex items-center justify-between text-[10px] pb-3 border-b border-slate-100 mb-3">
                            <span className="font-bold text-slate-500 uppercase tracking-wider">{drink.category}</span>
                            {drink.isAlcoholic && (
                              <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-purple-100 text-purple-800">
                                Alcoholic
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed mb-4">
                            {drink.description}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'Culture & Ordering' && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in space-y-16">
              
              {/* Delivery Apps */}
              <section>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-6 flex items-center gap-3">
                  <span>📱</span> {t('food.orderingGuide', 'How to Order & Dining Customs')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {ETHIOPIAN_FOOD_DATA.deliveryApps.map((app, idx) => (
                    <a key={idx} href={app.url} target="_blank" rel="noopener noreferrer" className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all group block">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform">
                        {app.icon}
                      </div>
                      <h4 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-amber-600 transition-colors">{app.name}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">{app.description}</p>
                    </a>
                  ))}
                </div>
              </section>

              {/* Coffee Ceremony */}
              <section>
                <div className="bg-gradient-to-br from-amber-950 via-slate-900 to-amber-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-amber-800/40 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
                  <div className="max-w-3xl mb-10 relative z-10">
                    <span className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wide inline-block mb-4">
                      {t('about.motto', 'Land of Origins')}
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
                      {t('food.coffeeRounds', 'The 3 Sacred Rounds of Jebena Coffee')}
                    </h2>
                    <p className="text-base text-slate-300 leading-relaxed">
                      {ETHIOPIAN_FOOD_DATA.coffeeCeremony.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 relative z-10">
                    {ETHIOPIAN_FOOD_DATA.coffeeCeremony.steps.map((st) => (
                      <div key={st.stepNumber} className="bg-slate-800/50 backdrop-blur-md rounded-2xl p-6 border border-amber-500/20 hover:border-amber-500/50 transition-colors flex flex-col justify-between">
                        <div>
                          <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-lg mb-4 shadow-lg shadow-amber-500/20">
                            {st.stepNumber}
                          </div>
                          <h4 className="font-bold text-lg text-white">{st.name}</h4>
                          <span className="text-sm text-amber-400 font-serif block mb-3">{st.amharicName}</span>
                          <p className="text-sm text-slate-300 leading-relaxed mb-4">{st.description}</p>
                        </div>
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                          <strong>Ritual Meaning:</strong> {st.culturalMeaning}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-black/30 backdrop-blur-md rounded-3xl p-6 lg:p-8 border border-white/10 relative z-10">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-6">
                      {t('food.coffeeRounds', 'The Three Ritual Rounds (የቡናው ሦስቱ ዙሮች)')}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {['Abol', 'Tona', 'Baraka'].map((round, idx) => {
                        const roundData = ETHIOPIAN_FOOD_DATA.coffeeCeremony.threeRounds[`round${idx + 1}` as keyof typeof ETHIOPIAN_FOOD_DATA.coffeeCeremony.threeRounds];
                        return (
                          <div
                            key={round}
                            onClick={() => setActiveCoffeeRound(round as any)}
                            className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                              activeCoffeeRound === round
                                ? 'bg-amber-500/20 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.1)]'
                                : 'bg-slate-900/60 border-slate-700 hover:border-slate-500'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <strong className="text-lg font-bold text-white">
                                {idx === 0 ? t('food.abol', '1. Abol') : idx === 1 ? t('food.tona', '2. Tona') : t('food.baraka', '3. Baraka')}
                              </strong>
                              <span className="text-xs text-amber-400 font-serif">{roundData.amharic}</span>
                            </div>
                            <p className="text-sm leading-relaxed text-slate-300">
                              {roundData.meaning}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </section>

              {/* Etiquette & Spices */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                  <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <span className="text-3xl">🤝</span>
                    <span>{ETHIOPIAN_FOOD_DATA.diningEtiquette.title}</span>
                  </h3>
                  <div className="space-y-4">
                    {ETHIOPIAN_FOOD_DATA.diningEtiquette.rules.map((r, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                        <strong className="text-slate-900 block mb-2 text-base">{r.rule}</strong>
                        <p className="text-slate-600 text-sm leading-relaxed">{r.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                  <h3 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-3">
                    <span className="text-3xl">🌶️</span>
                    <span>Essential Spices (ቅመማ ቅመሞች)</span>
                  </h3>
                  <div className="space-y-4">
                    {ETHIOPIAN_FOOD_DATA.keySpices.map((s, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100">
                        <div className="flex items-center justify-between mb-2">
                          <strong className="text-slate-900 text-base">{s.name}</strong>
                          <span className="text-amber-800 font-serif text-sm">{s.amharicName}</span>
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed">{s.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
