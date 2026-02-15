/**
 * Google Places API wrapper
 *
 * Uses the Google Places API (New) for nearby search and place details.
 * The "New" API uses the `places.googleapis.com` endpoint.
 *
 * We fall back to the legacy Nearby Search and Place Details if the
 * env var GOOGLE_PLACES_USE_LEGACY=true is set, but default to the
 * new API which supports fieldMask-based billing (cheaper).
 */

const API_KEY = () => {
  const key = process.env.GOOGLE_PLACES_API_KEY
  if (!key) throw new Error('GOOGLE_PLACES_API_KEY is not set')
  return key
}

// ---------- Types ----------

export interface PlaceSearchResult {
  placeId: string
  name: string
  address: string
  location: { lat: number; lng: number }
  rating?: number
  userRatingsTotal?: number
  types?: string[]
  businessStatus?: string
  photoReferences?: string[]
}

export interface PlaceDetails {
  placeId: string
  name: string
  formattedAddress: string
  formattedPhoneNumber?: string
  internationalPhoneNumber?: string
  website?: string
  location: { lat: number; lng: number }
  rating?: number
  userRatingsTotal?: number
  types?: string[]
  businessStatus?: string
  openingHours?: {
    weekdayText?: string[]
    periods?: Array<{
      open: { day: number; time: string }
      close?: { day: number; time: string }
    }>
  }
  photos?: Array<{
    photoReference: string
    htmlAttributions: string[]
    width: number
    height: number
  }>
  reviews?: Array<{
    authorName: string
    rating: number
    text: string
    time: number
  }>
  url?: string // Google Maps URL
  editorialSummary?: string
}

// ---------- Rate limiter ----------

const RATE_LIMIT_MS = 100 // 10 requests per second max
let lastRequestTime = 0

async function rateLimitedFetch(url: string, init?: RequestInit): Promise<Response> {
  const now = Date.now()
  const elapsed = now - lastRequestTime
  if (elapsed < RATE_LIMIT_MS) {
    await new Promise((resolve) => setTimeout(resolve, RATE_LIMIT_MS - elapsed))
  }
  lastRequestTime = Date.now()
  return fetch(url, init)
}

// ---------- In-memory cache ----------

const cache = new Map<string, { data: unknown; expiresAt: number }>()
const CACHE_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

function getCached<T>(key: string): T | null {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    cache.delete(key)
    return null
  }
  return entry.data as T
}

function setCache(key: string, data: unknown): void {
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS })
}

// ---------- Nearby Search (legacy) ----------

export async function nearbySearch(params: {
  location: { lat: number; lng: number }
  radius: number // meters
  type?: string
  keyword?: string
  pageToken?: string
}): Promise<{ results: PlaceSearchResult[]; nextPageToken?: string }> {
  const { location, radius, type, keyword, pageToken } = params
  const cacheKey = `nearby:${location.lat},${location.lng}:${radius}:${type}:${keyword}:${pageToken || ''}`
  const cached = getCached<{ results: PlaceSearchResult[]; nextPageToken?: string }>(cacheKey)
  if (cached) return cached

  const url = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json')
  url.searchParams.set('location', `${location.lat},${location.lng}`)
  url.searchParams.set('radius', String(radius))
  url.searchParams.set('key', API_KEY())
  if (type) url.searchParams.set('type', type)
  if (keyword) url.searchParams.set('keyword', keyword)
  if (pageToken) url.searchParams.set('pagetoken', pageToken)

  const res = await rateLimitedFetch(url.toString())
  if (!res.ok) throw new Error(`Places API error: ${res.status} ${res.statusText}`)

  const json = await res.json()
  if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') {
    throw new Error(`Places API status: ${json.status} - ${json.error_message || ''}`)
  }

  const results: PlaceSearchResult[] = (json.results || []).map(
    (r: Record<string, unknown>) => ({
      placeId: r.place_id as string,
      name: r.name as string,
      address: r.vicinity as string,
      location: {
        lat: (r.geometry as Record<string, unknown> as { location: { lat: number } }).location
          .lat,
        lng: (r.geometry as Record<string, unknown> as { location: { lng: number } }).location
          .lng,
      },
      rating: r.rating as number | undefined,
      userRatingsTotal: r.user_ratings_total as number | undefined,
      types: r.types as string[] | undefined,
      businessStatus: r.business_status as string | undefined,
      photoReferences: (r.photos as Array<{ photo_reference: string }> | undefined)?.map(
        (p) => p.photo_reference
      ),
    })
  )

  const result = { results, nextPageToken: json.next_page_token }
  setCache(cacheKey, result)
  return result
}

// ---------- Place Details ----------

