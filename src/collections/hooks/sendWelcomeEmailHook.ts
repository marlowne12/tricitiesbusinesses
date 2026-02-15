import type { CollectionAfterChangeHook } from 'payload'
import { sendWelcomeEmail } from '@/lib/email'

/**
 * After a new user is created, send them a welcome email.
 * Attached to the Users collection's afterChange hooks.
 */
export const sendWelcomeEmailHook: CollectionAfterChangeHook = async ({
  doc,
  operation,
}) => {
  if (operation !== 'create') return doc

  sendWelcomeEmail({
    firstName: doc.firstName,
    email: doc.email,
  }).catch((err) => {
    console.error('[hook:sendWelcomeEmail] Failed:', err)
  })

  return doc
}
