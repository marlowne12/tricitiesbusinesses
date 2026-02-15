/**
 * Lead scoring, prioritization, deduplication, and CTA display logic.
 *
 * This module sits between the frontend components (LeadCaptureModal, business
 * pages) and the Leads collection / API route, providing:
 *   - Lead priority scoring (which leads to follow up first)
 *   - CTA display logic (when to show "Improve Your Listing")
 *   - SEO audit formatting (human-readable improvement recommendations)
 *   - Lead deduplication (prevent duplicate submissions)
 *   - Source categorization and UTM tracking helpers
 */

import type { SEOScoreResult } from '@/lib/seo-scorer'

// ---------------------------------------------------------------------------
// Lead Source Types
// ---------------------------------------------------------------------------

/** All possible lead sources, extending the Leads collection's source field */
export type LeadSource =
  | 'seo_report'
  | 'claim'
  | 'contact'
  | 'premium'
  | 'referral'

/** Classifies the intent level of a lead source */
export type LeadIntent = 'high' | 'medium' | 'low'

const SOURCE_INTENT: Record<LeadSource, LeadIntent> = {
  premium: 'high',     // Actively looking to pay
  claim: 'high',       // Wants to take ownership
  seo_report: 'medium', // Interested in improvement
  referral: 'medium',   // Warm introduction
  contact: 'low',       // General inquiry
}

export function getLeadIntent(source: LeadSource): LeadIntent {
  return SOURCE_INTENT[source] || 'low'
}

// ---------------------------------------------------------------------------
// Lead Priority Scoring
// ---------------------------------------------------------------------------

/**
 * Computes a 0-100 priority score for a lead, used for sorting the admin
 * leads dashboard. Higher score = follow up sooner.
 *
 * Factors (100 total):
 *   - Source intent:   30 pts (premium/claim = 30, seo_report/referral = 20, contact = 10)
 *   - Low SEO score:   25 pts (lower business SEO = higher sales opportunity)
 *   - Has phone:       15 pts (phone leads convert better)
 *   - Has message:     10 pts (engaged enough to write a note)
 *   - Recency:         20 pts (decays over 7 days)
 */
export interface LeadPriorityInput {
  source: LeadSource
  seoScore?: number | null
  contactPhone?: string | null
  message?: string | null
  createdAt?: string | Date | null
}

export function computeLeadPriority(lead: LeadPriorityInput): number {
  let priority = 0

  // Source intent (30 pts)
  const intent = getLeadIntent(lead.source)
  if (intent === 'high') priority += 30
  else if (intent === 'medium') priority += 20
  else priority += 10

  // Low SEO score = better sales opportunity (25 pts)
  // A business scoring 20/100 is a hotter lead than one scoring 80/100
  if (lead.seoScore != null) {
    const opportunityScore = Math.max(0, 100 - lead.seoScore)
    priority += Math.round((opportunityScore / 100) * 25)
  } else {
    // No SEO score = unknown = give mid-range points
    priority += 12
  }

  // Has phone number (15 pts)
  if (lead.contactPhone && lead.contactPhone.trim().length > 0) {
    priority += 15
  }

  // Has message (10 pts)
  if (lead.message && lead.message.trim().length > 0) {
    priority += 10
  }

  // Recency decay (20 pts) -- full marks within 24h, decays to 0 over 7 days
  if (lead.createdAt) {
    const ageMs = Date.now() - new Date(lead.createdAt).getTime()
    const ageDays = ageMs / (1000 * 60 * 60 * 24)
    const recencyPoints = Math.max(0, 20 - Math.round((ageDays / 7) * 20))
    priority += recencyPoints
  } else {
    priority += 20 // Assume fresh if no date
  }

  return Math.max(0, Math.min(100, priority))
}

// ---------------------------------------------------------------------------
// CTA Display Logic
// ---------------------------------------------------------------------------

/**
 * Determines whether to show the "Improve Your Listing" CTA on a business
 * page. This is the primary lead generation trigger.
 *
 * Show CTA when:
 *   - Business is NOT premium (already paying = don't nag)
 *   - SEO score is below 75 (there's room to improve)
 *   - Business is NOT claimed OR claimed with low score
 */
export interface BusinessCTAInput {
  seoScore?: number | null
  isPremium?: boolean | null
  status?: string | null
  owner?: unknown | null
}

export function shouldShowImprovementCTA(business: BusinessCTAInput): boolean {
  // Never show on premium listings -- they're already paying
  if (business.isPremium) return false

  // Always show if SEO score is low
  const score = business.seoScore ?? 0
  if (score < 75) return true

  // Show if unclaimed (no owner) regardless of score -- drive claims
  if (!business.owner && business.status !== 'claimed') return true

  return false
}

/**
 * Returns a human-readable CTA message based on the business SEO state.
 * Used by frontend components to customize the improvement prompt.
 */
