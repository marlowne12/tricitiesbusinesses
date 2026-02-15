import type { CollectionAfterChangeHook } from 'payload'
import { sendLeadNotifications } from '@/lib/email'

/**
 * After a new lead is created (via Payload admin or Local API),
 * send notification to agency and confirmation to submitter.
 * Attached to the Leads collection's afterChange hooks.
 */
export const sendLeadNotificationHook: CollectionAfterChangeHook = async ({
  doc,
  operation,
}) => {
  if (operation !== 'create') return doc

  sendLeadNotifications({
    businessName: doc.businessName,
    contactName: doc.contactName,
    contactEmail: doc.contactEmail,
    contactPhone: doc.contactPhone,
    source: doc.source,
    seoScore: doc.seoScore,
    message: doc.message,
  }).catch((err) => {
    console.error('[hook:sendLeadNotification] Failed:', err)
  })

  return doc
}
