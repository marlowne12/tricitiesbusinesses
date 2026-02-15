import type { Where } from 'payload'

// ── Types ──────────────────────────────────────

export interface SearchParams {
  q?: string
  category?: string
  city?: string
  rating?: number
  isPremium?: boolean
  sort?: 'rating' | 'newest' | 'name'
  limit?: number
  offset?: number
}

export interface SearchResult {
  results: Record<string, unknown>[]
  total: number
  page: number
  hasMore: boolean
}

export interface SuggestionResult {
  type: 'business' | 'category' | 'city'
  id: string | number
  name: string
  slug: string
  extra?: string // e.g. category name, city name
}

// ── Parse & Validate Query Params ──────────────

export function parseSearchParams(
  searchParams: URLSearchParams,
): SearchParams {
  const q = searchParams.get('q')?.trim() || undefined
  const category = searchParams.get('category')?.trim() || undefined
  const city = searchParams.get('city')?.trim() || undefined

  const rawRating = searchParams.get('rating')
  let rating: number | undefined
  if (rawRating) {
    const parsed = parseFloat(rawRating)
    if (!isNaN(parsed) && parsed >= 1 && parsed <= 5) {
      rating = parsed
    }
  }

  const rawIsPremium = searchParams.get('isPremium')
  let isPremium: boolean | undefined
  if (rawIsPremium === 'true') isPremium = true
  else if (rawIsPremium === 'false') isPremium = false

  const rawSort = searchParams.get('sort')
  const validSorts = ['rating', 'newest', 'name'] as const
  const sort = validSorts.includes(rawSort as typeof validSorts[number])
    ? (rawSort as SearchParams['sort'])
    : 'rating'

  const rawLimit = searchParams.get('limit')
  let limit = 20
  if (rawLimit) {
    const parsed = parseInt(rawLimit, 10)
    if (!isNaN(parsed) && parsed > 0) {
      limit = Math.min(parsed, 100) // Cap at 100
    }
  }

  const rawOffset = searchParams.get('offset')
  let offset = 0
  if (rawOffset) {
    const parsed = parseInt(rawOffset, 10)
    if (!isNaN(parsed) && parsed >= 0) {
      offset = parsed
    }
  }

  return { q, category, city, rating, isPremium, sort, limit, offset }
}

// ── Build Payload Where Query ──────────────────

export function buildSearchQuery(params: SearchParams): Where {
  const conditions: Where[] = []

  // Only show active businesses in search
  conditions.push({ status: { equals: 'active' } })

  // Full-text search: search across name and description using LIKE
  if (params.q) {
    conditions.push({
      or: [
        { name: { like: params.q } },
        { description: { like: params.q } },
      ],
    })
  }

  // Filter by category (using slug on the related category)
  if (params.category) {
    conditions.push({
      'category.slug': { equals: params.category },
    })
  }

  // Filter by city (using slug on the related city)
  if (params.city) {
    conditions.push({
      'city.slug': { equals: params.city },
    })
  }

  // Filter by minimum Google rating
  if (params.rating !== undefined) {
    conditions.push({
      'gbp.googleRating': { greater_than_equal: params.rating },
    })
  }

  // Filter by premium status
  if (params.isPremium !== undefined) {
    conditions.push({
      isPremium: { equals: params.isPremium },
    })
  }

  if (conditions.length === 0) return {}
  if (conditions.length === 1) return conditions[0]
  return { and: conditions }
}

// ── Sort Mapping ───────────────────────────────

export function getSortField(sort: SearchParams['sort']): string {
  switch (sort) {
    case 'newest':
      return '-createdAt'
    case 'name':
      return 'name'
    case 'rating':
    default:
      // Sort premium first, then by Google rating descending
      return '-isPremium,-gbp.googleRating'
  }
}
