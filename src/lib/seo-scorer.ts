/**
 * SEO Scoring Algorithm for business listings.
 *
 * Computes a 0-100 score based on listing completeness and quality signals.
 * Used by the Businesses collection beforeChange hook and the frontend
 * for real-time score previews.
 */

export interface SEOScoreInput {
  name?: string | null
  description?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  address?: string | null
  hours?: Array<unknown> | null
  category?: unknown | null
  featuredImage?: unknown | null
  gallery?: Array<unknown> | null
  gbp?: {
    placeId?: string | null
    googleRating?: number | null
    googleReviewCount?: number | null
    googlePhotos?: Array<unknown> | null
  } | null
  social?: {
    facebook?: string | null
    instagram?: string | null
    twitter?: string | null
    linkedin?: string | null
    youtube?: string | null
    yelp?: string | null
  } | null
}

export interface SEOScoreResult {
  score: number
  issues: string[]
  breakdown: Array<{
    category: string
    points: number
    maxPoints: number
    issue?: string
  }>
}

export function computeSEOScore(data: SEOScoreInput): SEOScoreResult {
  const breakdown: SEOScoreResult['breakdown'] = []
  const issues: string[] = []

  // ── Core Info (30 points) ──────────────────────
  // Business name (10 pts)
  if (data.name && data.name.length >= 3) {
    breakdown.push({ category: 'Business Name', points: 10, maxPoints: 10 })
  } else {
    breakdown.push({ category: 'Business Name', points: 0, maxPoints: 10, issue: 'Missing or too short business name' })
    issues.push('Missing or too short business name')
  }

  // Description (15 pts -- scaled by length)
  if (data.description) {
    const len = data.description.length
    if (len >= 150) {
      breakdown.push({ category: 'Description', points: 15, maxPoints: 15 })
    } else if (len >= 50) {
      breakdown.push({ category: 'Description', points: 10, maxPoints: 15, issue: 'Description could be longer (aim for 150+ characters)' })
      issues.push('Description could be longer (aim for 150+ characters)')
    } else {
      breakdown.push({ category: 'Description', points: 5, maxPoints: 15, issue: 'Description is too short (aim for 150+ characters)' })
      issues.push('Description is too short (aim for 150+ characters)')
    }
  } else {
    breakdown.push({ category: 'Description', points: 0, maxPoints: 15, issue: 'Missing business description' })
    issues.push('Missing business description')
  }

  // Primary category (5 pts)
  if (data.category) {
    breakdown.push({ category: 'Primary Category', points: 5, maxPoints: 5 })
  } else {
    breakdown.push({ category: 'Primary Category', points: 0, maxPoints: 5, issue: 'Missing primary category' })
    issues.push('Missing primary category')
  }

  // ── Contact Info (20 points) ──────────────────
  // Phone (8 pts)
  if (data.phone) {
    breakdown.push({ category: 'Phone Number', points: 8, maxPoints: 8 })
  } else {
    breakdown.push({ category: 'Phone Number', points: 0, maxPoints: 8, issue: 'Missing phone number' })
    issues.push('Missing phone number')
  }

  // Website (8 pts)
  if (data.website) {
    breakdown.push({ category: 'Website URL', points: 8, maxPoints: 8 })
  } else {
    breakdown.push({ category: 'Website URL', points: 0, maxPoints: 8, issue: 'Missing website URL' })
    issues.push('Missing website URL')
  }

  // Email (4 pts)
  if (data.email) {
    breakdown.push({ category: 'Email Address', points: 4, maxPoints: 4 })
  } else {
    breakdown.push({ category: 'Email Address', points: 0, maxPoints: 4, issue: 'Missing email address' })
    issues.push('Missing email address')
  }

  // ── Location (10 points) ──────────────────────
  if (data.address) {
    breakdown.push({ category: 'Street Address', points: 10, maxPoints: 10 })
  } else {
    breakdown.push({ category: 'Street Address', points: 0, maxPoints: 10, issue: 'Missing street address' })
    issues.push('Missing street address')
  }

  // ── Business Hours (8 points) ─────────────────
  if (data.hours && data.hours.length > 0) {
    if (data.hours.length >= 5) {
      breakdown.push({ category: 'Business Hours', points: 8, maxPoints: 8 })
    } else {
      breakdown.push({ category: 'Business Hours', points: 4, maxPoints: 8, issue: 'Incomplete business hours (add all days)' })
      issues.push('Incomplete business hours (add all days)')
    }
  } else {
    breakdown.push({ category: 'Business Hours', points: 0, maxPoints: 8, issue: 'Missing business hours' })
    issues.push('Missing business hours')
  }

  // ── Photos (12 points) ────────────────────────
  const hasFeatureImage = Boolean(data.featuredImage)
  const galleryCount = data.gallery?.length ?? 0
  const googlePhotoCount = data.gbp?.googlePhotos?.length ?? 0
  const totalPhotos = (hasFeatureImage ? 1 : 0) + galleryCount + googlePhotoCount

  if (totalPhotos >= 5) {
    breakdown.push({ category: 'Photos', points: 12, maxPoints: 12 })
  } else if (totalPhotos >= 1) {
    breakdown.push({ category: 'Photos', points: 6, maxPoints: 12, issue: 'Add more photos (aim for 5+)' })
    issues.push('Add more photos (aim for 5+)')
  } else {
    breakdown.push({ category: 'Photos', points: 0, maxPoints: 12, issue: 'No photos uploaded' })
    issues.push('No photos uploaded')
  }

  // ── Google Business Profile (10 points) ────────
  if (data.gbp?.placeId) {
    let gbpPoints = 5
    if (data.gbp.googleRating && data.gbp.googleRating >= 4.0 && (data.gbp.googleReviewCount ?? 0) >= 5) {
      gbpPoints = 10
    } else if (data.gbp.googleRating) {
      gbpPoints = 7
      issues.push('Improve Google rating (aim for 4.0+ with 5+ reviews)')
      breakdown.push({ category: 'Google Business Profile', points: gbpPoints, maxPoints: 10, issue: 'Improve Google rating (aim for 4.0+ with 5+ reviews)' })
    }
    if (gbpPoints === 5) {
      breakdown.push({ category: 'Google Business Profile', points: gbpPoints, maxPoints: 10, issue: 'Google Business Profile linked but needs reviews' })
      issues.push('Google Business Profile linked but needs reviews')
    } else if (gbpPoints === 10) {
      breakdown.push({ category: 'Google Business Profile', points: gbpPoints, maxPoints: 10 })
    }
  } else {
    breakdown.push({ category: 'Google Business Profile', points: 0, maxPoints: 10, issue: 'Not linked to Google Business Profile' })
    issues.push('Not linked to Google Business Profile')
  }

  // ── Social Presence (10 points) ───────────────
  const socialLinks = data.social
    ? [data.social.facebook, data.social.instagram, data.social.twitter, data.social.linkedin, data.social.youtube, data.social.yelp].filter(Boolean).length
    : 0

  if (socialLinks >= 3) {
    breakdown.push({ category: 'Social Media', points: 10, maxPoints: 10 })
  } else if (socialLinks >= 1) {
    breakdown.push({ category: 'Social Media', points: 5, maxPoints: 10, issue: 'Add more social media links (aim for 3+)' })
    issues.push('Add more social media links (aim for 3+)')
  } else {
    breakdown.push({ category: 'Social Media', points: 0, maxPoints: 10, issue: 'No social media profiles linked' })
    issues.push('No social media profiles linked')
  }

  const score = breakdown.reduce((sum, item) => sum + item.points, 0)

  return { score, issues, breakdown }
}

/**
 * Quick score computation (returns just the number and issues).
 * Used by the Businesses collection beforeChange hook.
 */
export function quickSEOScore(data: SEOScoreInput): { score: number; issues: string[] } {
  const { score, issues } = computeSEOScore(data)
  return { score, issues }
}
