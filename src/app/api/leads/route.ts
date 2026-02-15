import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/payload'
import {
  computeLeadPriority,
  getLeadIntent,
  findDuplicateLead,
  extractTrackingData,
  type LeadSource,
} from '@/lib/leads'

/**
 * POST /api/leads
 *
 * Creates a new lead with priority scoring, deduplication, and UTM tracking.
 *
 * Body: {
 *   businessName: string (required)
 *   contactName:  string (required)
 *   contactEmail: string (required)
 *   contactPhone?: string
 *   source?: LeadSource
 *   message?: string
 *   businessId?: string
 *   seoScore?: number
 *   seoIssues?: string[]
 *   tracking?: { utmSource, utmMedium, utmCampaign, utmTerm, utmContent, referrer }
 * }
 *
 * Query params (optional, extracted automatically):
 *   utm_source, utm_medium, utm_campaign, utm_term, utm_content, ref
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const {
      businessName,
      contactName,
      contactEmail,
      contactPhone,
      source,
      message,
      businessId,
      seoScore,
      seoIssues,
      tracking: bodyTracking,
    } = body

    if (!businessName || !contactName || !contactEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: businessName, contactName, contactEmail' },
        { status: 400 },
      )
    }

    const payload = await getPayload()

    // --- Deduplication: check for recent submission with same email + business
    const duplicateId = await findDuplicateLead(
      payload,
      contactEmail,
      businessId || null,
      24, // 24-hour dedup window
    )

    if (duplicateId) {
      return NextResponse.json(
        {
          success: true,
          leadId: duplicateId,
          deduplicated: true,
          message: 'A similar inquiry was already submitted recently.',
        },
        { status: 200 },
      )
    }

    // --- UTM / tracking: merge URL params with body-provided tracking
    const urlTracking = extractTrackingData(req.nextUrl.searchParams)
    const tracking = {
      ...urlTracking,
      ...(bodyTracking || {}),
    }

    // --- Lead priority scoring
    const leadSource: LeadSource = source || 'contact'
    const intent = getLeadIntent(leadSource)
    const priority = computeLeadPriority({
      source: leadSource,
      seoScore: seoScore ?? null,
      contactPhone: contactPhone || null,
      message: message || null,
      createdAt: new Date().toISOString(),
    })

    // --- Create the lead
    const lead = await payload.create({
      collection: 'leads',
      data: {
        businessName,
        contactName,
        contactEmail,
        contactPhone: contactPhone || undefined,
        source: leadSource,
        message: message || undefined,
        business: businessId || undefined,
        seoScore: seoScore ?? undefined,
        seoIssues: seoIssues || undefined,
        status: 'new',
        priority,
        intent,
        tracking: Object.keys(tracking).length > 0 ? tracking : undefined,
      },
    })

    // Note: email notifications are now handled by the Leads collection's
    // afterChange hook (sendLeadNotificationHook), so we don't duplicate here.

    return NextResponse.json(
      { success: true, leadId: lead.id, priority, intent },
      { status: 201 },
    )
  } catch (error) {
    console.error('[leads/route] Error:', error)
    return NextResponse.json(
      { error: 'Failed to create lead' },
      { status: 500 },
    )
  }
}
