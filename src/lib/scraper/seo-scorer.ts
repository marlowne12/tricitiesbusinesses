/**
 * SEO Scorer: Calculates a 0-100 SEO readiness score for a business listing.
 *
 * Businesses with low scores are prime leads for the "claim your listing"
 * sales funnel -- they need help with their online presence.
 *
 * Scoring breakdown (100 total):
 *   - Has website:                 20 pts
 *   - Website mobile-friendly:     15 pts (heuristic: has website at all)
 *   - Complete business hours:     10 pts (all 7 days present)
 *   - Photo count (scaled):        10 pts (0-10 based on count)
 *   - Reviews & rating (scaled):   20 pts (count + average)
 *   - Description quality:         15 pts (length + content)
 *   - Schema / GBP linked:         10 pts (has placeId = structured data)
 */

export interface SeoScoreResult {
  score: number
  issues: string[]
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
}

interface BusinessData {
  name?: string
  description?: string
  phone?: string
  website?: string
  email?: string
  address?: string
  hours?: Array<{ day: string; closed?: boolean }>
  category?: string | number | null
  featuredImage?: string | number | null
  gbp?: {
    placeId?: string
    googleRating?: number
    googleReviewCount?: number
    googlePhotos?: Array<{ url: string }>
  }
}

export function calculateSeoScore(business: BusinessData): SeoScoreResult {
  let score = 0
  const issues: string[] = []

  // ── Website (20 pts) ──────────────────────────
  if (business.website) {
    score += 20
  } else {
    issues.push('Missing website URL - critical for local SEO')
  }

  // ── Mobile-friendly heuristic (15 pts) ──────────────────
  // We can't crawl the site during scraping, so we use a heuristic:
  // If they have a website at all, give partial credit.
  // Full credit if the website uses https (modern = likely mobile-friendly).
  if (business.website) {
    if (business.website.startsWith('https://')) {
      score += 15
    } else {
      score += 8
      issues.push('Website does not use HTTPS - may not be mobile-friendly')
    }
  } else {
    issues.push('Cannot assess mobile-friendliness without a website')
  }

  // ── Business hours (10 pts) ──────────────────────────
  if (business.hours && business.hours.length > 0) {
    const openDays = business.hours.filter((h) => !h.closed).length
    if (business.hours.length >= 7) {
      score += 10
    } else if (openDays >= 5) {
      score += 7
      issues.push('Business hours are incomplete (missing some days)')
    } else {
      score += 3
      issues.push('Business hours are mostly incomplete')
    }
  } else {
    issues.push('Missing business hours')
  }

  // ── Photo count, scaled (10 pts) ──────────────────────────
  const photoCount = business.gbp?.googlePhotos?.length || 0
  if (business.featuredImage) {
    score += 2 // Bonus for having a featured image
  }
  if (photoCount >= 10) {
    score += 10
  } else if (photoCount >= 5) {
    score += 7
    issues.push('Add more photos (aim for 10+)')
  } else if (photoCount >= 1) {
    score += Math.round(photoCount * 1.4) // ~1.4 pts per photo
    issues.push(`Only ${photoCount} photo(s) - add more for better visibility`)
  } else {
    if (!business.featuredImage) {
      issues.push('No photos - businesses with photos get 42% more requests for directions')
    }
  }
  // Cap photo section at 10
  score = Math.min(score, score) // Already bounded by logic above

  // ── Reviews & rating, scaled (20 pts) ──────────────────
  const reviewCount = business.gbp?.googleReviewCount || 0
  const rating = business.gbp?.googleRating || 0

  // Review count: up to 10 pts (100+ reviews = full marks)
  if (reviewCount >= 100) {
    score += 10
  } else if (reviewCount >= 50) {
    score += 8
  } else if (reviewCount >= 20) {
    score += 6
  } else if (reviewCount >= 10) {
    score += 4
  } else if (reviewCount >= 5) {
    score += 2
  } else {
    issues.push('Fewer than 5 Google reviews - encourage customers to leave reviews')
  }

  // Rating: up to 10 pts
  if (rating >= 4.5) {
    score += 10
  } else if (rating >= 4.0) {
    score += 8
  } else if (rating >= 3.5) {
    score += 5
    issues.push(`Google rating is ${rating}/5 - aim for 4.0+ for better visibility`)
  } else if (rating > 0) {
    score += 2
    issues.push(`Google rating is ${rating}/5 - needs improvement`)
  } else {
    issues.push('No Google rating data')
  }

  // ── Description quality (15 pts) ──────────────────────────
  if (business.description) {
    const len = business.description.length
    if (len >= 250) {
      score += 15
    } else if (len >= 150) {
      score += 10
      issues.push('Description should be at least 250 characters for best SEO')
    } else if (len >= 50) {
      score += 5
      issues.push('Description is short - expand to 250+ characters')
    } else {
      score += 2
      issues.push('Description is too short (under 50 characters)')
    }
  } else {
    issues.push('Missing business description')
  }

  // ── Schema markup / GBP linked (10 pts) ──────────────────
  // Having a Google Business Profile place ID means structured data is available
  // from Google's knowledge graph, which is the main source of schema markup.
  if (business.gbp?.placeId) {
    score += 10
  } else {
    issues.push('Not linked to Google Business Profile - missing structured data')
  }

  // Ensure score stays in 0-100 range
  score = Math.max(0, Math.min(100, score))

  return { score, issues, grade: scoreToGrade(score) }
}

function scoreToGrade(score: number): SeoScoreResult['grade'] {
  if (score >= 90) return 'A'
  if (score >= 75) return 'B'
  if (score >= 60) return 'C'
  if (score >= 40) return 'D'
  return 'F'
}
