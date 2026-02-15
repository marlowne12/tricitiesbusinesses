import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * POST /api/reviews/vote - Vote a review as helpful or unhelpful
 * Body: { reviewId: string, vote: 'helpful' | 'unhelpful' }
 *
 * For simplicity, helpful increments the count and unhelpful decrements it.
 * In production you'd track per-user votes to prevent abuse.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { reviewId, vote } = body

    if (!reviewId || !vote) {
      return NextResponse.json(
        { error: 'Missing required fields: reviewId, vote' },
        { status: 400 },
      )
    }

    if (vote !== 'helpful' && vote !== 'unhelpful') {
      return NextResponse.json(
        { error: 'Vote must be "helpful" or "unhelpful"' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })

    // Fetch the current review
    const review = await payload.findByID({
      collection: 'reviews',
      id: reviewId,
      depth: 0,
    })

    if (!review) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 },
      )
    }

    const currentCount = (review.helpfulCount as number) || 0
    const newCount = vote === 'helpful'
      ? currentCount + 1
      : Math.max(0, currentCount - 1)

    // Update via Payload's local API -- bypasses normal access control
    // because vote endpoints are public
    await payload.update({
      collection: 'reviews',
      id: reviewId,
      data: {
        helpfulCount: newCount,
      },
      // Use overrideAccess since only admins can update reviews normally
      overrideAccess: true,
    })

    return NextResponse.json({
      success: true,
      helpfulCount: newCount,
    })
  } catch (error) {
    console.error('[reviews/vote] POST error:', error)
    return NextResponse.json(
      { error: 'Failed to register vote' },
      { status: 500 },
    )
  }
}
