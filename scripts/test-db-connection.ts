import 'dotenv/config'
import { neon } from '@neondatabase/serverless'

async function testConnection() {
  const databaseUri = process.env.DATABASE_URI

  if (!databaseUri || databaseUri.includes('YOUR_PASSWORD')) {
    console.error(
      '❌ DATABASE_URI is not configured.\n' +
      '\n' +
      'To set up your Neon database:\n' +
      '1. Go to https://console.neon.tech and create an account\n' +
      '2. Create a new project named "tricitiesbusinesses"\n' +
      '3. Copy the connection string from the dashboard\n' +
      '4. Update DATABASE_URI in .env with your connection string\n' +
      '5. Run this script again: npx tsx scripts/test-db-connection.ts\n'
    )
    process.exit(1)
  }

  try {
    console.log('Connecting to Neon PostgreSQL...')
    const sql = neon(databaseUri)
    const result = await sql`SELECT version(), now() as current_time`
    console.log('✅ Database connection successful!')
    console.log(`   PostgreSQL version: ${result[0].version}`)
    console.log(`   Server time: ${result[0].current_time}`)
  } catch (error) {
    console.error('❌ Database connection failed:')
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  }
}

testConnection()
