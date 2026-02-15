import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'

if (!process.env.DATABASE_URI) {
  throw new Error('DATABASE_URI environment variable is not set')
}

const sql = neon(process.env.DATABASE_URI)
export const db = drizzle(sql)
