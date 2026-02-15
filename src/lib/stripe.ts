import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY is not set - Stripe features will be disabled')
}

// Use a placeholder key when STRIPE_SECRET_KEY is not set so the constructor
// does not throw at build time. Actual API calls will fail at runtime.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_placeholder', {
  apiVersion: '2026-01-28.clover',
  typescript: true,
})

/**
 * Pricing tiers for business listings.
 *
 * stripePriceId values should be created in the Stripe Dashboard and
 * configured via environment variables. This lets you swap between
 * test and live price IDs without code changes.
 */
export const PRICING_TIERS = {
  premium: {
    name: 'Premium',
    priceMonthly: 2900, // $29.00 in cents
    stripePriceId: process.env.STRIPE_PREMIUM_PRICE_ID || '',
    features: [
      'Priority placement in search results',
      'Highlighted listing badge',
      'Business hours display',
      'Photo gallery (up to 10)',
      'Direct website link',
      'Monthly analytics report',
    ],
  },
  spotlight: {
    name: 'Spotlight',
    priceMonthly: 7900, // $79.00 in cents
    stripePriceId: process.env.STRIPE_SPOTLIGHT_PRICE_ID || '',
    features: [
      'Everything in Premium',
      'Featured on homepage carousel',
      'Top placement in category pages',
      'Unlimited photo gallery',
      'Video embed support',
      'Lead capture form on listing',
      'Weekly analytics report',
      'Social media links',
    ],
  },
}

export type PricingTier = keyof typeof PRICING_TIERS

/**
 * Create or retrieve a Stripe customer for a business.
 */
export async function getOrCreateCustomer(params: {
  email: string
  name: string
  businessId: string
}): Promise<Stripe.Customer> {
  const { email, name, businessId } = params

  const existing = await stripe.customers.list({ email, limit: 1 })
  if (existing.data.length > 0) {
    return existing.data[0]
  }

  return stripe.customers.create({
    email,
    name,
    metadata: { businessId },
  })
}

/**
 * Create a Stripe Customer Portal session for managing subscriptions.
 */
export async function createPortalSession(params: {
  customerId: string
  returnUrl: string
}): Promise<Stripe.BillingPortal.Session> {
  return stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  })
}

/**
 * Cancel a subscription at the end of the current billing period.
 */
export async function cancelSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription> {
  return stripe.subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  })
}