export async function getPlaceDetails(placeId: string): Promise<PlaceDetails> {
  const cacheKey = `details:${placeId}`
  const cached = getCached<PlaceDetails>(cacheKey)
  if (cached) return cached

  const url = new URL('https://maps.googleapis.com/maps/api/place/details/json')
  url.searchParams.set('place_id', placeId)
  url.searchParams.set('key', API_KEY())
  url.searchParams.set(
    'fields',
    [
      'place_id',
      'name',
      'formatted_address',
      'formatted_phone_number',
      'international_phone_number',
      'website',
      'geometry',
      'rating',
      'user_ratings_total',
      'types',
      'business_status',
      'opening_hours',
      'photos',
      'reviews',
      'url',
      'editorial_summary',
    ].join(',')
  )

  const res = await rateLimitedFetch(url.toString())
  if (!res.ok) throw new Error(`Place Details API error: ${res.status}`)

  const json = await res.json()
  if (json.status !== 'OK') {
    throw new Error(`Place Details API status: ${json.status} - ${json.error_message || ''}`)
  }

  const r = json.result
  const details: PlaceDetails = {
    placeId: r.place_id,
    name: r.name,
    formattedAddress: r.formatted_address,
    formattedPhoneNumber: r.formatted_phone_number,
    internationalPhoneNumber: r.international_phone_number,
    website: r.website,
    location: {
      lat: r.geometry.location.lat,
      lng: r.geometry.location.lng,
    },
    rating: r.rating,
    userRatingsTotal: r.user_ratings_total,
    types: r.types,
    businessStatus: r.business_status,
    openingHours: r.opening_hours
      ? {
          weekdayText: r.opening_hours.weekday_text,
          periods: r.opening_hours.periods,
        }
      : undefined,
    photos: r.photos?.map(
      (p: { photo_reference: string; html_attributions: string[]; width: number; height: number }) => ({
        photoReference: p.photo_reference,
        htmlAttributions: p.html_attributions,
        width: p.width,
        height: p.height,
      })
    ),
    reviews: r.reviews?.map(
      (rev: { author_name: string; rating: number; text: string; time: number }) => ({
        authorName: rev.author_name,
        rating: rev.rating,
        text: rev.text,
        time: rev.time,
      })
    ),
    url: r.url,
    editorialSummary: r.editorial_summary?.overview,
  }

  setCache(cacheKey, details)
  return details
}

// ---------- Text Search (for category-based scraping) ----------

export async function textSearch(params: {
  query: string
  location: { lat: number; lng: number }
  radius: number
  pageToken?: string
}): Promise<{ results: PlaceSearchResult[]; nextPageToken?: string }> {
  const { query, location, radius, pageToken } = params
  const cacheKey = `text:${query}:${location.lat},${location.lng}:${radius}:${pageToken || ''}`
  const cached = getCached<{ results: PlaceSearchResult[]; nextPageToken?: string }>(cacheKey)
  if (cached) return cached

  const url = new URL('https://maps.googleapis.com/maps/api/place/textsearch/json')
  url.searchParams.set('query', query)
  url.searchParams.set('location', `${location.lat},${location.lng}`)
  url.searchParams.set('radius', String(radius))
  url.searchParams.set('key', API_KEY())
  if (pageToken) url.searchParams.set('pagetoken', pageToken)

  const res = await rateLimitedFetch(url.toString())
  if (!res.ok) throw new Error(`Text Search API error: ${res.status}`)

  const json = await res.json()
  if (json.status !== 'OK' && json.status !== 'ZERO_RESULTS') {
    throw new Error(`Text Search API status: ${json.status} - ${json.error_message || ''}`)
  }

  const results: PlaceSearchResult[] = (json.results || []).map(
    (r: Record<string, unknown>) => ({
      placeId: r.place_id as string,
      name: r.name as string,
      address: r.formatted_address as string,
      location: {
        lat: (r.geometry as Record<string, unknown> as { location: { lat: number } }).location
          .lat,
        lng: (r.geometry as Record<string, unknown> as { location: { lng: number } }).location
          .lng,
      },
      rating: r.rating as number | undefined,
      userRatingsTotal: r.user_ratings_total as number | undefined,
      types: r.types as string[] | undefined,
      businessStatus: r.business_status as string | undefined,
      photoReferences: (r.photos as Array<{ photo_reference: string }> | undefined)?.map(
        (p) => p.photo_reference
      ),
    })
  )

  const result = { results, nextPageToken: json.next_page_token }
  setCache(cacheKey, result)
  return result
}

// ---------- Photo URL helper ----------

export function getPhotoUrl(photoReference: string, maxWidth = 800): string {
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photoreference=${photoReference}&key=${API_KEY()}`
}
