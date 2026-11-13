// lib/maps.ts
// Helper utilities for generating safe, standard Google Maps URLs and directions

import type { Coordinates } from '@/types';

/**
 * Builds a properly encoded Google Maps search link.
 * Format: https://www.google.com/maps/search/?api=1&query=BUSINESS_NAME%2CADDRESS
 */
export function buildGoogleMapsSearchUrl(
  businessName: string,
  address: string,
  city: string,
  coordinates?: Coordinates
): string {
  // If verified coordinates exist, query can also include coordinates for exact pinpointing
  const queryParts = [businessName.trim()];
  if (address && address.trim()) {
    queryParts.push(address.trim());
  }
  if (city && city.trim()) {
    queryParts.push(city.trim());
  }
  queryParts.push('Ethiopia');

  const query = queryParts.join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Builds a properly encoded Google Maps directions link.
 * Format: https://www.google.com/maps/dir/?api=1&destination=LAT%2CLNG or BUSINESS_NAME%2CADDRESS
 */
export function buildGoogleMapsDirectionsUrl(
  businessName: string,
  address: string,
  city: string,
  coordinates?: Coordinates
): string {
  if (coordinates && typeof coordinates.latitude === 'number' && typeof coordinates.longitude === 'number') {
    return `https://www.google.com/maps/dir/?api=1&destination=${coordinates.latitude},${coordinates.longitude}`;
  }

  const destination = [businessName.trim(), address.trim(), city.trim(), 'Ethiopia']
    .filter(Boolean)
    .join(', ');

  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

/**
 * Builds a Google Maps search URL for an entire city.
 */
export function buildCityGoogleMapsUrl(cityName: string, region: string, coordinates?: Coordinates): string {
  if (coordinates) {
    return `https://www.google.com/maps/search/?api=1&query=${coordinates.latitude},${coordinates.longitude}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cityName}, ${region}, Ethiopia`)}`;
}
