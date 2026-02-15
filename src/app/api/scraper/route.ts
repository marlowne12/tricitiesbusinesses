import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from '@/lib/payload'
import { runScraper } from '@/lib/scraper/run-scraper'

/**
 * POST /api/scraper
 *
 * Scrapes businesses from Google Places API for the Tri-Cities area.
 * Requires admin auth (PAYLOAD_SECRET as Bearer token).
 *
 * Body:
 *   category: string  - search term / category slug (e.g. "plumbing", "restaurants")
 *   city?: string     - city slug to focus on (e.g. "kennewick")
 *   limit?: number    - max businesses to import (default 100)
 *
 * Returns:
 *   { success, summary: { searched, imported, skipped, refreshed, errors }, imported, skipped, refreshed, errors }
 */
export async function POST(request: NextRequest) {
  // Auth: require PAYLOAD_SECRET as Bearer token
  const authHeader = request.headers.get('authorization')
  const expectedToken = process.env.PAYLOAD_SECRET
  if (!authHeader || !expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { category, city, limit = 100 } = body as {
    category: string
    city?: string
    limit?: number
  }

  if (!category) {
    return NextResponse.json({ error: 'category is required' }, { status: 400 })
  }

  const maxLimit = Math.min(limit, 200)

  try {
    const payload = await getPayload()
    const result = await runScraper(payload, { category, city, limit: maxLimit })
    return NextResponse.json({ success: true, ...result })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
