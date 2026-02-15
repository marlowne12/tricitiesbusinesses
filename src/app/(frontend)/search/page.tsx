import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getPayload } from '@/lib/payload'
import { SearchPageClient } from './SearchPageClient'

export const metadata: Metadata = {
  title: 'Search Businesses',
  description:
    'Search and discover local businesses in Richland, Kennewick, and Pasco, Washington. Filter by category, city, rating, and more.',
  alternates: {
    canonical: '/search',
  },
  openGraph: {
    title: 'Search Businesses | Tri-Cities Business Directory',
    description:
      'Search and discover local businesses in Richland, Kennewick, and Pasco, Washington.',
  },
}

export const dynamic = 'force-dynamic'

export default async function SearchPage() {
  const payload = await getPayload()

  // Fetch all categories and cities for filter sidebar
  const [categoriesResult, citiesResult] = await Promise.all([
    payload.find({
      collection: 'categories',
      sort: 'displayOrder',
      limit: 100,
      where: { parent: { exists: false } },
    }),
    payload.find({
      collection: 'cities',
      sort: 'name',
      limit: 20,
    }),
  ])

  const categories = categoriesResult.docs.map((c) => ({
    id: String(c.id),
    name: c.name,
    slug: c.slug,
  }))

  const cities = citiesResult.docs.map((c) => ({
    id: String(c.id),
    name: c.name,
    slug: c.slug,
  }))

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-12 w-full rounded-lg bg-muted" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 rounded-lg bg-muted" />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchPageClient categories={categories} cities={cities} />
    </Suspense>
  )
}
