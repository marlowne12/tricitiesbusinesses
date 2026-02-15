import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/payload'
import type { SuggestionResult } from '@/lib/search'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')?.trim()

    if (!q || q.length < 2) {
      return NextResponse.json({ suggestions: [] })
    }

    const payload = await getPayload()

    // Run all three queries in parallel for speed
    const [businesses, categories, cities] = await Promise.all([
      payload.find({
        collection: 'businesses',
        where: {
          and: [
            { status: { equals: 'active' } },
            {
              or: [
                { name: { like: q } },
                { description: { like: q } },
              ],
            },
          ],
        },
        limit: 5,
        sort: '-isPremium,-gbp.googleRating',
        depth: 1,
      }),
      payload.find({
        collection: 'categories',
        where: {
          name: { like: q },
        },
        limit: 3,
        sort: 'displayOrder',
      }),
      payload.find({
        collection: 'cities',
        where: {
          name: { like: q },
        },
        limit: 2,
      }),
    ])

    const suggestions: SuggestionResult[] = []

    // Add city suggestions first (broad scope)
    for (const city of cities.docs) {
      suggestions.push({
        type: 'city',
        id: city.id,
        name: city.name,
        slug: city.slug,
      })
    }

    // Add category suggestions
    for (const cat of categories.docs) {
      suggestions.push({
        type: 'category',
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
      })
    }

    // Add business suggestions
    for (const biz of businesses.docs) {
      const category = biz.category as { name?: string } | undefined
      suggestions.push({
        type: 'business',
        id: biz.id,
        name: biz.name,
        slug: biz.slug,
        extra: category?.name,
      })
    }

    // Cap at 10 total suggestions
    return NextResponse.json({ suggestions: suggestions.slice(0, 10) })
  } catch (error) {
    console.error('Suggest API error:', error)
    return NextResponse.json(
      { error: 'An error occurred while fetching suggestions' },
      { status: 500 },
    )
  }
}
