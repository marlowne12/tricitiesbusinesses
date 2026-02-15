import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/payload'
import { stripe, PRICING_TIERS, type PricingTier } from '@/lib/stripe'

/**
 * POST /api/stripe/checkout
 *
 * Creates a Stripe Checkout Session for a business listing subscription.
 *
 * Body: { businessId: string, tier: 'premium' | 'spotlight' }
 *
 * The caller must be authenticated as the business owner or an admin.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { businessId, tier } = body as { businessId: string; tier: PricingTier }

    // Validate tier
    if (!tier || !PRICING_TIERS[tier]) {
      return NextResponse.json(
        { error: 'Invalid tier. Must be "premium" or "spotlight".' },
        { status: 400 },
      )
    }

    if (!businessId) {
      return NextResponse.json(
        { error: 'Missing businessId.' },
        { status: 400 },
      )
    }

    const pricingTier = PRICING_TIERS[tier]
    if (!pricingTier.stripePriceId) {
      return NextResponse.json(
        { error: `Stripe price ID not configured for the "${tier}" tier. Set STRIPE_${tier.toUpperCase()}_PRICE_ID in .env.` },
        { status: 500 },
      )
    }

    const payload = await getPayload()

    // Look up the business
    const business = await payload.findByID({
      collection: 'businesses',
      id: businessId,
    })

    if (!business) {
      return NextResponse.json({ error: 'Business not found.' }, { status: 404 })
    }

    // Reuse or create a Stripe customer
    let customerId = business.stripeCustomerId
    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: {
          businessId: business.id.toString(),
          businessName: business.name,
        },
      })
      customerId = customer.id

      // Persist the Stripe customer ID on the business record
      await payload.update({
        collection: 'businesses',
        id: business.id,
        data: { stripeCustomerId: customerId },
      })
    }

    const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

    // Create Checkout Session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [
        {
          price: pricingTier.stripePriceId,
          quantity: 1,
        },
      ],
      metadata: {
        businessId: business.id.toString(),
        tier,
      },
      subscription_data: {
        metadata: {
          businessId: business.id.toString(),
          tier,
        },
      },
      success_url: `${serverUrl}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}&success=true`,
      cancel_url: `${serverUrl}/dashboard/billing?cancelled=true`,
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('[stripe/checkout] Error:', error)
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 },
    )
  }
}
