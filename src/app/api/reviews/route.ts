import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'

/**
 * POST /api/reviews - Submit a new review
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    const { businessId, rating, title, content, authorName, authorEmail } = body

    // Validate required fields
    if (!businessId || !rating || !content || !authorName || !authorEmail) {
      return NextResponse.json(
        {
          error:
            'Missing required fields: businessId, rating, content, authorName, authorEmail',
        },
        { status: 400 },
      )
    }

    // Validate rating range
    const numRating = Number(rating)
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json(
        { error: 'Rating must be an integer between 1 and 5' },
        { status: 400 },
      )
    }

    // Validate content length
    if (content.length < 10 || content.length > 2000) {
      return NextResponse.json(
        { error: 'Content must be between 10 and 2000 characters' },
        { status: 400 },
      )
    }

    // Basic email format check
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })

    // Verify the business exists
    const business = await payload.findByID({
      collection: 'businesses',
      id: businessId,
      depth: 0,
    })

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 },
      )
    }

    // Check for duplicate review (same email + business)
    const existing = await payload.find({
      collection: 'reviews',
      where: {
        and: [
          { business: { equals: businessId } },
          { authorEmail: { equals: authorEmail } },
        ],
      },
      limit: 1,
      depth: 0,
    })

    if (existing.totalDocs > 0) {
      return NextResponse.json(
        { error: 'You have already submitted a review for this business' },
        { status: 409 },
      )
    }

    // Create the review (defaults to 'pending' status for moderation)
    const review = await payload.create({
      collection: 'reviews',
      data: {
        business: businessId,
        rating: numRating,
        title: title || undefined,
        content,
        authorName,
        authorEmail,
        status: 'pending',
        helpfulCount: 0,
      },
    })

    return NextResponse.json(
      {
        success: true,
        reviewId: review.id,
        message:
          'Thank you for your review! It will be visible after moderation.',
      },
      { status: 201 },
    )
  } catch (error) {
    console.error('[reviews/route] POST error:', error)
    return NextResponse.json(
      { error: 'Failed to submit review' },
      { status: 500 },
    )
  }
}

/**
 * GET /api/reviews?businessId=xxx&page=1&limit=10
 * Fetches approved reviews for a business, with aggregated stats
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const businessId = searchParams.get('businessId')
    const page = Math.max(1, Number(searchParams.get('page') || '1'))
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || '10')))
    const sort = searchParams.get('sort') || '-createdAt'

    if (!businessId) {
      return NextResponse.json(
        { error: 'businessId query parameter is required' },
        { status: 400 },
      )
    }

    const payload = await getPayload({ config })

    // Fetch approved reviews for this business
    const reviews = await payload.find({
      collection: 'reviews',
      where: {
        and: [
          { business: { equals: businessId } },
          { status: { equals: 'approved' } },
        ],
      },
      page,
      limit,
      sort,
      depth: 0,
    })

    // Compute aggregated stats from all approved reviews
    const allApproved = await payload.find({
      collection: 'reviews',
      where: {
        and: [
          { business: { equals: businessId } },
          { status: { equals: 'approved' } },
        ],
      },
      limit: 0, // just count
      depth: 0,
    })

    // For rating distribution we need to fetch all ratings
    const allReviews = await payload.find({
      collection: 'reviews',
      where: {
        and: [
          { business: { equals: businessId } },
          { status: { equals: 'approved' } },
        ],
      },
      limit: 1000,
      depth: 0,
    })

    const totalReviews = allApproved.totalDocs
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<number, number>
    let ratingSum = 0

    for (const r of allReviews.docs) {
      const rv = r.rating as number
      distribution[rv] = (distribution[rv] || 0) + 1
      ratingSum += rv
    }

    const averageRating = totalReviews > 0 ? ratingSum / totalReviews : 0

    return NextResponse.json({
      reviews: reviews.docs,
      pagination: {
        page: reviews.page,
        totalPages: reviews.totalPages,
        totalDocs: reviews.totalDocs,
        hasNextPage: reviews.hasNextPage,
        hasPrevPage: reviews.hasPrevPage,
      },
      stats: {
        totalReviews,
        averageRating: Math.round(averageRating * 10) / 10,
        distribution,
      },
    })
  } catch (error) {
    console.error('[reviews/route] GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 },
    )
  }
}
