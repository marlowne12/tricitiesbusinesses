import type { CollectionConfig } from 'payload'
import { sendLeadNotificationHook } from './hooks/sendLeadNotificationHook'

export const Leads: CollectionConfig = {
  slug: 'leads',
  hooks: {
    afterChange: [sendLeadNotificationHook],
  },
  admin: {
    useAsTitle: 'businessName',
    group: 'Sales',
    defaultColumns: ['businessName', 'contactName', 'source', 'intent', 'priority', 'status', 'createdAt'],
  },
  access: {
    read: ({ req }) => req.user?.role === 'admin',
    create: () => true, // Lead capture forms are public
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'businessName',
      type: 'text',
      required: true,
    },
    {
      name: 'business',
      type: 'relationship',
      relationTo: 'businesses',
      admin: {
        description: 'Linked business listing (if exists)',
      },
    },
    {
      name: 'contactName',
      type: 'text',
      required: true,
    },
    {
      name: 'contactEmail',
      type: 'email',
      required: true,
    },
    {
      name: 'contactPhone',
      type: 'text',
    },
    {
      name: 'source',
      type: 'select',
      required: true,
      defaultValue: 'seo_report',
      options: [
        { label: 'SEO Report', value: 'seo_report' },
        { label: 'Claim Listing', value: 'claim' },
        { label: 'Contact Form', value: 'contact' },
        { label: 'Premium Upgrade', value: 'premium' },
        { label: 'Referral', value: 'referral' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Contacted', value: 'contacted' },
        { label: 'Qualified', value: 'qualified' },
        { label: 'Proposal Sent', value: 'proposal' },
        { label: 'Won', value: 'won' },
        { label: 'Lost', value: 'lost' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'seoScore',
      type: 'number',
      min: 0,
      max: 100,
      admin: {
        position: 'sidebar',
        description: 'SEO score at time of lead capture',
        readOnly: true,
      },
    },
    {
      name: 'seoIssues',
      type: 'json',
      admin: {
        description: 'SEO issues captured at time of lead generation',
        readOnly: true,
      },
    },
    {
      name: 'message',
      type: 'textarea',
      admin: {
        description: 'Message from the lead / additional context',
      },
    },
    {
      name: 'notes',
      type: 'array',
      label: 'Follow-up Notes',
      fields: [
        {
          name: 'note',
          type: 'textarea',
          required: true,
        },
        {
          name: 'addedBy',
          type: 'relationship',
          relationTo: 'users',
        },
        {
          name: 'addedAt',
          type: 'date',
          defaultValue: () => new Date().toISOString(),
          admin: {
            readOnly: true,
          },
        },
      ],
    },
    {
      name: 'convertedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
        condition: (data) => data?.status === 'won',
      },
    },

    // ── Scoring & Tracking ──────────────────────────
    {
      name: 'priority',
      type: 'number',
      min: 0,
      max: 100,
      admin: {
        position: 'sidebar',
        description: 'Auto-computed lead priority (0-100, higher = hotter)',
        readOnly: true,
      },
    },
    {
      name: 'intent',
      type: 'select',
      options: [
        { label: 'High', value: 'high' },
        { label: 'Medium', value: 'medium' },
        { label: 'Low', value: 'low' },
      ],
      admin: {
        position: 'sidebar',
        description: 'Intent level based on lead source',
        readOnly: true,
      },
    },
    {
      name: 'tracking',
      type: 'group',
      label: 'Attribution',
      admin: {
        description: 'UTM parameters and referrer at time of submission',
      },
      fields: [
        { name: 'utmSource', type: 'text', admin: { readOnly: true } },
        { name: 'utmMedium', type: 'text', admin: { readOnly: true } },
        { name: 'utmCampaign', type: 'text', admin: { readOnly: true } },
        { name: 'utmTerm', type: 'text', admin: { readOnly: true } },
        { name: 'utmContent', type: 'text', admin: { readOnly: true } },
        { name: 'referrer', type: 'text', admin: { readOnly: true } },
      ],
    },
  ],
}
