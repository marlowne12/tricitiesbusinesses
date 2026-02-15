/**
 * Server-side geocoding helpers using the Google Maps Geocoding API.
 *
 * These are intended for use in:
 * - The scraper (normalizer.ts) to geocode addresses missing lat/lng
 * - API routes that need to convert addresses to coordinates
 * - Reverse geocoding to detect city from coordinates
 *
 * Uses the server-side GOOGLE_PLACES_API_KEY (not the frontend key).
 */

interface GeocodingResult {
  latitude: number
  longitude: number
  formattedAddress: string
}

interface ReverseGeocodingResult {
  formattedAddress: string
  city?: string
  state?: string
  zipCode?: string
}

/**
 * Forward geocode: convert an address string to lat/lng coordinates.
 *
 * @param address - Human-readable address (e.g. "123 Main St, Kennewick, WA")
 * @returns Coordinates and formatted address, or null if not found
 */
export async function geocodeAddress(
  address: string
): Promise<GeocodingResult | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY
  if (!apiKey) {
    console.warn("[geocoding] GOOGLE_PLACES_API_KEY not set, skipping geocode")
    return null
  }

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json")
  url.searchParams.set("address", address)
  url.searchParams.set("key", apiKey)
  // Bias toward Washington state for better Tri-Cities results
  url.searchParams.set("components", "administrative_area:WA|country:US")

  const res = await fetch(url.toString())
  if (!res.ok) {
    console.error(`[geocoding] API error: ${res.status}`)
    return null
  }

  const json = await res.json()
  if (json.status !== "OK" || !json.results?.length) {
    return null
  }

  const result = json.results[0]
  return {
    latitude: result.geometry.location.lat,
    longitude: result.geometry.location.lng,
    formattedAddress: result.formatted_address,
  }
}

/**
 * Reverse geocode: convert lat/lng coordinates to address components.
 *
 * @param latitude - Latitude
 * @param longitude - Longitude
 * @returns Address details, or null if not found
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<ReverseGeocodingResult | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY
  if (!apiKey) {
    console.warn("[geocoding] GOOGLE_PLACES_API_KEY not set, skipping reverse geocode")
    return null
  }

  const url = new URL("https://maps.googleapis.com/maps/api/geocode/json")
  url.searchParams.set("latlng", `${latitude},${longitude}`)
  url.searchParams.set("key", apiKey)

  const res = await fetch(url.toString())
  if (!res.ok) {
    console.error(`[geocoding] Reverse geocode API error: ${res.status}`)
    return null
  }

  const json = await res.json()
  if (json.status !== "OK" || !json.results?.length) {
    return null
  }

  const result = json.results[0]
  const components = result.address_components as Array<{
    long_name: string
    short_name: string
    types: string[]
  }>

  const city = components.find((c) => c.types.includes("locality"))?.long_name
  const state = components.find((c) =>
    c.types.includes("administrative_area_level_1")
  )?.short_name
  const zipCode = components.find((c) =>
    c.types.includes("postal_code")
  )?.long_name

  return {
    formattedAddress: result.formatted_address,
    city,
    state,
    zipCode,
  }
}

/**
 * Calculate the distance (in miles) between two coordinate points
 * using the Haversine formula.
 */
export function distanceMiles(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 3959 // Earth radius in miles
  const dLat = toRadians(lat2 - lat1)
  const dLng = toRadians(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Check if a coordinate falls within the Tri-Cities metro area.
 * Uses a generous bounding box around all three cities.
 */
export function isInTriCities(latitude: number, longitude: number): boolean {
  // Bounding box covering Kennewick, Pasco, Richland, and surrounding areas
  const bounds = {
    north: 46.35,
    south: 46.15,
    east: -119.0,
    west: -119.4,
  }

  return (
    latitude >= bounds.south &&
    latitude <= bounds.north &&
    longitude >= bounds.west &&
    longitude <= bounds.east
  )
}
