import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/payload'
import {
  parseSearchParams,
  buildSearchQuery,
  getSortField,
  type SearchResult,
} from '@/lib/search'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params = parseSearchParams(searchParams)
    const where = buildSearchQuery(params)
    const sort = getSortField(params.sort)

    const payload = await getPayload()

    const result = await payload.find({
      collection: 'businesses',
      where,
      sort,
      limit: params.limit ?? 20,
      page: Math.floor((params.offset ?? 0) / (params.limit ?? 20)) + 1,
      depth: 1, // Resolve one level of relationships (city, category)
    })

    const response: SearchResult = {
      results: result.docs as unknown as Record<string, unknown>[],
      total: result.totalDocs,
      page: result.page ?? 1,
      hasMore: result.hasNextPage,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Search API error:', error)
    return NextResponse.json(
      { error: 'An error occurred while searching' },
      { status: 500 },
    )
  }
}
