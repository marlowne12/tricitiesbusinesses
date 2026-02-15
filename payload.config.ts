import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import path from 'path'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import {
  Businesses,
  Categories,
  Cities,
  Leads,
  Media,
  Pages,
  Reviews,
  Users,
} from './src/collections'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || 'INSECURE-DEFAULT-SECRET-CHANGE-ME',
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
  }),
  editor: lexicalEditor(),
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'src/payload-types.ts'),
  },
  collections: [
    Users,
    Media,
    Businesses,
    Categories,
    Cities,
    Reviews,
    Leads,
    Pages,
  ],
  globals: [
    // Globals will be added later (SiteSettings, Navigation)
  ],
  plugins: [
    seoPlugin({
      collections: ['businesses', 'pages', 'categories', 'cities'],
      uploadsCollection: 'media',
      generateTitle: ({ doc }: { doc: Record<string, unknown> }) =>
        `${(doc?.name as string) || (doc?.title as string) || 'Page'} | Tri-Cities Business Directory`,
      generateDescription: ({ doc }: { doc: Record<string, unknown> }) =>
        (doc?.excerpt as string) || (doc?.description as string) || '',
    }),
  ],
  admin: {
    meta: {
      titleSuffix: ' - Tri-Cities Business Directory',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
})
