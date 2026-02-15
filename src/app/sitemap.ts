import type { MetadataRoute } from 'next'
import { getPayload } from '@/lib/payload'

const BASE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'https://tricitiesbusinesses.com'

const CITIES = ['kennewick', 'pasco', 'richland']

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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Use Payload Local API for reliable build-time generation
  let businessEntries: MetadataRoute.Sitemap = []
  try {
    const payload = await getPayload()
    const { docs: businesses } = await payload.find({
      collection: 'businesses',
      where: { status: { equals: 'active' } },
      limit: 10000,
      select: { slug: true, updatedAt: true },
    })
    businessEntries = businesses.map((biz) => ({
      url: `${BASE_URL}/business/${biz.slug}`,
      lastModified: biz.updatedAt ? new Date(biz.updatedAt as string) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))
  } catch (error) {
    console.error('Error fetching businesses for sitemap:', error)
  }

  return [
    // Homepage
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },

    // High-value static pages
    {
      url: `${BASE_URL}/categories`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/search`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/claim`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.2,
    },

    // City landing pages (high-value SEO targets)
    ...CITIES.map((city) => ({
      url: `${BASE_URL}/${city}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    })),

    // City x Category programmatic SEO pages (90 total)
    ...CITIES.flatMap((city) =>
      CATEGORIES.map((category) => ({
        url: `${BASE_URL}/${city}/${category}`,
        lastModified: new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ),

    // Individual business pages
    ...businessEntries,
  ]
}
