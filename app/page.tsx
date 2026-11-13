// app/page.tsx
// Homepage — Server Component
// Composes all homepage sections in order.

import type { Metadata } from 'next';
import Header           from '@/components/layout/Header';
import Footer           from '@/components/layout/Footer';
import HeroSearch       from '@/components/home/HeroSearch';
import CategoryGrid     from '@/components/home/CategoryGrid';
import NearbySection    from '@/components/home/NearbySection';
import FeaturedPlaces   from '@/components/home/FeaturedPlaces';
import CompareSection   from '@/components/home/CompareSection';
import AISection        from '@/components/home/AISection';
import ForBusinessSection from '@/components/home/ForBusinessSection';
import CitiesSection    from '@/components/home/CitiesSection';
import TourismBanner    from '@/components/home/TourismBanner';

export const metadata: Metadata = {
  title: 'Around Ethiopia — Everything Around You, In One Place',
  description:
    'Discover hotels, restaurants, hospitals, real estate, transport, and services across Ethiopia. Search, compare and find exactly what fits you.',
};

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="flex-1">
        {/* 1. Hero + Search */}
        <HeroSearch />

        {/* 2. Official Tourism Attractions & Land of Origins Showcase */}
        <TourismBanner />

        {/* 3. Categories */}
        <CategoryGrid />

        {/* 4. Nearby discovery intro */}
        <NearbySection />

        {/* 4. Featured / sample places */}
        <FeaturedPlaces />

        {/* 5. Compare feature explanation */}
        <CompareSection />

        {/* 6. AI assistant feature */}
        <AISection />

        {/* 7. For businesses CTA */}
        <ForBusinessSection />

        {/* 8. Ethiopian cities grid */}
        <CitiesSection />
      </main>

      <Footer />
    </>
  );
}
