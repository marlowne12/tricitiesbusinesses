/**
 * Normalizer: Maps Google Places API data to our Payload CMS Businesses schema.
 *
 * Handles:
 * - Mapping Google place types to our seeded category slugs
 * - Parsing structured hours from Google opening_hours periods
 * - Detecting which Tri-Cities city an address belongs to
 * - Building unique slugs from business name + city
 */

import type { PlaceDetails } from './places-api'

// ── Normalized output shape ──────────────────────────

export interface NormalizedBusiness {
  name: string
  slug: string
  status: 'active'
  description: string
  address: string
  location: {
    latitude: number
    longitude: number
  }
  phone?: string
  website?: string
  categorySlug: string
  gbp: {
    placeId: string
    googleRating?: number
    googleReviewCount: number
    googlePhotos: Array<{ url: string; attribution?: string }>
    lastSynced: string
  }
  hours: Array<{
    day: string
    open?: string
    close?: string
    closed: boolean
  }>
}

// ── Google types -> our seeded category slugs ──────────────
// These must match the slugs in scripts/seed.ts exactly.

const TYPE_TO_CATEGORY: Record<string, string> = {
  // Home Services
  plumber: 'plumbing',
  electrician: 'electrical',
  hvac_contractor: 'hvac',
  roofing_contractor: 'roofing',
  general_contractor: 'roofing',
  landscaping: 'landscaping',
  painter: 'painting',
  house_cleaning: 'cleaning-services',
  cleaning_service: 'cleaning-services',
  laundry: 'cleaning-services',
  locksmith: 'plumbing',
  moving_company: 'cleaning-services',
  pest_control: 'pest-control',

  // Automotive
  car_repair: 'auto-repair',
  auto_repair: 'auto-repair',
  car_wash: 'auto-repair',
  gas_station: 'auto-repair',
  car_dealer: 'auto-repair',
  car_rental: 'auto-repair',
  car_body_shop: 'auto-body',
  towing_service: 'towing',

  // Food & Dining
  restaurant: 'restaurants',
  food: 'restaurants',
  meal_delivery: 'restaurants',
  meal_takeaway: 'restaurants',
  cafe: 'coffee-shops',
  coffee_shop: 'coffee-shops',
  bakery: 'bakeries',
  catering: 'catering',
  bar: 'restaurants',

  // Health & Wellness
  dentist: 'dentists',
  doctor: 'doctors-clinics',
  hospital: 'doctors-clinics',
  health: 'doctors-clinics',
  pharmacy: 'doctors-clinics',
  physiotherapist: 'doctors-clinics',
  veterinary_care: 'pet-services',
  gym: 'fitness-gyms',
  fitness_center: 'fitness-gyms',
  beauty_salon: 'salons-spas',
  hair_care: 'salons-spas',
  spa: 'salons-spas',

  // Professional Services
  lawyer: 'lawyers',
  accounting: 'accountants',
  real_estate_agency: 'real-estate',
  insurance_agency: 'insurance',
  bank: 'insurance',
  finance: 'insurance',

  // Technology
  computer_repair: 'it-services',
  electronics_store: 'it-services',

  // Education
  school: 'tutoring',
  university: 'tutoring',
  library: 'tutoring',
  child_care: 'childcare',

  // Retail & Shopping
  store: 'retail-stores',
  clothing_store: 'retail-stores',
  convenience_store: 'retail-stores',
  department_store: 'retail-stores',
  furniture_store: 'retail-stores',
  hardware_store: 'retail-stores',
  home_goods_store: 'retail-stores',
  jewelry_store: 'retail-stores',
  shoe_store: 'retail-stores',
  shopping_mall: 'retail-stores',
  supermarket: 'retail-stores',
  grocery_or_supermarket: 'retail-stores',
  pet_store: 'pet-services',

  // Events & Entertainment
  event_venue: 'event-venues',
  wedding_venue: 'event-venues',
  bowling_alley: 'event-venues',
  movie_theater: 'event-venues',
  amusement_park: 'event-venues',
  lodging: 'event-venues',
}

// ── Day name constants ──────────────────────────

const DAY_NAMES = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const

// ── Main normalizer function ──────────────────────────

/**
 * Transform a Google PlaceDetails into a NormalizedBusiness.
 *
 * @param details - Full place details from Google Places API
 * @param fallbackCategorySlug - Category slug used when Google types don't match
 */
export function normalizePlaceDetails(
  details: PlaceDetails,
  fallbackCategorySlug?: string
): NormalizedBusiness {
  const slug = details.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

  const categorySlug = mapTypesToCategory(
    details.types || [],
    fallbackCategorySlug || 'retail-stores'
  )

  const hours = normalizeHours(details.openingHours?.periods)

  const description =
    details.editorialSummary ||
    `${details.name} is a business located at ${details.formattedAddress}.`

  // Store photo references (they'll be resolved via getPhotoUrl when needed)
  const googlePhotos = (details.photos || []).slice(0, 10).map((p) => ({
    url: p.photoReference,
    attribution: p.htmlAttributions?.[0] || undefined,
  }))

  return {
    name: details.name,
    slug,
    status: 'active',
    description,
    address: details.formattedAddress,
    location: {
      latitude: details.location.lat,
      longitude: details.location.lng,
    },
    phone: details.formattedPhoneNumber || undefined,
    website: details.website || undefined,
    categorySlug,
    gbp: {
      placeId: details.placeId,
      googleRating: details.rating,
      googleReviewCount: details.userRatingsTotal || 0,
      googlePhotos,
      lastSynced: new Date().toISOString(),
    },
    hours,
  }
}

// ── Helpers ──────────────────────────

function mapTypesToCategory(types: string[], fallback: string): string {
  for (const type of types) {
    const mapped = TYPE_TO_CATEGORY[type]
    if (mapped) return mapped
  }
  return fallback
}

function normalizeHours(
  periods?: Array<{
    open: { day: number; time: string }
    close?: { day: number; time: string }
  }>
): NormalizedBusiness['hours'] {
  if (!periods || periods.length === 0) return []

  const dayMap = new Map<number, { open: string; close: string }>()
  for (const period of periods) {
    const openTime = formatTime(period.open.time)
    const closeTime = period.close ? formatTime(period.close.time) : '23:59'
    dayMap.set(period.open.day, { open: openTime, close: closeTime })
  }

  return DAY_NAMES.map((dayName, index) => {
    const entry = dayMap.get(index)
    if (entry) {
      return { day: dayName, open: entry.open, close: entry.close, closed: false }
    }
    return { day: dayName, closed: true }
  })
}

function formatTime(time: string): string {
  if (time.length === 4) {
    return `${time.slice(0, 2)}:${time.slice(2)}`
  }
  return time
}

/**
 * Detect which Tri-Cities city a place belongs to based on its address string.
 * Returns the city slug or null if the address doesn't match any known city.
 */
export function detectCity(address: string): string | null {
  const lower = address.toLowerCase()
  // Check more specific names first to avoid false matches
  if (lower.includes('west richland')) return 'west-richland'
  if (lower.includes('benton city')) return 'benton-city'
  if (lower.includes('richland')) return 'richland'
  if (lower.includes('kennewick')) return 'kennewick'
  if (lower.includes('pasco')) return 'pasco'
  if (lower.includes('prosser')) return 'prosser'
  if (lower.includes('finley')) return 'finley'
  if (lower.includes('burbank')) return 'burbank'
  return null
}
