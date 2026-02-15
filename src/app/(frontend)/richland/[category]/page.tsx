import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { BusinessCard } from '@/components/BusinessCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { MapSearchFilter } from '@/components/maps/MapSearchFilter'
import { CITY_CENTERS } from '@/components/maps/types'
import { SortControls } from './sort-controls'

const CATEGORIES = [
  'plumbing',
  'electrical',
  'hvac',
  'roofing',
  'landscaping',
  'painting',
  'cleaning',
  'pest-control',
  'auto-repair',
  'handyman',
  'locksmith',
  'tree-service',
  'concrete-masonry',
  'fencing',
  'garage-door',
  'dental',
  'chiropractic',
  'physical-therapy',
  'accounting-tax',
  'legal-services',
  'insurance',
  'real-estate',
  'property-management',
  'photography',
  'dog-grooming',
  'tutoring',
  'web-design',
  'marketing',
  'it-support',
  'home-inspection',
]

const CATEGORY_NAMES: Record<string, string> = {
  'plumbing': 'Plumbing',
  'electrical': 'Electrical',
  'hvac': 'HVAC',
  'roofing': 'Roofing',
  'landscaping': 'Landscaping',
  'painting': 'Painting',
  'cleaning': 'Cleaning',
  'pest-control': 'Pest Control',
  'auto-repair': 'Auto Repair',
  'handyman': 'Handyman',
  'locksmith': 'Locksmith',
  'tree-service': 'Tree Service',
  'concrete-masonry': 'Concrete & Masonry',
  'fencing': 'Fencing',
  'garage-door': 'Garage Door',
  'dental': 'Dental',
  'chiropractic': 'Chiropractic',
  'physical-therapy': 'Physical Therapy',
  'accounting-tax': 'Accounting & Tax',
  'legal-services': 'Legal Services',
  'insurance': 'Insurance',
  'real-estate': 'Real Estate',
  'property-management': 'Property Management',
  'photography': 'Photography',
  'dog-grooming': 'Dog Grooming',
  'tutoring': 'Tutoring',
  'web-design': 'Web Design',
  'marketing': 'Marketing',
  'it-support': 'IT Support',
  'home-inspection': 'Home Inspection',
}

const RELATED_CATEGORIES: Record<string, string[]> = {
  'plumbing': ['electrical', 'hvac', 'home-inspection'],
  'electrical': ['plumbing', 'hvac', 'home-inspection'],
  'hvac': ['plumbing', 'electrical', 'home-inspection'],
  'roofing': ['electrical', 'home-inspection', 'cleaning'],
  'landscaping': ['painting', 'tree-service', 'cleaning'],
  'painting': ['cleaning', 'drywall', 'home-inspection'],
  'cleaning': ['landscaping', 'painting', 'pressure-washing'],
  'pest-control': ['cleaning', 'home-inspection'],
  'auto-repair': ['electrical', 'handyman'],
  'handyman': ['plumbing', 'electrical', 'painting'],
  'locksmith': ['security', 'handyman'],
  'tree-service': ['landscaping', 'cleaning'],
  'concrete-masonry': ['painting', 'roofing', 'fencing'],
  'fencing': ['concrete-masonry', 'gates', 'handyman'],
  'garage-door': ['handyman', 'locksmith', 'security'],
  'dental': ['chiropractic', 'physical-therapy'],
  'chiropractic': ['physical-therapy', 'dental'],
  'physical-therapy': ['chiropractic', 'dental'],
  'accounting-tax': ['legal-services', 'bookkeeping'],
  'legal-services': ['accounting-tax', 'real-estate'],
  'insurance': ['real-estate', 'property-management'],
  'real-estate': ['property-management', 'home-inspection'],
  'property-management': ['real-estate', 'maintenance'],
  'photography': ['videography', 'marketing'],
  'dog-grooming': ['pet-services', 'veterinary'],
  'tutoring': ['education', 'test-prep'],
  'web-design': ['graphic-design', 'marketing'],
  'marketing': ['web-design', 'photography'],
  'it-support': ['web-design', 'cybersecurity'],
  'home-inspection': ['plumbing', 'electrical', 'roofing'],
}

interface Business {
  id: string
  name: string
  slug: string
  category: { name: string; slug: string }
  city: { name: string; slug: string }
  address?: string | null
  phone?: string | null
  website?: string | null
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
  description?: string | null
}

interface PageProps {
  params: Promise<{
    category: string
  }>
}

export async function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    category,
  }))
}

