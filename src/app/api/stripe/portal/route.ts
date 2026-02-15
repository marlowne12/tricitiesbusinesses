import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/payload'
import { createPortalSession } from '@/lib/stripe'

/**
 * POST /api/stripe/portal
 *
 * Creates a Stripe Customer Portal session for managing subscriptions.
 *
 * Body: { businessId: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { businessId } = body as { businessId: string }

    if (!businessId) {
      return NextResponse.json({ error: 'businessId is required' }, { status: 400 })
    }

    const payload = await getPayload()
    const business = await payload.findByID({
      collection: 'businesses',
      id: businessId,
    })

    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    const customerId = (business as unknown as { stripeCustomerId?: string }).stripeCustomerId
    if (!customerId) {
      return NextResponse.json(
        { error: 'No Stripe customer associated with this business' },
        { status: 400 }
      )
    }

    const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
    const session = await createPortalSession({
      customerId,
      returnUrl: `${serverUrl}/dashboard/billing`,
    })

    return NextResponse.json({ url: session.url })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[stripe/portal] Error: ${message}`)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
