import type { CollectionConfig } from 'payload'
import { quickSEOScore } from '@/lib/seo-scorer'

export const Businesses: CollectionConfig = {
  slug: 'businesses',
  admin: {
    useAsTitle: 'name',
    group: 'Directory',
    defaultColumns: ['name', 'city', 'category', 'status', 'seoScore', 'isPremium'],
    listSearchableFields: ['name', 'phone', 'address'],
  },
  access: {
    read: () => true,
    create: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => {
      if (req.user?.role === 'admin') return true
      if (req.user?.role === 'business_owner') {
        return {
          owner: { equals: req.user.id },
        }
      }
      return false
    },
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    // ── Core Info ──────────────────────────────────────
    {
      name: 'name',
      type: 'text',
      required: true,
      index: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.name) {
              return data.name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')
            }
            return value
          },
        ],
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      options: [
        { label: 'Pending Review', value: 'pending' },
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
        { label: 'Claimed', value: 'claimed' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Business description for the listing page',
      },
    },

    // ── Location ──────────────────────────────────────
    {
      name: 'city',
      type: 'relationship',
      relationTo: 'cities',
      required: true,
      index: true,
    },
    {
      name: 'address',
      type: 'text',
      required: true,
    },
    {
      name: 'location',
      type: 'group',
      fields: [
        {
          name: 'latitude',
          type: 'number',
        },
        {
          name: 'longitude',
          type: 'number',
        },
      ],
    },

    // ── Contact ──────────────────────────────────────
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'email',
      type: 'email',
    },
    {
      name: 'website',
      type: 'text',
      admin: {
        description: 'Full URL including https://',
      },
    },

    // ── Categories ──────────────────────────────────────
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      required: true,
      index: true,
    },
    {
      name: 'additionalCategories',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
    },

    // ── Google Business Profile Data ──────────────────
    {
      name: 'gbp',
      type: 'group',
      label: 'Google Business Profile',
      admin: {
        description: 'Data imported from Google Business Profile / Places API',
      },
      fields: [
        {
          name: 'placeId',
          type: 'text',
          unique: true,
          admin: {
            description: 'Google Places API place_id',
          },
        },
        {
          name: 'googleRating',
          type: 'number',
          min: 0,
          max: 5,
          admin: {
            step: 0.1,
          },
        },
        {
          name: 'googleReviewCount',
          type: 'number',
          min: 0,
          defaultValue: 0,
        },
        {
          name: 'googlePhotos',
          type: 'array',
          fields: [
            {
              name: 'url',
              type: 'text',
              required: true,
            },
            {
              name: 'attribution',
              type: 'text',
            },
          ],
        },
        {
          name: 'lastSynced',
          type: 'date',
          admin: {
            description: 'Last time data was synced from Google',
            readOnly: true,
          },
        },
      ],
    },

    // ── Hours of Operation ──────────────────────────────
    {
      name: 'hours',
      type: 'array',
      label: 'Business Hours',
      maxRows: 7,
      fields: [
        {
          name: 'day',
          type: 'select',
          required: true,
          options: [
            { label: 'Monday', value: 'monday' },
            { label: 'Tuesday', value: 'tuesday' },
            { label: 'Wednesday', value: 'wednesday' },
            { label: 'Thursday', value: 'thursday' },
            { label: 'Friday', value: 'friday' },
            { label: 'Saturday', value: 'saturday' },
            { label: 'Sunday', value: 'sunday' },
          ],
        },
        {
          name: 'open',
          type: 'text',
          admin: {
            description: 'Opening time (e.g., "09:00")',
          },
        },
        {
          name: 'close',
          type: 'text',
          admin: {
            description: 'Closing time (e.g., "17:00")',
          },
        },
        {
          name: 'closed',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Closed on this day',
          },
        },
      ],
    },

    // ── SEO Score ──────────────────────────────────────
    {
      name: 'seoScore',
      type: 'number',
      min: 0,
      max: 100,
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Computed SEO readiness score (0-100)',
        readOnly: true,
      },
    },
    {
      name: 'seoIssues',
      type: 'json',
      admin: {
        position: 'sidebar',
        description: 'List of SEO issues found during scoring',
        readOnly: true,
      },
    },

    // ── Premium / Monetization ──────────────────────────
    {
      name: 'isPremium',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Premium listing with enhanced features',
      },
    },
    {
      name: 'premiumTier',
      type: 'select',
      options: [
        { label: 'Premium ($29/mo)', value: 'premium' },
        { label: 'Spotlight ($79/mo)', value: 'spotlight' },
      ],
      admin: {
        position: 'sidebar',
        condition: (data) => data?.isPremium,
      },
    },
    {
      name: 'premiumExpiresAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        condition: (data) => data?.isPremium,
        description: 'When the current billing period ends',
      },
    },
    {
      name: 'stripeCustomerId',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => data?.isPremium,
      },
    },
    {
      name: 'stripeSubscriptionId',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
        condition: (data) => data?.isPremium,
      },
    },

    // ── Owner / Claim ──────────────────────────────────
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
        description: 'Business owner who claimed this listing',
      },
    },
    {
      name: 'claimedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },

    // ── Images ──────────────────────────────────────
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
        },
      ],
    },

    // ── Social Links ──────────────────────────────────
    {
      name: 'social',
      type: 'group',
      fields: [
        { name: 'facebook', type: 'text' },
        { name: 'instagram', type: 'text' },
        { name: 'twitter', type: 'text' },
        { name: 'linkedin', type: 'text' },
        { name: 'youtube', type: 'text' },
        { name: 'yelp', type: 'text' },
      ],
    },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data) {
          const { score, issues } = quickSEOScore(data)
          data.seoScore = score
          data.seoIssues = issues
        }
        return data
      },
    ],
  },
}
