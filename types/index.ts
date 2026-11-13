// ============================================================
// Around Ethiopia — Shared TypeScript Types
// ============================================================

// --- Geo / Location ---

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Location {
  country: string;
  region: string;
  city: string;
  subCity?: string;
  area?: string;
  address: string;
  coordinates?: Coordinates;
}

// --- City ---

export interface City {
  id: string;
  name: string;
  slug: string;
  region: string;
  description?: string;
  image?: string;
  coordinates?: Coordinates;
  businessCount?: number;
  isActive: boolean;
}

// --- Category ---

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;           // Emoji or icon identifier
  description?: string;
  parentCategory?: string;
  color?: string;
  isActive: boolean;
}

// --- Facility ---

export interface Facility {
  id: string;
  label: string;
  icon?: string;
  available: boolean;
}

// --- Price ---

export interface Price {
  amount?: number;
  currency: 'ETB' | 'USD';
  unit: string;           // e.g. "per night", "per person", "per service"
  source?: string;
  sourceUrl?: string;
  lastUpdated?: string;   // ISO 8601
  isVerified: boolean;
}

// --- Opening Hours ---

export interface DayHours {
  open: string;   // e.g. "08:00"
  close: string;  // e.g. "22:00"
  isClosed: boolean;
}

export interface OpeningHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
}

// --- Review ---

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;         // 1–5
  text?: string;
  createdAt: string;      // ISO 8601
  updatedAt?: string;
  isVerified: boolean;
}

// --- Social Links ---

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  tiktok?: string;
  youtube?: string;
  telegram?: string;
  website?: string;
}

// --- Business / Place ---

export type BusinessStatus = 'pending' | 'verified' | 'rejected' | 'suspended';
export type VerificationStatus = 'unverified' | 'pending' | 'verified';

export interface Business {
  id: string;
  slug: string;
  name: string;
  category: Category;
  description?: string;
  shortDescription?: string;

  // City linkage
  cityId?: string;
  citySlug?: string;

  location: Location;
  distance?: number;          // km, computed at query time

  phone?: string;
  email?: string;
  website?: string;
  social?: SocialLinks;

  images: string[];
  coverImage?: string;

  facilities: Facility[];
  services: string[];
  openingHours?: OpeningHours;
  isOpenNow?: boolean;

  prices: Price[];
  priceIndicator?: 'budget' | 'mid' | 'premium'; // rough tier

  rating?: number;            // 1–5 average
  reviewCount: number;
  reviews: Review[];

  status: BusinessStatus;
  verificationStatus: VerificationStatus;
  isVerified: boolean;
  isFeatured?: boolean;
  isSample?: boolean;         // true = demo data, not real

  ownerId?: string;

  // Data provenance & verification
  sourceName?: string;
  sourceUrl?: string;
  lastUpdated?: string;
  dataSource?: string;
  dataSourceUrl?: string;
  dataLastUpdated?: string;

  // Maps navigation
  googleMapsUrl?: string;
  googleDirectionsUrl?: string;

  // Google Travel inspired attributes
  travelType?: 'hotel' | 'sight' | 'restaurant' | 'nature' | 'cultural';
  hotelStars?: number;
  highlights?: string[];
  bestTimeToVisit?: string;

  createdAt: string;
  updatedAt: string;
}

// --- Search ---

export interface SearchFilters {
  query?: string;
  category?: string;
  city?: string;
  area?: string;
  priceMin?: number;
  priceMax?: number;
  priceIndicator?: ('budget' | 'mid' | 'premium')[];
  maxDistance?: number;       // km
  minRating?: number;
  facilities?: string[];
  openNow?: boolean;
  isVerified?: boolean;
  sortBy?: 'relevance' | 'distance' | 'price_asc' | 'price_desc' | 'rating';
}

export interface SearchResult {
  businesses: Business[];
  total: number;
  page: number;
  pageSize: number;
  filters: SearchFilters;
  queryTime?: number;         // ms
}

// --- User ---

export type UserRole = 'USER' | 'BUSINESS' | 'DATA_MANAGER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  favoriteBusinessIds: string[];
  createdAt: string;
}

// --- AI Assistant ---

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: Business[];       // Businesses referenced in the answer
}

export interface AIConversation {
  id: string;
  messages: AIMessage[];
  extractedFilters?: SearchFilters;
}

// --- Map ---

export type MapProvider = 'openstreetmap' | 'mapbox' | 'google';

export interface MapViewport {
  latitude: number;
  longitude: number;
  zoom: number;
}

// --- Navigation ---

export interface NavItem {
  label: string;
  href: string;
  icon?: string;
  children?: NavItem[];
}
