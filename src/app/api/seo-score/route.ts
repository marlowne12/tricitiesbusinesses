import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { computeSEOScore, type SEOScoreInput } from '@/lib/seo-scorer'

/**
 * GET /api/seo-score?businessId=<id>
 * Returns the full SEO score breakdown for a business listing.
 */
export async function GET(req: NextRequest) {
  const businessId = req.nextUrl.searchParams.get('businessId')

  if (!businessId) {
    return NextResponse.json(
      { error: 'Missing businessId parameter' },
      { status: 400 },
    )
  }

  try {
    const payload = await getPayload({ config })

    const business = await payload.findByID({
      collection: 'businesses',
      id: businessId,
    })

    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    const result = computeSEOScore(business as unknown as SEOScoreInput)

    return NextResponse.json({
      businessId: business.id,
      businessName: business.name,
      ...result,
    })
  } catch (error) {
    console.error('[seo-score/route] Error:', error)
    return NextResponse.json(
      { error: 'Failed to compute SEO score' },
      { status: 500 },
    )
  }
}
