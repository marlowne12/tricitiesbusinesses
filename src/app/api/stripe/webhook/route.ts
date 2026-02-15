import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { getPayload } from '@/lib/payload'
import type Stripe from 'stripe'

/**
 * POST /api/stripe/webhook
 *
 * Handles Stripe webhook events for subscription lifecycle.
 * Events handled:
 *   - checkout.session.completed: New subscription created
 *   - customer.subscription.updated: Subscription status changes (renewals, upgrades)
 *   - customer.subscription.deleted: Subscription cancelled
 *   - invoice.payment_failed: Payment failed
 */
export async function POST(request: Request) {
  const body = await request.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('[stripe/webhook] STRIPE_WEBHOOK_SECRET is not set')
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error(`[stripe/webhook] Signature verification failed: ${message}`)
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 })
  }

  const payload = await getPayload()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session, payload)
        break
      }

      case 'customer.subscription.updated': {
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription, payload)
        break
      }

      case 'customer.subscription.deleted': {
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription, payload)
        break
      }

      case 'invoice.payment_failed': {
        await handlePaymentFailed(event.data.object as Stripe.Invoice)
        break
      }

      default:
        console.log(`[stripe/webhook] Unhandled event type: ${event.type}`)
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[stripe/webhook] Error handling ${event.type}: ${message}`)
    // Return 200 to prevent Stripe from retrying on our application errors
  }

  return NextResponse.json({ received: true })
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

type PayloadInstance = Awaited<ReturnType<typeof getPayload>>

/**
 * Find a business by its Stripe subscription metadata.
 * Falls back to looking up by stripeCustomerId if metadata is missing.
 */
async function findBusinessBySubscription(
  subscription: Stripe.Subscription,
  payload: PayloadInstance,
) {
  // Prefer metadata lookup (more reliable)
  const businessId = subscription.metadata?.businessId
  if (businessId) {
    try {
      return await payload.findByID({ collection: 'businesses', id: businessId })
    } catch {
      // ID might be stale; fall through to customer lookup
    }
  }

  // Fallback: look up by Stripe customer ID
  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer.id

  const result = await payload.find({
    collection: 'businesses',
    where: { stripeCustomerId: { equals: customerId } },
    limit: 1,
  })

  return result.docs[0] || null
}

// ---------------------------------------------------------------------------
// Event Handlers
// ---------------------------------------------------------------------------

/**
 * Activates a subscription after successful checkout.
 * Sets isPremium, premiumTier, stripeSubscriptionId, and premiumExpiresAt.
 */
async function handleCheckoutCompleted(
  session: Stripe.Checkout.Session,
  payload: PayloadInstance,
) {
  const businessId = session.metadata?.businessId
  const tier = session.metadata?.tier as 'premium' | 'spotlight' | undefined

  if (!businessId || !tier) {
    console.warn('[stripe/webhook] checkout.session.completed missing metadata:', session.id)
    return
  }

  // Retrieve the full subscription to get the current period end date
  const subscriptionId =
    typeof session.subscription === 'string'
      ? session.subscription
      : session.subscription?.id

  if (!subscriptionId) {
    console.warn('[stripe/webhook] checkout.session.completed has no subscription:', session.id)
    return
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId)
  const periodEnd = subscription.items.data[0]?.current_period_end

  await payload.update({
    collection: 'businesses',
    id: businessId,
    data: {
      isPremium: true,
      premiumTier: tier,
      stripeCustomerId:
        typeof session.customer === 'string' ? session.customer : session.customer?.id,
      stripeSubscriptionId: subscriptionId,
      premiumExpiresAt: periodEnd
        ? new Date(periodEnd * 1000).toISOString()
        : undefined,
    },
  })

  console.log(`[stripe/webhook] Activated ${tier} subscription for business ${businessId}`)
}

/**
 * Handles subscription changes: renewals, upgrades/downgrades, cancellation pending.
 */
async function handleSubscriptionUpdated(
  subscription: Stripe.Subscription,
  payload: PayloadInstance,
) {
  const business = await findBusinessBySubscription(subscription, payload)
  if (!business) {
    console.warn('[stripe/webhook] subscription.updated: no matching business for', subscription.id)
    return
  }

  const tier = subscription.metadata?.tier as 'premium' | 'spotlight' | undefined
  const isActive = subscription.status === 'active' || subscription.status === 'trialing'
  const periodEnd = subscription.items.data[0]?.current_period_end

  await payload.update({
    collection: 'businesses',
    id: business.id,
    data: {
      isPremium: isActive,
      ...(tier && { premiumTier: tier }),
      stripeSubscriptionId: subscription.id,
      premiumExpiresAt: periodEnd
        ? new Date(periodEnd * 1000).toISOString()
        : undefined,
    },
  })

  console.log(
    `[stripe/webhook] Subscription updated for business ${business.id}: status=${subscription.status}, tier=${tier || 'unchanged'}`,
  )
}

/**
 * Deactivates a subscription that has been fully cancelled or expired.
 */
async function handleSubscriptionDeleted(
  subscription: Stripe.Subscription,
  payload: PayloadInstance,
) {
  const business = await findBusinessBySubscription(subscription, payload)
  if (!business) {
    console.warn('[stripe/webhook] subscription.deleted: no matching business for', subscription.id)
    return
  }

  await payload.update({
    collection: 'businesses',
    id: business.id,
    data: {
      isPremium: false,
      premiumTier: null as unknown as undefined,
      stripeSubscriptionId: '',
      premiumExpiresAt: '',
    },
  })

  console.log(`[stripe/webhook] Subscription cancelled for business ${business.id}`)
}

/**
 * Logs a payment failure. The subscription stays active until Stripe exhausts
 * its retry schedule, at which point customer.subscription.deleted fires.
 */
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const customerId =
    typeof invoice.customer === 'string' ? invoice.customer : invoice.customer?.id

  console.warn(
    `[stripe/webhook] Payment failed for customer ${customerId}, invoice ${invoice.id}. ` +
      'Stripe will retry according to its dunning schedule.',
  )
}
