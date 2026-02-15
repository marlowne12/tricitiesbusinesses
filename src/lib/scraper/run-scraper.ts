/**
 * Core scraper orchestrator.
 *
 * Used by both the API route (POST /api/scraper) and the CLI script
 * (scripts/run-scraper.ts). Separated from the route so it can be
 * imported without Next.js dependencies.
 */

import type { Payload } from 'payload'
import {
  textSearch,
  nearbySearch,
  getPlaceDetails,
} from './places-api'
import type { PlaceSearchResult } from './places-api'
import { normalizePlaceDetails, detectCity } from './normalizer'
import { calculateSeoScore } from './seo-scorer'

// Staleness threshold: re-scrape if data is older than 7 days
const STALE_THRESHOLD_MS = 7 * 24 * 60 * 60 * 1000

// Tri-Cities center coordinates (from seed data)
const TRI_CITIES_LOCATIONS: Record<string, { lat: number; lng: number }> = {
  richland: { lat: 46.2856, lng: -119.2845 },
  kennewick: { lat: 46.2112, lng: -119.1372 },
  pasco: { lat: 46.2396, lng: -119.1006 },
}

export interface ScraperResult {
  summary: {
    searched: number
    imported: number
    skipped: number
    refreshed: number
    errors: number
  }
  imported: Array<{ name: string; placeId: string; seoScore: number }>
  skipped: Array<{ name: string; reason: string }>
  refreshed: Array<{ name: string; placeId: string }>
  errors: Array<{ placeId: string; error: string }>
}

