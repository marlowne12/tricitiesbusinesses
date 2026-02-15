import type { Metadata } from 'next'
import { getPayload } from '@/lib/payload'
import { HeroBanner } from '@/components/HeroBanner'
import { CategoryGrid } from '@/components/CategoryGrid'
import { BusinessCard } from '@/components/BusinessCard'

export const metadata: Metadata = {
  title: 'Tri-Cities Business Directory | Find Local Services',
  description:
    'Discover trusted local businesses in Richland, Kennewick, and Pasco, Washington. Browse by category, read reviews, and connect with top-rated service providers.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Tri-Cities Business Directory | Find Local Services',
    description:
      'Discover trusted local businesses in Richland, Kennewick, and Pasco, Washington.',
    type: 'website',
  },
}

// Schema.org Organization structured data for SEO
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Tri-Cities Business Directory',
  description:
    'A comprehensive directory of local businesses in the Tri-Cities area of Washington state — Richland, Kennewick, and Pasco.',
  areaServed: [
    {
      '@type': 'City',
      name: 'Richland',
      containedInPlace: { '@type': 'State', name: 'Washington' },
    },
    {
      '@type': 'City',
      name: 'Kennewick',
      containedInPlace: { '@type': 'State', name: 'Washington' },
    },
    {
      '@type': 'City',
      name: 'Pasco',
      containedInPlace: { '@type': 'State', name: 'Washington' },
    },
  ],
}

export default async function HomePage() {
  const payload = await getPayload()

  // Fetch top categories sorted by display order
  const { docs: categories } = await payload.find({
    collection: 'categories',
    sort: 'displayOrder',
    limit: 12,
    where: {
      parent: { exists: false },
    },
  })

  // Fetch featured/premium businesses, falling back to highest-rated
  const { docs: businesses } = await payload.find({
    collection: 'businesses',
    limit: 12,
    sort: '-isPremium,-gbp.googleRating',
    where: {
      status: { equals: 'active' },
    },
    depth: 1, // Populate city and category relationships
  })

  return (
    <>
      {/* Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />

      <HeroBanner />

      {/* Browse by Category */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Browse by Category
          </h2>
          <p className="mt-2 text-muted-foreground">
            Find the right business for your needs
          </p>
        </div>
        <CategoryGrid
          categories={categories.map((cat) => ({
            id: String(cat.id),
            name: cat.name,
            slug: cat.slug,
            icon: cat.icon ?? null,
          }))}
        />
      </section>

      {/* Featured Businesses */}
      {businesses.length > 0 && (
        <section className="border-t bg-muted/20">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Featured Businesses
              </h2>
              <p className="mt-2 text-muted-foreground">
                Top-rated businesses across the Tri-Cities
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {businesses.map((biz) => (
                <BusinessCard
                  key={biz.id}
                  business={{
                    id: String(biz.id),
                    name: biz.name,
                    slug: biz.slug,
                    category:
                      typeof biz.category === 'object' && biz.category
                        ? { name: biz.category.name, slug: biz.category.slug }
                        : String(biz.category),
                    city:
                      typeof biz.city === 'object' && biz.city
                        ? { name: biz.city.name, slug: biz.city.slug }
                        : String(biz.city),
                    gbp: biz.gbp ?? null,
                    featuredImage:
                      typeof biz.featuredImage === 'object' && biz.featuredImage
                        ? { url: biz.featuredImage.url ?? '', alt: biz.featuredImage.alt ?? undefined }
                        : null,
                    seoScore: biz.seoScore ?? null,
                    isPremium: biz.isPremium ?? false,
                    description: biz.description ?? null,
                  }}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
