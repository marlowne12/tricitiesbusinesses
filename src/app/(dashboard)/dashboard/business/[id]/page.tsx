import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from '@/lib/payload'
import { PRICING_TIERS } from '@/lib/stripe'
import { BusinessManageClient } from './BusinessManageClient'

export const metadata: Metadata = {
  title: 'Manage Business',
}

export default async function BusinessManagePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const payload = await getPayload()
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user) return null

  let business
  try {
    business = await payload.findByID({
      collection: 'businesses',
      id,
      depth: 1,
    })
  } catch {
    notFound()
  }

  if (!business) notFound()

  // Verify ownership (admin can access any business)
  const userRole = (user as Record<string, unknown>).role as string
  if (userRole !== 'admin') {
    const ownerId =
      typeof business.owner === 'object' && business.owner
        ? String(business.owner.id)
        : String(business.owner)
    if (ownerId !== String(user.id)) {
      notFound()
    }
  }

  // Fetch lead count for this business
  const { totalDocs: leadCount } = await payload.find({
    collection: 'leads',
    where: { business: { equals: business.id } },
    limit: 0,
    overrideAccess: true,
  })

  // Serialize to plain object for client component
  const serializedBusiness = {
    id: String(business.id),
    name: business.name,
    slug: business.slug,
    status: business.status,
    description: business.description ?? '',
    address: business.address,
    phone: business.phone ?? '',
    email: business.email ?? '',
    website: business.website ?? '',
    city:
      typeof business.city === 'object' && business.city
        ? { id: String(business.city.id), name: business.city.name, slug: business.city.slug }
        : null,
    category:
      typeof business.category === 'object' && business.category
        ? { id: String(business.category.id), name: business.category.name, slug: business.category.slug }
        : null,
    gbp: {
      googleRating: business.gbp?.googleRating ?? null,
      googleReviewCount: business.gbp?.googleReviewCount ?? null,
    },
    seoScore: business.seoScore ?? 0,
    seoIssues: (business.seoIssues as string[] | null) ?? [],
    isPremium: business.isPremium ?? false,
    premiumTier: business.premiumTier ?? null,
    premiumExpiresAt: business.premiumExpiresAt ?? null,
    stripeCustomerId: business.stripeCustomerId ?? null,
    hours: (business.hours ?? []) as Array<{
      day: string
      open?: string | null
      close?: string | null
      closed?: boolean | null
      id?: string | null
    }>,
    social: {
      facebook: (business.social as Record<string, string | undefined>)?.facebook ?? '',
      instagram: (business.social as Record<string, string | undefined>)?.instagram ?? '',
      twitter: (business.social as Record<string, string | undefined>)?.twitter ?? '',
      linkedin: (business.social as Record<string, string | undefined>)?.linkedin ?? '',
      youtube: (business.social as Record<string, string | undefined>)?.youtube ?? '',
      yelp: (business.social as Record<string, string | undefined>)?.yelp ?? '',
    },
  }

  return (
    <BusinessManageClient
      business={serializedBusiness}
      leadCount={leadCount}
      pricingTiers={{
        premium: {
          name: PRICING_TIERS.premium.name,
          priceMonthly: PRICING_TIERS.premium.priceMonthly,
          features: PRICING_TIERS.premium.features,
        },
        spotlight: {
          name: PRICING_TIERS.spotlight.name,
          priceMonthly: PRICING_TIERS.spotlight.priceMonthly,
          features: PRICING_TIERS.spotlight.features,
        },
      }}
    />
  )
}
