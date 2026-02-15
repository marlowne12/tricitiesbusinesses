import { Resend } from 'resend'

if (!process.env.RESEND_API_KEY) {
  console.warn('RESEND_API_KEY is not set. Email sending will be disabled.')
}

// Use a placeholder key when RESEND_API_KEY is not set so the constructor
// does not throw at build time. Actual sends will fail gracefully at runtime.
export const resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder')

export const FROM_EMAIL = 'Tri-Cities Business Directory <noreply@tricitiesbusinesses.com>'
export const AGENCY_EMAIL = process.env.AGENCY_NOTIFICATION_EMAIL || ''
