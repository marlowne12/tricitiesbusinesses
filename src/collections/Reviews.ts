import type { CollectionConfig, CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/**
 * Recompute the platform review aggregates on the parent business whenever
 * a review is approved, unapproved, or deleted.
 */
async function recalculateBusinessRating(
  payload: Parameters<CollectionAfterChangeHook>[0]['req']['payload'],
  businessId: string | { id: string },
) {
  const bizId = typeof businessId === 'string' ? businessId : businessId.id
  if (!bizId) return

  const approved = await payload.find({
    collection: 'reviews',
    where: {
      and: [
        { business: { equals: bizId } },
        { status: { equals: 'approved' } },
      ],
    },
    limit: 0,
    depth: 0,
  })

  const allReviews = await payload.find({
    collection: 'reviews',
    where: {
      and: [
        { business: { equals: bizId } },
        { status: { equals: 'approved' } },
      ],
    },
    limit: 5000,
    depth: 0,
  })

  let sum = 0
  for (const r of allReviews.docs) {
    sum += r.rating as number
  }

  const count = approved.totalDocs
  const avg = count > 0 ? Math.round((sum / count) * 10) / 10 : 0

  await payload.update({
    collection: 'businesses',
    id: bizId,
    data: {
      gbp: {
        googleRating: avg,
        googleReviewCount: count,
      },
    },
    // Use direct DB update -- skip hooks to avoid infinite loop
    overrideAccess: true,
  })
}

const afterChangeHook: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  // Only recalculate when review status changes to/from 'approved'
  const statusChanged = !previousDoc || doc.status !== previousDoc.status
  if (statusChanged && (doc.status === 'approved' || previousDoc?.status === 'approved')) {
    await recalculateBusinessRating(req.payload, doc.business)
  }
  return doc
}

const afterDeleteHook: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (doc.status === 'approved') {
    await recalculateBusinessRating(req.payload, doc.business)
  }
  return doc
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: {
    useAsTitle: 'title',
    group: 'Directory',
    defaultColumns: ['title', 'business', 'rating', 'status', 'createdAt'],
  },
  access: {
    read: ({ req }) => {
      if (req.user?.role === 'admin') return true
      // Public can only see approved reviews
      return {
        status: { equals: 'approved' },
      }
    },
    create: () => true, // Anyone can submit a review
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      admin: {
        description: 'Review headline',
      },
    },
    {
      name: 'business',
      type: 'relationship',
      relationTo: 'businesses',
      required: true,
      index: true,
    },
    {
      name: 'rating',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
      admin: {
        step: 1,
      },
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
      minLength: 10,
      maxLength: 2000,
    },
    {
      name: 'authorName',
      type: 'text',
      required: true,
    },
    {
      name: 'authorEmail',
      type: 'email',
      required: true,
      admin: {
        description: 'Not displayed publicly, used for verification',
      },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        description: 'Linked user account (if logged in when reviewing)',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending Moderation', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Flagged', value: 'flagged' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'moderationNote',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Internal note from moderator',
        condition: (data) => data?.status === 'rejected' || data?.status === 'flagged',
      },
    },
    {
      name: 'isVerifiedPurchase',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'helpfulCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
  ],
  hooks: {
    afterChange: [afterChangeHook],
    afterDelete: [afterDeleteHook],
  },
}
