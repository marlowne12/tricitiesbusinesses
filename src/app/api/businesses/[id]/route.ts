import { NextRequest, NextResponse } from 'next/server'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from '@/lib/payload'

/**
 * PATCH /api/businesses/:id
 *
 * Allows authenticated business owners to update their listing details.
 * Admins can update any listing.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const payload = await getPayload()
    const headers = await getHeaders()
    const { user } = await payload.auth({ headers })

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify ownership
    const business = await payload.findByID({
      collection: 'businesses',
      id,
    })

    if (!business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 })
    }

    const userRole = (user as Record<string, unknown>).role as string
    if (userRole !== 'admin') {
      const ownerId =
        typeof business.owner === 'object' && business.owner
          ? String(business.owner.id)
          : String(business.owner)
      if (ownerId !== String(user.id)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
    }

    const body = await request.json()

    // Only allow updating safe fields -- prevent privilege escalation
    const allowedFields: Record<string, unknown> = {}
    const safeKeys = [
      'description',
      'phone',
      'email',
      'website',
      'address',
      'hours',
      'social',
    ] as const

    for (const key of safeKeys) {
      if (body[key] !== undefined) {
        allowedFields[key] = body[key]
      }
    }

    const updated = await payload.update({
      collection: 'businesses',
      id,
      data: allowedFields,
    })

    return NextResponse.json({ success: true, business: { id: updated.id } })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`[api/businesses] PATCH error: ${message}`)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