export function getImprovementCTAMessage(business: BusinessCTAInput): {
  headline: string
  subtext: string
  buttonLabel: string
  leadSource: LeadSource
} {
  const score = business.seoScore ?? 0

  if (!business.owner && business.status !== 'claimed') {
    return {
      headline: 'Is this your business?',
      subtext: 'Claim this listing to update your information, respond to reviews, and boost your visibility.',
      buttonLabel: 'Claim This Listing',
      leadSource: 'claim',
    }
  }

  if (score < 40) {
    return {
      headline: 'This listing needs attention',
      subtext: `This business scores ${score}/100 for online visibility. We can help improve it.`,
      buttonLabel: 'Get a Free SEO Report',
      leadSource: 'seo_report',
    }
  }

  if (score < 75) {
    return {
      headline: 'Improve your visibility',
      subtext: `Your listing scores ${score}/100. A few changes could significantly boost your search rankings.`,
      buttonLabel: 'See What to Improve',
      leadSource: 'seo_report',
    }
  }

  return {
    headline: 'Go premium for more visibility',
    subtext: 'Upgrade to get featured placement, priority search results, and analytics.',
    buttonLabel: 'View Premium Plans',
    leadSource: 'premium',
  }
}

// ---------------------------------------------------------------------------
// SEO Audit Formatting
// ---------------------------------------------------------------------------

/**
 * Converts the raw SEO score breakdown into grouped, actionable
 * recommendations for the SEO audit detail view on business pages.
 */
export interface AuditRecommendation {
  category: string
  status: 'pass' | 'warning' | 'fail'
  label: string
  recommendation?: string
  points: number
  maxPoints: number
}

export function formatSEOAudit(result: SEOScoreResult): {
  grade: string
  recommendations: AuditRecommendation[]
  passCount: number
  warnCount: number
  failCount: number
} {
  const recommendations: AuditRecommendation[] = result.breakdown.map((item) => {
    const ratio = item.maxPoints > 0 ? item.points / item.maxPoints : 1
    let status: AuditRecommendation['status']
    if (ratio >= 1) status = 'pass'
    else if (ratio >= 0.5) status = 'warning'
    else status = 'fail'

    return {
      category: item.category,
      status,
      label: ratio >= 1
        ? `${item.category} looks good`
        : `${item.category} needs improvement`,
      recommendation: item.issue || undefined,
      points: item.points,
      maxPoints: item.maxPoints,
    }
  })

  // Sort: fails first, then warnings, then passes
  const statusOrder: Record<string, number> = { fail: 0, warning: 1, pass: 2 }
  recommendations.sort((a, b) => statusOrder[a.status] - statusOrder[b.status])

  const passCount = recommendations.filter((r) => r.status === 'pass').length
  const warnCount = recommendations.filter((r) => r.status === 'warning').length
  const failCount = recommendations.filter((r) => r.status === 'fail').length

  let grade: string
  if (result.score >= 90) grade = 'A'
  else if (result.score >= 75) grade = 'B'
  else if (result.score >= 60) grade = 'C'
  else if (result.score >= 40) grade = 'D'
  else grade = 'F'

  return { grade, recommendations, passCount, warnCount, failCount }
}

// ---------------------------------------------------------------------------
// Lead Deduplication
// ---------------------------------------------------------------------------

/**
 * Checks if a lead with the same email + business combination was submitted
 * recently (within the dedup window). Returns the existing lead ID if found.
 *
 * This is meant to be called from the API route before creating a new lead.
 */
export async function findDuplicateLead(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  payload: { find: (args: any) => Promise<{ docs: Array<{ id: string | number; [key: string]: unknown }> }> },
  contactEmail: string,
  businessId?: string | null,
  dedupWindowHours = 24,
): Promise<string | number | null> {
  const cutoff = new Date(Date.now() - dedupWindowHours * 60 * 60 * 1000).toISOString()

  const where: Record<string, unknown> = {
    contactEmail: { equals: contactEmail },
    createdAt: { greater_than: cutoff },
  }

  if (businessId) {
    where.business = { equals: businessId }
  }

  const existing = await payload.find({
    collection: 'leads',
    where,
    limit: 1,
    sort: '-createdAt',
  })

  return existing.docs.length > 0 ? existing.docs[0].id : null
}

// ---------------------------------------------------------------------------
// UTM / Referrer Tracking
// ---------------------------------------------------------------------------

/**
 * Extracts UTM parameters and referrer from a request's URL search params.
 * Returns a flat object suitable for storing in the lead's metadata.
 */
export interface TrackingData {
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmTerm?: string
  utmContent?: string
  referrer?: string
}

export function extractTrackingData(searchParams: URLSearchParams): TrackingData {
  const data: TrackingData = {}

  const utmSource = searchParams.get('utm_source')
  const utmMedium = searchParams.get('utm_medium')
  const utmCampaign = searchParams.get('utm_campaign')
  const utmTerm = searchParams.get('utm_term')
  const utmContent = searchParams.get('utm_content')
  const referrer = searchParams.get('ref') || searchParams.get('referrer')

  if (utmSource) data.utmSource = utmSource
  if (utmMedium) data.utmMedium = utmMedium
  if (utmCampaign) data.utmCampaign = utmCampaign
  if (utmTerm) data.utmTerm = utmTerm
  if (utmContent) data.utmContent = utmContent
  if (referrer) data.referrer = referrer

  return data
}
