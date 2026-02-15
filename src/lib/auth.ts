import { headers as getHeaders } from 'next/headers'
import { getPayload } from '@/lib/payload'

/**
 * Get the currently authenticated user from Payload's cookie-based auth.
 * Returns null if not authenticated.
 */
export async function getCurrentUser() {
  const payload = await getPayload()
  const headersList = await getHeaders()

  try {
    const { user } = await payload.auth({ headers: headersList })
    return user || null
  } catch {
    return null
  }
}

/**
 * Require authentication. Throws if not authenticated.
 */
export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}
