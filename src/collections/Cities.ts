import type { CollectionConfig } from 'payload'

export const Cities: CollectionConfig = {
  slug: 'cities',
  admin: {
    useAsTitle: 'name',
    group: 'Directory',
    defaultColumns: ['name', 'state', 'slug'],
  },
  access: {
    read: () => true,
    create: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'URL-friendly name (e.g., "kennewick")',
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
      name: 'state',
      type: 'text',
      required: true,
      defaultValue: 'WA',
    },
    {
      name: 'county',
      type: 'text',
      defaultValue: 'Benton',
    },
    {
      name: 'description',
      type: 'textarea',
      admin: {
        description: 'Short description for SEO and city landing pages',
      },
    },
    {
      name: 'population',
      type: 'number',
      admin: {
        description: 'Approximate population for display',
      },
    },
    {
      name: 'latitude',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'longitude',
      type: 'number',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'metaTitle',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'SEO title override',
      },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'SEO description override',
      },
    },
  ],
}
