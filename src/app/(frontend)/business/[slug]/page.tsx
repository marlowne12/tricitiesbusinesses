import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {
  MapPin,
  Phone,
  Globe,
  Clock,
  Star,
  ExternalLink,
  Share2,
  ChevronRight,
} from 'lucide-react'
import { getPayload } from '@/lib/payload'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BusinessCard } from '@/components/BusinessCard'
import { SEOScoreBadge } from '@/components/SEOScoreBadge'
import { ImproveListingCTA } from '@/components/ImproveListingCTA'
import { ReviewList } from '@/components/ReviewList'
import { ReviewForm } from '@/components/ReviewForm'
import { BusinessDetailMap } from '@/components/maps'

// ── Types ──────────────────────────────────────

interface BusinessCity {
  id: string | number
  name: string
  slug: string
  state?: string
}

interface BusinessCategory {
  id: string | number
  name: string
  slug: string
}

interface MediaImage {
  url?: string | null
  alt?: string | null
  sizes?: {
    card?: { url?: string | null } | null
    hero?: { url?: string | null } | null
    thumbnail?: { url?: string | null } | null
  } | null
}

interface HoursEntry {
  day: string
  open?: string | null
  close?: string | null
  closed?: boolean | null
}

interface GalleryItem {
  image: MediaImage | string | number
  caption?: string | null
}

// ── Static Params ──────────────────────────────

export async function generateStaticParams() {
  const payload = await getPayload()
  const { docs } = await payload.find({
    collection: 'businesses',
    where: { status: { equals: 'active' } },
    limit: 1000,
    select: { slug: true },
  })
  return docs.map((doc) => ({ slug: doc.slug }))
}

