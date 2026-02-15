import type { Metadata } from 'next'
import { getPayload } from '@/lib/payload'
import { CategoryGrid } from '@/components/CategoryGrid'

export const metadata: Metadata = {
  title: 'All Categories',
  description:
    'Browse all business categories in the Tri-Cities area. Find restaurants, home services, auto repair, health care, and more in Richland, Kennewick, and Pasco, WA.',
  alternates: {
    canonical: '/categories',
  },
  openGraph: {
    title: 'All Categories | Tri-Cities Business Directory',
    description:
      'Browse all business categories in the Tri-Cities area.',
  },
}

export default async function CategoriesPage() {
  const payload = await getPayload()

  const { docs: categories } = await payload.find({
    collection: 'categories',
    sort: 'displayOrder',
    limit: 100,
    where: {
      parent: { exists: false },
    },
  })

  const BASE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'https://tricitiesbusinesses.com'

  const categoryListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Business Categories in the Tri-Cities',
    description: `Browse ${categories.length} business categories across Richland, Kennewick, and Pasco, WA.`,
    numberOfItems: categories.length,
    itemListElement: categories.map((cat, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: cat.name,
      url: `${BASE_URL}/categories`,
    })),
  }

  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(categoryListSchema) }}
    />
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          All Categories
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Browse {categories.length} business categories across the Tri-Cities. Select a
          category to find top-rated local businesses in Richland, Kennewick, and Pasco.
        </p>
      </div>

      <CategoryGrid
        categories={categories.map((cat) => ({
          id: String(cat.id),
          name: cat.name,
          slug: cat.slug,
          icon: cat.icon ?? null,
          description: cat.description ?? null,
        }))}
      />
    </div>
    </>
  )
}
