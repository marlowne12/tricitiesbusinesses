/**
 * Shared types for map components.
 *
 * MapBusiness is a minimal projection of the Businesses collection,
 * containing only the fields needed for map display. This keeps the
 * component props decoupled from the full Payload schema.
 */

export interface MapBusiness {
  id: string
  name: string
  slug: string
  description?: string | null
  address?: string | null
  phone?: string | null
  website?: string | null
  location?: {
    latitude?: number | null
    longitude?: number | null
  } | null
  category: { name: string; slug: string } | string
  city: { name: string; slug: string } | string
  gbp?: {
    googleRating?: number | null
    googleReviewCount?: number | null
  } | null
  isPremium?: boolean | null
  seoScore?: number | null
  featuredImage?: { url: string; alt?: string } | null
}

export interface MapCenter {
  lat: number
  lng: number
}

// Tri-Cities coordinates (matching seed data and scraper)
export const TRI_CITIES_CENTER: MapCenter = {
  lat: 46.2396,
  lng: -119.1372,
}

export const CITY_CENTERS: Record<string, MapCenter> = {
  kennewick: { lat: 46.2112, lng: -119.1372 },
  pasco: { lat: 46.2396, lng: -119.1006 },
  richland: { lat: 46.2856, lng: -119.2845 },
}