// ── Dynamic Metadata ───────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const payload = await getPayload()
  const { docs } = await payload.find({
    collection: 'businesses',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
  })

  const business = docs[0]
  if (!business) return { title: 'Business Not Found' }

  const city =
    typeof business.city === 'object' && business.city
      ? (business.city as BusinessCity)
      : null
  const category =
    typeof business.category === 'object' && business.category
      ? (business.category as BusinessCategory)
      : null

  const title = `${business.name} - ${category?.name ?? 'Business'} in ${city?.name ?? 'Tri-Cities'}`
  const description =
    business.description ??
    `${business.name} is a ${category?.name ?? 'business'} located in ${city?.name ?? 'the Tri-Cities'}, WA. View hours, reviews, and contact information.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
  }
}

// ── Helpers ─────────────────────────────────────

function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  if (isNaN(hours)) return time
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const display = hours % 12 || 12
  return minutes ? `${display}:${String(minutes).padStart(2, '0')} ${suffix}` : `${display} ${suffix}`
}

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={
              i < Math.round(rating)
                ? 'size-5 fill-yellow-400 text-yellow-400'
                : 'size-5 fill-muted text-muted'
            }
          />
        ))}
      </div>
      <span className="text-sm font-medium">{rating.toFixed(1)}</span>
      <span className="text-sm text-muted-foreground">({count} reviews)</span>
    </div>
  )
}

// ── Page Component ──────────────────────────────

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const payload = await getPayload()

  // Fetch business with resolved relationships
  const { docs } = await payload.find({
    collection: 'businesses',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  })

  const business = docs[0]
  if (!business) notFound()

  const city =
    typeof business.city === 'object' && business.city
      ? (business.city as BusinessCity)
      : null
  const category =
    typeof business.category === 'object' && business.category
      ? (business.category as BusinessCategory)
      : null

  // Fetch reviews for this business (first page for SSR + all for stats)
  const [reviewsPage, allReviewsResult] = await Promise.all([
    payload.find({
      collection: 'reviews',
      where: {
        and: [
          { business: { equals: business.id } },
          { status: { equals: 'approved' } },
        ],
      },
      sort: '-createdAt',
      limit: 10,
      depth: 0,
    }),
    payload.find({
      collection: 'reviews',
      where: {
        and: [
          { business: { equals: business.id } },
          { status: { equals: 'approved' } },
        ],
      },
      limit: 1000,
      depth: 0,
    }),
  ])

  // Compute review stats for SSR
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  let ratingSum = 0
  for (const r of allReviewsResult.docs) {
    distribution[r.rating] = (distribution[r.rating] || 0) + 1
    ratingSum += r.rating
  }
  const totalReviews = allReviewsResult.totalDocs
  const averageRating = totalReviews > 0 ? Math.round((ratingSum / totalReviews) * 10) / 10 : 0

  const initialReviews = reviewsPage.docs.map((r) => ({
    id: String(r.id),
    title: r.title ?? null,
    rating: r.rating,
    content: r.content,
    authorName: r.authorName,
    helpfulCount: r.helpfulCount ?? 0,
    isVerifiedPurchase: r.isVerifiedPurchase ?? false,
    createdAt: r.createdAt,
  }))

  const initialStats = {
    totalReviews,
    averageRating,
    distribution,
  }

  // Fetch related businesses (same category, different business)
  const relatedQuery = await payload.find({
    collection: 'businesses',
    where: {
      and: [
        { status: { equals: 'active' } },
        { id: { not_equals: business.id } },
        ...(category
          ? [{ 'category.slug': { equals: category.slug } }]
          : []),
      ],
    },
    sort: '-isPremium,-gbp.googleRating',
    limit: 3,
    depth: 1,
  })
  const relatedBusinesses = relatedQuery.docs

  // Image handling
  const featuredImage =
    typeof business.featuredImage === 'object' && business.featuredImage
      ? (business.featuredImage as MediaImage)
      : null
  const gallery = (business.gallery ?? []) as GalleryItem[]
  const googlePhotos = business.gbp?.googlePhotos ?? []
  const hours = (business.hours ?? []) as HoursEntry[]
  const seoScore = business.seoScore ?? 0
  const seoIssues = Array.isArray(business.seoIssues) ? business.seoIssues as string[] : []

  const heroImageUrl =
    featuredImage?.sizes?.hero?.url ??
    featuredImage?.url ??
    googlePhotos[0]?.url ??
    null

  // Schema.org LocalBusiness structured data
  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: business.name,
    description: business.description ?? undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address,
      addressLocality: city?.name,
      addressRegion: city?.state ?? 'WA',
      addressCountry: 'US',
    },
    ...(business.phone && { telephone: business.phone }),
    ...(business.website && { url: business.website }),
    ...(business.location?.latitude &&
      business.location?.longitude && {
        geo: {
          '@type': 'GeoCoordinates',
          latitude: business.location.latitude,
          longitude: business.location.longitude,
        },
      }),
    ...(business.gbp?.googleRating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: business.gbp.googleRating,
        reviewCount: business.gbp.googleReviewCount ?? 0,
      },
    }),
    ...(hours.length > 0 && {
      openingHoursSpecification: hours
        .filter((h) => !h.closed && h.open && h.close)
        .map((h) => ({
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: h.day.charAt(0).toUpperCase() + h.day.slice(1),
          opens: h.open,
          closes: h.close,
        })),
    }),
  }

  const dayOrder = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ]

  const sortedHours = [...hours].sort(
    (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day),
  )

  return (
    <>
      {/* Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          {city && (
            <>
              <Link href={`/${city.slug}`} className="hover:text-foreground">
                {city.name}
              </Link>
              <ChevronRight className="size-3.5" />
            </>
          )}
          {category && (
            <>
              <Link
                href={`/search?category=${category.slug}`}
                className="hover:text-foreground"
              >
                {category.name}
              </Link>
              <ChevronRight className="size-3.5" />
            </>
          )}
          <span className="text-foreground">{business.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* ── Main Content (left 2/3) ──────────────── */}
          <div className="space-y-8 lg:col-span-2">
            {/* Hero Image */}
            {heroImageUrl && (
              <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={heroImageUrl}
                  alt={business.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  priority
                />
                {business.isPremium && (
                  <Badge className="absolute top-4 left-4 gap-1 bg-yellow-500 text-white">
                    Premium Listing
                  </Badge>
                )}
              </div>
            )}

            {/* Business Name & Rating */}
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">
                    {business.name}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    {category && (
                      <Badge variant="secondary">{category.name}</Badge>
                    )}
                    {city && (
                      <span className="flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3.5" />
                        {city.name}, WA
                      </span>
                    )}
                  </div>
                </div>
                {seoScore > 0 && (
                  <SEOScoreBadge score={seoScore} size="md" showLabel />
                )}
              </div>

              {business.gbp?.googleRating != null &&
                business.gbp.googleRating > 0 && (
                  <div className="mt-3">
                    <StarRating
                      rating={business.gbp.googleRating}
                      count={business.gbp.googleReviewCount ?? 0}
                    />
                  </div>
                )}
            </div>

            {/* Description */}
            {business.description && (
              <div>
                <h2 className="mb-2 text-lg font-semibold">About</h2>
                <p className="text-muted-foreground leading-relaxed">
                  {business.description}
                </p>
              </div>
            )}

            {/* Photo Gallery */}
            {(gallery.length > 0 || googlePhotos.length > 1) && (
              <div>
                <h2 className="mb-3 text-lg font-semibold">Photos</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {gallery.map((item, i) => {
                    const img =
                      typeof item.image === 'object' && item.image
                        ? (item.image as MediaImage)
                        : null
                    const url = img?.sizes?.card?.url ?? img?.url
                    if (!url) return null
                    return (
                      <div
                        key={i}
                        className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"
                      >
                        <Image
                          src={url}
                          alt={item.caption ?? `${business.name} photo ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 50vw, 33vw"
                        />
                      </div>
                    )
                  })}
                  {googlePhotos.slice(1).map((photo: { url: string; attribution?: string | null }, i: number) => (
                    <div
                      key={`gp-${i}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted"
                    >
                      <Image
                        src={photo.url}
                        alt={`${business.name} photo`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, 33vw"
                      />
                      {photo.attribution && (
                        <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white">
                          {photo.attribution}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Google Map */}
            {business.location?.latitude && business.location?.longitude && (
              <div>
                <h2 className="mb-3 text-lg font-semibold">Location</h2>
                <BusinessDetailMap
                  name={business.name}
                  latitude={business.location.latitude}
                  longitude={business.location.longitude}
                  address={`${business.address}${city ? `, ${city.name}, WA` : ''}`}
                  height="350px"
                />
              </div>
            )}

            {/* SEO Improve Listing CTA */}
            {seoScore < 70 && (
              <ImproveListingCTA
                businessName={business.name}
                businessId={String(business.id)}
                seoScore={seoScore}
                seoIssues={seoIssues}
              />
            )}

            {/* Reviews Section */}
            <div>
              <h2 className="mb-4 text-lg font-semibold">Reviews</h2>
              <ReviewList
                businessId={String(business.id)}
                initialReviews={initialReviews}
                initialStats={initialStats}
              />
            </div>

            {/* Write a Review */}
            <ReviewForm
              businessId={String(business.id)}
              businessName={business.name}
            />
          </div>

          {/* ── Sidebar (right 1/3) ──────────────────── */}
          <div className="space-y-6">
            {/* Contact Info Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {business.address && (
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="text-sm">
                      <p>{business.address}</p>
                      {city && (
                        <p className="text-muted-foreground">
                          {city.name}, WA
                        </p>
                      )}
                    </div>
                  </div>
                )}
                {business.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="size-4 shrink-0 text-muted-foreground" />
                    <a
                      href={`tel:${business.phone}`}
                      className="text-sm hover:underline"
                    >
                      {business.phone}
                    </a>
                  </div>
                )}
                {business.website && (
                  <div className="flex items-center gap-3">
                    <Globe className="size-4 shrink-0 text-muted-foreground" />
                    <a
                      href={business.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm hover:underline"
                    >
                      Visit Website
                      <ExternalLink className="size-3" />
                    </a>
                  </div>
                )}

                <Separator />

                <div className="flex flex-col gap-2">
                  {business.phone && (
                    <Button asChild className="w-full">
                      <a href={`tel:${business.phone}`}>Call Now</a>
                    </Button>
                  )}
                  {business.website && (
                    <Button asChild variant="outline" className="w-full">
                      <a
                        href={business.website}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Globe className="mr-2 size-4" />
                        Visit Website
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Business Hours Card */}
            {sortedHours.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Clock className="size-4" />
                    Business Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-2">
                    {sortedHours.map((entry) => (
                      <div
                        key={entry.day}
                        className="flex items-center justify-between text-sm"
                      >
                        <dt className="font-medium capitalize">{entry.day}</dt>
                        <dd className="text-muted-foreground">
                          {entry.closed
                            ? 'Closed'
                            : entry.open && entry.close
                              ? `${formatTime(entry.open)} - ${formatTime(entry.close)}`
                              : 'Hours not available'}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
            )}

            {/* Social Links */}
            {business.social &&
              Object.values(business.social).some(
                (v) => v && typeof v === 'string',
              ) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Follow Us</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {business.social.facebook && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={business.social.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Facebook
                          </a>
                        </Button>
                      )}
                      {business.social.instagram && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={business.social.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Instagram
                          </a>
                        </Button>
                      )}
                      {business.social.twitter && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={business.social.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Twitter
                          </a>
                        </Button>
                      )}
                      {business.social.linkedin && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={business.social.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            LinkedIn
                          </a>
                        </Button>
                      )}
                      {business.social.youtube && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={business.social.youtube}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            YouTube
                          </a>
                        </Button>
                      )}
                      {business.social.yelp && (
                        <Button asChild variant="outline" size="sm">
                          <a
                            href={business.social.yelp}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Yelp
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

            {/* Claim this Business CTA */}
            {!business.owner && (
              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="pt-6">
                  <h3 className="mb-2 font-semibold">Own this business?</h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Claim your listing to update information, respond to reviews,
                    and access premium features.
                  </p>
                  <Button asChild className="w-full">
                    <Link href={`/claim?business=${business.slug}`}>
                      Claim This Business
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Share */}
            <Card>
              <CardContent className="flex items-center gap-3 pt-6">
                <Share2 className="size-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Share this business
                </span>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Businesses */}
        {relatedBusinesses.length > 0 && (
          <section className="mt-16">
            <Separator className="mb-8" />
            <h2 className="mb-6 text-2xl font-bold">
              Related{' '}
              {category ? `${category.name} ` : ''}Businesses
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBusinesses.map((biz) => (
                <BusinessCard
                  key={biz.id}
                  business={{
                    id: String(biz.id),
                    name: biz.name,
                    slug: biz.slug,
                    category:
                      typeof biz.category === 'object' && biz.category
                        ? {
                            name: (biz.category as BusinessCategory).name,
                            slug: (biz.category as BusinessCategory).slug,
                          }
                        : String(biz.category),
                    city:
                      typeof biz.city === 'object' && biz.city
                        ? {
                            name: (biz.city as BusinessCity).name,
                            slug: (biz.city as BusinessCity).slug,
                          }
                        : String(biz.city),
                    gbp: biz.gbp ?? null,
                    featuredImage:
                      typeof biz.featuredImage === 'object' && biz.featuredImage
                        ? {
                            url: (biz.featuredImage as MediaImage).url ?? '',
                            alt:
                              (biz.featuredImage as MediaImage).alt ?? undefined,
                          }
                        : null,
                    seoScore: biz.seoScore ?? null,
                    isPremium: biz.isPremium ?? false,
                    description: biz.description ?? null,
                  }}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
