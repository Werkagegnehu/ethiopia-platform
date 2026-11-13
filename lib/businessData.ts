import type { Business } from '@/types';
import { SAMPLE_BUSINESSES } from './sampleData';

// ─────────────────────────────────────────────────────────────────────────────
// COMBINED EXPORT
// ─────────────────────────────────────────────────────────────────────────────

export const VERIFIED_BUSINESSES: Business[] = [...SAMPLE_BUSINESSES];

/** Get all businesses for a specific city (by citySlug) */
export function getBusinessesByCitySlug(citySlug: string): Business[] {
  return VERIFIED_BUSINESSES.filter((b) => b.citySlug === citySlug);
}

/** Get all businesses for a specific city (by cityId) */
export function getBusinessesByCityId(cityId: string): Business[] {
  return VERIFIED_BUSINESSES.filter((b) => b.cityId === cityId);
}

/** Get a single business by slug */
export function getBusinessBySlug(slug: string): Business | undefined {
  return VERIFIED_BUSINESSES.find((b) => b.slug === slug);
}

/** Get businesses filtered by category slug */
export function getBusinessesByCategory(categorySlug: string): Business[] {
  return VERIFIED_BUSINESSES.filter((b) => b.category.slug === categorySlug);
}