export async function runScraper(
  payload: Payload,
  params: { category: string; city?: string; limit: number }
): Promise<ScraperResult> {
  const { category, city, limit } = params

  // Load categories and cities from DB
  const [categoriesResult, citiesResult] = await Promise.all([
    payload.find({ collection: 'categories', limit: 100 }),
    payload.find({ collection: 'cities', limit: 20 }),
  ])

  const categoryMap = new Map(
    categoriesResult.docs.map((cat) => [
      (cat as unknown as { slug: string }).slug,
      (cat as unknown as { id: string | number }).id,
    ])
  )
  const cityMap = new Map(
    citiesResult.docs.map((c) => [
      (c as unknown as { slug: string }).slug,
      (c as unknown as { id: string | number }).id,
    ])
  )

  // Determine which cities to search
  const citiesToSearch = city ? [city] : ['kennewick', 'pasco', 'richland']

  // Collect results from all cities via hybrid text + nearby search
  const seenPlaceIds = new Set<string>()
  let allResults: PlaceSearchResult[] = []

  for (const citySlug of citiesToSearch) {
    const center = TRI_CITIES_LOCATIONS[citySlug] || TRI_CITIES_LOCATIONS.kennewick
    const radius = 15000 // 15km per city

    // Strategy 1: Text search (best for category queries)
    const textResults = await fetchAllPages(
      (pageToken) =>
        textSearch({
          query: `${category} in ${citySlug}, WA`,
          location: center,
          radius,
          pageToken,
        }),
      limit
    )

    for (const r of textResults) {
      if (!seenPlaceIds.has(r.placeId)) {
        seenPlaceIds.add(r.placeId)
        allResults.push(r)
      }
    }

    // Strategy 2: Nearby search with keyword (catches results text search misses)
    if (allResults.length < limit) {
      const nearbyResults = await fetchAllPages(
        (pageToken) =>
          nearbySearch({
            location: center,
            radius,
            keyword: category,
            pageToken,
          }),
        limit - allResults.length
      )

      for (const r of nearbyResults) {
        if (!seenPlaceIds.has(r.placeId)) {
          seenPlaceIds.add(r.placeId)
          allResults.push(r)
        }
      }
    }
  }

  // Sort by review count descending - most popular first
  allResults.sort((a, b) => (b.userRatingsTotal || 0) - (a.userRatingsTotal || 0))

  // Take top N
  allResults = allResults.slice(0, limit)

  console.log(
    `[scraper] Found ${allResults.length} places for "${category}" in ${citiesToSearch.join(', ')}`
  )

  const imported: ScraperResult['imported'] = []
  const skipped: ScraperResult['skipped'] = []
  const refreshed: ScraperResult['refreshed'] = []
  const errors: ScraperResult['errors'] = []

  for (const result of allResults) {
    try {
      // Check if business already exists by placeId
      const existing = await payload.find({
        collection: 'businesses',
        where: { 'gbp.placeId': { equals: result.placeId } },
        limit: 1,
      })

      if (existing.docs.length > 0) {
        const doc = existing.docs[0] as unknown as {
          id: string | number
          name: string
          gbp?: { lastSynced?: string }
        }

        // Check staleness - refresh if data is > 7 days old
        const lastSynced = doc.gbp?.lastSynced
          ? new Date(doc.gbp.lastSynced).getTime()
          : 0
        const isStale = Date.now() - lastSynced > STALE_THRESHOLD_MS

        if (isStale) {
          const details = await getPlaceDetails(result.placeId)
          const normalized = normalizePlaceDetails(details, category)
          const seoResult = calculateSeoScore({
            name: normalized.name,
            description: normalized.description,
            phone: normalized.phone,
            website: normalized.website,
            address: normalized.address,
            hours: normalized.hours,
            gbp: normalized.gbp,
          })

          await payload.update({
            collection: 'businesses',
            id: doc.id,
            data: {
              description: normalized.description,
              phone: normalized.phone || undefined,
              website: normalized.website || undefined,
              hours: normalized.hours,
              gbp: {
                placeId: normalized.gbp.placeId,
                googleRating: normalized.gbp.googleRating,
                googleReviewCount: normalized.gbp.googleReviewCount,
                googlePhotos: normalized.gbp.googlePhotos,
                lastSynced: normalized.gbp.lastSynced,
              },
              seoScore: seoResult.score,
              seoIssues: seoResult.issues,
            },
          })

          refreshed.push({ name: doc.name, placeId: result.placeId })
          console.log(`[scraper]   ~ Refreshed: ${doc.name}`)
        } else {
          skipped.push({ name: result.name, reason: 'Already exists (data is fresh)' })
        }
        continue
      }

      // New business - fetch full details
      const details = await getPlaceDetails(result.placeId)
      const normalized = normalizePlaceDetails(details, category)

      // Detect city from address
      const detectedCitySlug = detectCity(normalized.address)
      if (!detectedCitySlug) {
        skipped.push({ name: result.name, reason: 'Not in Tri-Cities area' })
        continue
      }

      const cityId = cityMap.get(detectedCitySlug)
      if (!cityId) {
        skipped.push({
          name: result.name,
          reason: `City "${detectedCitySlug}" not found in database`,
        })
        continue
      }

      // Resolve category ID
      let categoryId = categoryMap.get(normalized.categorySlug)
      if (!categoryId) {
        categoryId = categoryMap.get(category)
      }
      if (!categoryId) {
        categoryId = categoriesResult.docs[0]
          ? (categoriesResult.docs[0] as unknown as { id: string | number }).id
          : undefined
      }
      if (!categoryId) {
        skipped.push({
          name: result.name,
          reason: `Category "${normalized.categorySlug}" not found in database`,
        })
        continue
      }

      // Calculate SEO score
      const seoResult = calculateSeoScore({
        name: normalized.name,
        description: normalized.description,
        phone: normalized.phone,
        website: normalized.website,
        address: normalized.address,
        hours: normalized.hours,
        category: categoryId,
        gbp: normalized.gbp,
      })

      // Ensure unique slug
      const slugCheck = await payload.find({
        collection: 'businesses',
        where: { slug: { equals: normalized.slug } },
        limit: 1,
      })
      const slug =
        slugCheck.docs.length > 0
          ? `${normalized.slug}-${normalized.gbp.placeId.slice(-6)}`
          : normalized.slug

      // Create business record via Payload Local API
      await payload.create({
        collection: 'businesses',
        data: {
          name: normalized.name,
          slug,
          status: 'active',
          description: normalized.description,
          city: cityId,
          address: normalized.address,
          location: normalized.location,
          phone: normalized.phone || undefined,
          website: normalized.website || undefined,
          category: categoryId,
          gbp: {
            placeId: normalized.gbp.placeId,
            googleRating: normalized.gbp.googleRating,
            googleReviewCount: normalized.gbp.googleReviewCount,
            googlePhotos: normalized.gbp.googlePhotos,
            lastSynced: normalized.gbp.lastSynced,
          },
          hours: normalized.hours,
          seoScore: seoResult.score,
          seoIssues: seoResult.issues,
        },
      })

      imported.push({
        name: normalized.name,
        placeId: result.placeId,
        seoScore: seoResult.score,
      })

      console.log(
        `[scraper]   + ${normalized.name} (SEO: ${seoResult.score}, ${seoResult.grade})`
      )
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      errors.push({ placeId: result.placeId, error: message })
      console.error(`[scraper]   ! Error for ${result.placeId}: ${message}`)
    }
  }

  const summary = {
    searched: allResults.length,
    imported: imported.length,
    skipped: skipped.length,
    refreshed: refreshed.length,
    errors: errors.length,
  }

  console.log(
    `[scraper] Done: ${summary.imported} imported, ${summary.refreshed} refreshed, ${summary.skipped} skipped, ${summary.errors} errors`
  )

  return { summary, imported, skipped, refreshed, errors }
}

/**
 * Fetch up to 3 pages of results from a paginated Google Places search.
 */
async function fetchAllPages(
  searchFn: (
    pageToken?: string
  ) => Promise<{ results: PlaceSearchResult[]; nextPageToken?: string }>,
  maxResults: number
): Promise<PlaceSearchResult[]> {
  let all: PlaceSearchResult[] = []
  let nextPageToken: string | undefined

  for (let page = 0; page < 3 && all.length < maxResults; page++) {
    const response = await searchFn(nextPageToken)
    all = all.concat(response.results)
    nextPageToken = response.nextPageToken

    if (!nextPageToken) break

    // Google requires a ~2s delay before using nextPageToken
    await new Promise((resolve) => setTimeout(resolve, 2000))
  }

  return all.slice(0, maxResults)
}
