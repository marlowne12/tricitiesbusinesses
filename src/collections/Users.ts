import type { CollectionConfig } from 'payload'
import { sendWelcomeEmailHook } from './hooks/sendWelcomeEmailHook'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  hooks: {
    afterChange: [sendWelcomeEmailHook],
  },
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
    defaultColumns: ['email', 'role', 'createdAt'],
  },
  access: {
    read: () => true,
    create: ({ req }) => req.user?.role === 'admin',
    update: ({ req }) => req.user?.role === 'admin' || req.user?.role === 'business_owner',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'subscriber',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Business Owner', value: 'business_owner' },
        { label: 'Subscriber', value: 'subscriber' },
      ],
      access: {
        update: ({ req }) => req.user?.role === 'admin',
      },
    },
    {
      name: 'firstName',
      type: 'text',
    },
    {
      name: 'lastName',
      type: 'text',
    },
    {
      name: 'phone',
      type: 'text',
    },
    {
      name: 'ownedBusinesses',
      type: 'relationship',
      relationTo: 'businesses',
      hasMany: true,
      admin: {
        condition: (data) => data?.role === 'business_owner',
        description: 'Businesses this user owns/manages',
      },
    },
  ],
}
