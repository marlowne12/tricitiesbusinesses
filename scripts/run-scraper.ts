/**
 * CLI script to run the Google Places scraper outside of the API route.
 *
 * Usage:
 *   npx tsx scripts/run-scraper.ts --city kennewick --category plumbing --limit 100
 *   npx tsx scripts/run-scraper.ts --category restaurants          # all 3 cities, 100 limit
 *   npx tsx scripts/run-scraper.ts --category restaurants --limit 20
 *
 * Prerequisites:
 *   - GOOGLE_PLACES_API_KEY set in .env
 *   - DATABASE_URI set in .env
 *   - Cities and categories seeded (run seed.ts first)
 */

import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'
import { runScraper } from '../src/lib/scraper/run-scraper'

// ── Parse CLI arguments ──────────────────────────

function parseArgs(): { city?: string; category: string; limit: number } {
  const args = process.argv.slice(2)
  let city: string | undefined
  let category: string | undefined
  let limit = 100

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--city':
        city = args[++i]
        break
      case '--category':
        category = args[++i]
        break
      case '--limit':
        limit = parseInt(args[++i], 10)
        break
      case '--help':
      case '-h':
        printUsage()
        process.exit(0)
    }
  }

  if (!category) {
    console.error('Error: --category is required\n')
    printUsage()
    process.exit(1)
  }

  return { city, category, limit }
}

function printUsage() {
  console.log(`
Tri-Cities Business Scraper CLI
================================

Usage:
  npx tsx scripts/run-scraper.ts --category <name> [--city <slug>] [--limit <n>]

Options:
  --category  (required) Category to search for (e.g. "plumbing", "restaurants")
  --city      (optional) City slug to focus on: kennewick, pasco, richland
  --limit     (optional) Max businesses to import (default: 100)
  --help      Show this help message

Examples:
  npx tsx scripts/run-scraper.ts --category plumbing --city kennewick --limit 100
  npx tsx scripts/run-scraper.ts --category restaurants
  npx tsx scripts/run-scraper.ts --category "coffee shops" --limit 50

Available category slugs (from seed data):
  plumbing, electrical, hvac, roofing, landscaping, painting,
  cleaning-services, pest-control, auto-repair, auto-body, towing,
  restaurants, coffee-shops, bakeries, catering, dentists,
  doctors-clinics, fitness-gyms, salons-spas, lawyers, accountants,
  real-estate, insurance, it-services, web-design, tutoring,
  childcare, retail-stores, pet-services, event-venues
`)
}

// ── Main ──────────────────────────

async function main() {
  const { city, category, limit } = parseArgs()

  console.log('\n========================================')
  console.log('  Tri-Cities Business Scraper')
  console.log('========================================')
  console.log(`  Category: ${category}`)
  console.log(`  City:     ${city || 'all (kennewick, pasco, richland)'}`)
  console.log(`  Limit:    ${limit}`)
  console.log('========================================\n')

  // Check for API key
  if (!process.env.GOOGLE_PLACES_API_KEY) {
    console.error('Error: GOOGLE_PLACES_API_KEY is not set in .env')
    process.exit(1)
  }

  console.log('Initializing Payload CMS...')
  const payload = await getPayload({ config })

  console.log('Starting scraper...\n')
  const startTime = Date.now()

  const result = await runScraper(payload, { category, city, limit })

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1)

  console.log('\n========================================')
  console.log('  Scraper Results')
  console.log('========================================')
  console.log(`  Searched:  ${result.summary.searched} places`)
  console.log(`  Imported:  ${result.summary.imported} new businesses`)
  console.log(`  Refreshed: ${result.summary.refreshed} stale records`)
  console.log(`  Skipped:   ${result.summary.skipped}`)
  console.log(`  Errors:    ${result.summary.errors}`)
  console.log(`  Time:      ${elapsed}s`)
  console.log('========================================\n')

  if (result.errors.length > 0) {
    console.log('Errors:')
    for (const e of result.errors) {
      console.log(`  - ${e.placeId}: ${e.error}`)
    }
    console.log('')
  }

  if (result.imported.length > 0) {
    const avgScore =
      result.imported.reduce((sum, b) => sum + b.seoScore, 0) / result.imported.length
    console.log(`Average SEO score of imported businesses: ${avgScore.toFixed(1)}/100`)
  }

  process.exit(0)
}

main().catch((err) => {
  console.error('Scraper failed:', err)
  process.exit(1)
})
