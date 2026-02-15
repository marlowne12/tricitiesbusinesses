import { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from '@/lib/payload'
import { CategoryGrid } from '@/components/CategoryGrid'
import { BusinessCard } from '@/components/BusinessCard'
import { MapSearchFilter } from '@/components/maps/MapSearchFilter'
import { CITY_CENTERS } from '@/components/maps/types'
import { MapPin, Users } from 'lucide-react'

interface CityPageProps {
  params: Promise<{ city: string }>
}

interface City {
  id: string
  name: string
  slug: string
  state: string
  county: string
  population?: number
  description?: string
  metaTitle?: string
  metaDescription?: string
}

interface Category {
  id: string
  name: string
  slug: string
  icon?: string | null
  description?: string | null
}

interface Business {
  id: string
  name: string
  slug: string
  description?: string | null
  address?: string | null
  phone?: string | null
  website?: string | null
  category: { name: string; slug: string } | string
  city: { name: string; slug: string } | string
  location?: {
    latitude?: number | null
    longitude?: number | null
  } | null
  gbp?: {
    googleRating?: number | null
    googleReviewCount?: number | null
    googlePhotos?: Array<{ url: string; attribution?: string | null }> | null
  } | null
  featuredImage?: { url: string; alt?: string } | null
  seoScore?: number | null
  isPremium?: boolean | null
}

export async function generateStaticParams() {
  return [
    { city: 'kennewick' },
    { city: 'pasco' },
    { city: 'richland' },
  ]
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { city: citySlug } = await params
  const payload = await getPayload()

  try {
    const cities = await payload.find({
      collection: 'cities',
      where: {
        slug: {
          equals: citySlug,
        },
      },
    })

    const city = cities.docs[0] as City | undefined

    if (!city) {
      return {
        title: 'City Not Found',
        description: 'The city you are looking for does not exist.',
      }
    }

    return {
      title: city.metaTitle || `${city.name} Businesses | Local Services Directory`,
      description: city.metaDescription || `Find the best local businesses in ${city.name}, ${city.state}. Browse restaurants, services, and more in the Tri-Cities area.`,
      alternates: {
        canonical: `/${city.slug}`,
      },
      openGraph: {
        title: city.metaTitle || `${city.name} Businesses`,
        description: city.metaDescription || `Find the best local businesses in ${city.name}, ${city.state}.`,
        type: 'website',
      },
    }
  } catch {
    return {
      title: 'Error Loading City',
      description: 'An error occurred while loading this city.',
    }
  }
}

export const revalidate = 86400 // 24 hours ISR

export default async function CityPage({ params }: CityPageProps) {
  const { city: citySlug } = await params
  const payload = await getPayload()

  // Fetch city data
  const citiesRes = await payload.find({
    collection: 'cities',
    where: {
      slug: {
        equals: citySlug,
      },
    },
  })

  const city = citiesRes.docs[0] as City | undefined

  if (!city) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">City Not Found</h1>
          <p className="mt-4 text-muted-foreground">
            The city you are looking for does not exist.
          </p>
          <Link href="/" className="mt-6 inline-block text-primary hover:underline">
            Return to home
          </Link>
        </div>
      </div>
    )
  }

  // Fetch all categories
  const categoriesRes = await payload.find({
    collection: 'categories',
    limit: 1000,
    sort: 'displayOrder',
  })

  const categories = categoriesRes.docs as Category[]

  // Fetch top 10 businesses for this city, sorted by rating
  const businessesRes = await payload.find({
    collection: 'businesses',
    where: {
      city: {
        equals: city.id,
      },
      status: {
        equals: 'active',
      },
    },
    limit: 10,
    sort: '-gbp.googleRating',
  })

  const businesses = businessesRes.docs as Business[]

  // JSON-LD schema for ItemList
  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Businesses in ${city.name}, ${city.state}`,
    description: `Browse ${categories.length} categories of local businesses in ${city.name}`,
    url: `${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/${city.slug}`,
    itemListElement: categories.map((category, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: category.name,
      url: `${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/${city.slug}/${category.slug}`,
    })),
  }

  return (
    <>
      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="border-b bg-gradient-to-b from-primary/5 to-background">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Best Businesses in {city.name}, {city.state}
              </h1>
              {city.description && (
                <p className="text-lg text-muted-foreground">{city.description}</p>
              )}

              {/* City Stats */}
              <div className="flex flex-wrap gap-8 pt-4">
                {city.population && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="size-5 text-primary" />
                    <span className="font-medium">
                      Population: {city.population.toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="size-5 text-primary" />
                  <span className="font-medium">{city.county} County</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="border-b">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="mb-12 space-y-2">
              <h2 className="text-3xl font-bold tracking-tight">
                Browse by Category
              </h2>
              <p className="text-muted-foreground">
                Find the right business for your needs in {city.name}
              </p>
            </div>

            <CategoryGrid
              categories={categories}
              className="mb-8"
            />

            {/* Category Links */}
            <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.slice(0, 9).map((category) => (
                <Link
                  key={category.id}
                  href={`/${city.slug}/${category.slug}`}
                  className="group rounded-lg border p-4 transition-colors hover:border-primary/50 hover:bg-primary/5"
                >
                  <span className="font-medium text-primary group-hover:underline">
                    View all {category.name} in {city.name} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Map Section */}
        {businesses.length > 0 && (
          <section className="border-b">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="mb-8 space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">
                  Find Businesses on the Map
                </h2>
                <p className="text-muted-foreground">
                  Explore {city.name} businesses by location
                </p>
              </div>

              <MapSearchFilter
                businesses={businesses}
                center={CITY_CENTERS[city.slug as keyof typeof CITY_CENTERS]}
              />
            </div>
          </section>
        )}

        {/* Top Rated Businesses */}
        {businesses.length > 0 && (
          <section className="bg-muted/20">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="mb-12 space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">
                  Top Rated Businesses
                </h2>
                <p className="text-muted-foreground">
                  Highly-rated businesses trusted by {city.name} residents
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {businesses.map((business) => (
                  <BusinessCard key={business.id} business={business} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* All Categories Links Section */}
        <section className="border-t">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <h2 className="mb-8 text-2xl font-bold">All Categories</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/${city.slug}/${category.slug}`}
                  className="group rounded-lg border p-3 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
                >
                  <span className="text-sm font-medium text-primary group-hover:underline">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
