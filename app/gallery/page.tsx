'use client';

// app/gallery/page.tsx
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useLanguage } from '@/context/LanguageContext';
import { GALLERY_IMAGES, type DescribedGalleryImage } from '@/lib/galleryData';

const CATEGORIES = [
  'All Photos',
  'UNESCO Heritage',
  'Natural Wonders',
  'Coffee & Culinary',
  'Wildlife & Flora',
  'People & Traditions',
] as const;

const CATEGORY_MAP: Record<string, string> = {
  'All Photos': 'gallery.allPhotos',
  'UNESCO Heritage': 'gallery.heritage',
  'Natural Wonders': 'gallery.nature',
  'Coffee & Culinary': 'gallery.culinary',
  'Wildlife & Flora': 'gallery.wildlife',
  'People & Traditions': 'gallery.people',
};

export default function GalleryPage() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('All Photos');
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'All Photos') return GALLERY_IMAGES;
    return GALLERY_IMAGES.filter((img) => img.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0d1117] text-slate-900 dark:text-white transition-colors">
      <Header />

      <main className="flex-1 pb-20">
        {/* ── Hero Banner ── */}
        <section className="relative py-14 lg:py-20 border-b border-slate-800 bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-semibold mb-3">
                <span>📸</span>
                <span>{t('gallery.badge')}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-3">
                {t('gallery.title')}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {t('gallery.subtitle')}
              </p>
            </div>
          </div>
        </section>

        {/* ── Category Filters ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <div className="bg-white dark:bg-[#161b22] rounded-2xl shadow-lg border-2 border-slate-200 dark:border-gray-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {t(CATEGORY_MAP[cat] || cat)}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-600 dark:text-gray-400 font-bold">
              Showing {filteredImages.length} photos
            </span>
          </div>
        </section>

        {/* ── Photo Gallery Grid (Expandable Cards) ── */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredImages.map((image) => {
              const isExpanded = !!expandedItems[image.id];

              return (
                <article
                  key={image.id}
                  className="bg-white dark:bg-[#161b22] rounded-3xl border-2 border-slate-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col"
                >
                  {/* Top: Image & Info */}
                  <div className="relative h-56 w-full overflow-hidden bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image.thumbnailUrl}
                      alt={image.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                    {/* Top Badges */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-slate-900/80 backdrop-blur-md text-emerald-300 border border-emerald-500/40">
                        {image.category}
                      </span>
                    </div>

                    {/* Bottom Info on Image */}
                    <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                      <div className="text-white">
                        <p className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-0.5">
                          {image.region} · {image.city}
                        </p>
                        <h3 className="text-lg font-extrabold leading-tight">{image.title}</h3>
                        <p className="text-xs font-bold text-amber-300 mt-0.5">{image.amharicTitle}</p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom: Content & Accordion */}
                  <div className="p-4 flex flex-col flex-1">
                    <button 
                      onClick={() => toggleExpand(image.id)}
                      className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-gray-800 border-2 border-slate-200 dark:border-gray-700 text-slate-800 dark:text-gray-200 font-extrabold text-sm hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isExpanded ? `▲ ${t('gallery.close')}` : `▼ ${t('gallery.viewDetails')}`}
                    </button>

                    {/* Expandable Content */}
                    <div className={`transition-all duration-300 overflow-hidden ${isExpanded ? 'max-h-[1200px] opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'}`}>
                      
                      {/* Full Image Link */}
                      <div className="mb-4">
                        <a href={image.imageUrl} target="_blank" rel="noopener noreferrer" className="block text-center px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-800 dark:text-emerald-300 font-extrabold text-xs rounded-xl border-2 border-emerald-300 dark:border-emerald-700 transition-colors">
                          View Full Screen Image ↗
                        </a>
                      </div>

                      {/* Maps & Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-gray-800 mb-3 text-xs">
                         <a
                          href={image.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 text-blue-800 dark:text-blue-300 font-bold border border-blue-200 dark:border-blue-800 transition-colors"
                        >
                          <span>📍 Google Maps</span>
                          <span>↗</span>
                        </a>
                        <span className="text-slate-600 dark:text-gray-400 font-bold">GPS: {image.coordinates.latitude.toFixed(2)}°, {image.coordinates.longitude.toFixed(2)}°</span>
                      </div>

                      {/* Visual Description */}
                      <div className="mb-4">
                        <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1">
                          <span>📷</span> Real Visual Breakdown
                        </h4>
                        <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                          {image.realVisualDescription}
                        </p>
                      </div>

                      {/* Cultural Significance */}
                      <div className="mb-4 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
                        <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1">
                          <span>📜</span> History & Culture
                        </h4>
                        <p className="text-xs text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
                          {image.culturalAndHistoricalSignificance}
                        </p>
                      </div>

                      {/* Photography Tips */}
                      <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-gray-900/60 border border-slate-200 dark:border-gray-800">
                        <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-800 dark:text-gray-200 mb-1 flex items-center gap-1">
                          <span>💡</span> Photography Tips
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                          {image.photographyTips}
                        </p>
                      </div>

                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