async function fetchBusinesses(citySlug: string, categorySlug: string): Promise<Business[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
    const response = await fetch(
      `${baseUrl}/api/businesses?where[city][equals]=${citySlug}&where[category][equals]=${categorySlug}&limit=100`,
      {
        next: { revalidate: 86400 }
      }
    )
    if (!response.ok) return []
    const data = await response.json()
    // Sort by isPremium DESC, then rating DESC
    const sorted = (data.docs || []).sort((a: Business, b: Business) => {
      if (a.isPremium !== b.isPremium) return (b.isPremium ? 1 : 0) - (a.isPremium ? 1 : 0)
      return (b.gbp?.googleRating || 0) - (a.gbp?.googleRating || 0)
    })
    return sorted
  } catch (error) {
    console.error('Error fetching businesses:', error)
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { category } = await params
  const categoryName = CATEGORY_NAMES[category]

  if (!categoryName) {
    return {}
  }

  return {
    title: `${categoryName} in Richland, WA | Top Rated ${categoryName} Services`,
    description: `Find the best ${categoryName.toLowerCase()} in Richland, WA. Compare top-rated local ${categoryName.toLowerCase()} businesses, read reviews, and connect with trusted ${categoryName.toLowerCase()} providers.`,
    openGraph: {
      title: `${categoryName} in Richland, WA`,
      description: `Find the best ${categoryName.toLowerCase()} in Richland, WA`,
      url: `https://tricitiesbusinesses.com/richland/${category}`,
    },
    alternates: {
      canonical: `https://tricitiesbusinesses.com/richland/${category}`,
    },
  }
}

export default async function RichlandCategoryPage({ params }: PageProps) {
  const { category } = await params
  const categoryName = CATEGORY_NAMES[category]

  // Validate category
  if (!CATEGORIES.includes(category) || !categoryName) {
    notFound()
  }

  const businesses = await fetchBusinesses('richland', category)

  return (
    <>
      {/* Hero Section */}
      <section className="border-b bg-gradient-to-r from-slate-900 to-slate-700 text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Best {categoryName} in Richland, WA
            </h1>
            <p className="text-lg text-slate-200">
              Find the top-rated local {categoryName.toLowerCase()} businesses serving Richland. Compare ratings,
              reviews, and connect with the best {categoryName.toLowerCase()} providers in your area.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Controls */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              {businesses.length} business{businesses.length !== 1 ? 'es' : ''} found
            </span>
          </div>
          <SortControls />
        </div>

        {/* Map Section */}
        {businesses.length > 0 && (
          <div className="mb-12">
            <h2 className="mb-6 text-2xl font-bold">Businesses on the Map</h2>
            <MapSearchFilter
              businesses={businesses}
              center={CITY_CENTERS.richland}
            />
          </div>
        )}

        {/* Businesses Grid */}
        {businesses.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
            <p className="text-sm text-muted-foreground">
              No {categoryName.toLowerCase()} businesses found in Richland yet. Check back soon!
            </p>
          </div>
        )}

        {/* CTA Section */}
        <section className="mt-16 rounded-lg border border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-8">
          <div className="space-y-4 text-center">
            <h2 className="text-2xl font-bold">Own a {categoryName} Business in Richland?</h2>
            <p className="text-sm text-muted-foreground">
              Get your business listed and found by more customers in the Tri-Cities area
            </p>
            <Button asChild size="lg" className="mt-4">
              <Link href="/claim">Claim Your Business</Link>
            </Button>
          </div>
        </section>

        {/* Related Categories */}
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">Related Services</h2>
          <div className="flex flex-wrap gap-2">
            {(RELATED_CATEGORIES[category] || [])
              .slice(0, 3)
              .map((relatedCategory) => {
                const relatedName = CATEGORY_NAMES[relatedCategory]
                return relatedName ? (
                  <Link key={relatedCategory} href={`/richland/${relatedCategory}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-slate-100">
                      {relatedName}
                    </Badge>
                  </Link>
                ) : null
              })}
          </div>
        </section>

        {/* Schema.org Markup */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: `${categoryName} in Richland, WA`,
              description: `Find the best ${categoryName.toLowerCase()} in Richland, WA`,
              url: `https://tricitiesbusinesses.com/richland/${category}`,
              itemListElement: businesses.map((business, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                item: {
                  '@type': 'LocalBusiness',
                  '@context': 'https://schema.org',
                  name: business.name,
                  description: business.description,
                  url: `https://tricitiesbusinesses.com/richland/${business.slug}`,
                  image: business.featuredImage?.url || business.gbp?.googlePhotos?.[0]?.url,
                  telephone: '',
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Richland',
                    addressRegion: 'WA',
                  },
                  aggregateRating:
                    business.gbp?.googleRating && business.gbp?.googleReviewCount
                      ? {
                          '@type': 'AggregateRating',
                          ratingValue: business.gbp.googleRating,
                          reviewCount: business.gbp.googleReviewCount,
                        }
                      : undefined,
                },
              })),
            }),
          }}
        />
      </div>
    </>
  )
}
