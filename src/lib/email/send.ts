import { resend, FROM_EMAIL, AGENCY_EMAIL } from './resend'
import {
  leadNotificationEmail,
  leadConfirmationEmail,
  welcomeEmail,
  claimVerificationEmail,
  weeklyLeadDigestEmail,
} from './templates'

type SendResult = { success: boolean; error?: string }

async function sendEmail(params: {
  to: string
  subject: string
  html: string
}): Promise<SendResult> {
  if (!process.env.RESEND_API_KEY) {
    console.warn(`[email] Skipped sending "${params.subject}" (RESEND_API_KEY not set)`)
    return { success: false, error: 'RESEND_API_KEY not configured' }
  }

  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: params.to,
      subject: params.subject,
      html: params.html,
    })

    if (error) {
      console.error(`[email] Failed to send "${params.subject}":`, error)
      return { success: false, error: error.message }
    }

    console.log(`[email] Sent "${params.subject}" to ${params.to}`)
    return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error(`[email] Exception sending "${params.subject}":`, message)
    return { success: false, error: message }
  }
}

// ── Public send functions ──────────────────────────────

/**
 * Notify the agency about a new lead, and send confirmation to the submitter.
 */
export async function sendLeadNotifications(data: {
  businessName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  source: string
  seoScore?: number
  message?: string
}): Promise<{ agencyResult: SendResult; confirmationResult: SendResult }> {
  // Send notification to agency
  const notification = leadNotificationEmail(data)
  const agencyResult = AGENCY_EMAIL
    ? await sendEmail({ to: AGENCY_EMAIL, ...notification })
    : { success: false, error: 'AGENCY_NOTIFICATION_EMAIL not set' } as SendResult

  // Send confirmation to the lead submitter
  const confirmation = leadConfirmationEmail({
    contactName: data.contactName,
    businessName: data.businessName,
  })
  const confirmationResult = await sendEmail({
    to: data.contactEmail,
    ...confirmation,
  })

  return { agencyResult, confirmationResult }
}

/**
 * Send welcome email to a newly registered user.
 */
export async function sendWelcomeEmail(data: {
  firstName?: string
  email: string
}): Promise<SendResult> {
  const { subject, html } = welcomeEmail(data)
  return sendEmail({ to: data.email, subject, html })
}

/**
 * Send business claim verification email.
 */
export async function sendClaimVerificationEmail(data: {
  contactName: string
  businessName: string
  contactEmail: string
  verificationUrl: string
}): Promise<SendResult> {
  const { subject, html } = claimVerificationEmail(data)
  return sendEmail({ to: data.contactEmail, subject, html })
}

/**
 * Send weekly lead digest to the agency.
 */
export async function sendWeeklyLeadDigest(data: {
  weekStart: string
  weekEnd: string
  totalLeads: number
  newLeads: Array<{ businessName: string; source: string; seoScore?: number }>
  topCategories: Array<{ name: string; count: number }>
}): Promise<SendResult> {
  if (!AGENCY_EMAIL) {
    return { success: false, error: 'AGENCY_NOTIFICATION_EMAIL not set' }
  }
  const { subject, html } = weeklyLeadDigestEmail(data)
  return sendEmail({ to: AGENCY_EMAIL, subject, html })
}
