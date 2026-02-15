// HTML email templates for the Tri-Cities Business Directory
// Using inline styles for maximum email client compatibility

const baseStyles = `
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1a1a2e;
  line-height: 1.6;
`

const headerHtml = `
  <div style="background-color: #1a1a2e; padding: 24px; text-align: center;">
    <h1 style="color: #ffffff; margin: 0; font-size: 20px;">Tri-Cities Business Directory</h1>
    <p style="color: #a0a0b0; margin: 4px 0 0; font-size: 13px;">Kennewick &bull; Pasco &bull; Richland</p>
  </div>
`

const footerHtml = `
  <div style="padding: 20px 24px; text-align: center; color: #888; font-size: 12px; border-top: 1px solid #eee;">
    <p style="margin: 0;">&copy; ${new Date().getFullYear()} Tri-Cities Business Directory</p>
    <p style="margin: 4px 0 0;">Serving Kennewick, Pasco, and Richland, WA</p>
  </div>
`

function wrap(content: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f8; ${baseStyles}">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        ${headerHtml}
        <div style="padding: 24px 32px;">
          ${content}
        </div>
        ${footerHtml}
      </div>
    </body>
    </html>
  `
}

// ── Lead Notification (sent to agency) ──────────────────
export function leadNotificationEmail(data: {
  businessName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  source: string
  seoScore?: number
  message?: string
}): { subject: string; html: string } {
  const seoScoreSection = data.seoScore !== undefined
    ? `<tr><td style="padding: 8px 12px; font-weight: 600;">SEO Score</td><td style="padding: 8px 12px;"><span style="background-color: ${data.seoScore < 50 ? '#fee2e2' : data.seoScore < 75 ? '#fef3c7' : '#d1fae5'}; padding: 2px 8px; border-radius: 4px; font-weight: 600;">${data.seoScore}/100</span></td></tr>`
    : ''

  return {
    subject: `New Lead: ${data.businessName} (${data.source})`,
    html: wrap(`
      <h2 style="margin: 0 0 16px; color: #1a1a2e;">New Lead Captured</h2>
      <p style="margin: 0 0 16px;">A new lead has been submitted through the <strong>${data.source.replace(/_/g, ' ')}</strong> form.</p>

      <table style="width: 100%; border-collapse: collapse; margin: 16px 0; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <tr style="background-color: #f9fafb;"><td style="padding: 8px 12px; font-weight: 600;">Business</td><td style="padding: 8px 12px;">${data.businessName}</td></tr>
        <tr><td style="padding: 8px 12px; font-weight: 600;">Contact</td><td style="padding: 8px 12px;">${data.contactName}</td></tr>
        <tr style="background-color: #f9fafb;"><td style="padding: 8px 12px; font-weight: 600;">Email</td><td style="padding: 8px 12px;"><a href="mailto:${data.contactEmail}">${data.contactEmail}</a></td></tr>
        ${data.contactPhone ? `<tr><td style="padding: 8px 12px; font-weight: 600;">Phone</td><td style="padding: 8px 12px;"><a href="tel:${data.contactPhone}">${data.contactPhone}</a></td></tr>` : ''}
        <tr style="background-color: #f9fafb;"><td style="padding: 8px 12px; font-weight: 600;">Source</td><td style="padding: 8px 12px;">${data.source.replace(/_/g, ' ')}</td></tr>
        ${seoScoreSection}
      </table>

      ${data.message ? `<div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;"><p style="margin: 0 0 4px; font-weight: 600;">Message:</p><p style="margin: 0;">${data.message}</p></div>` : ''}

      <a href="${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/admin/collections/leads" style="display: inline-block; background-color: #1a1a2e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 16px; font-weight: 600;">View in Admin Panel</a>
    `),
  }
}

// ── Lead Confirmation (sent to the person who submitted) ──
export function leadConfirmationEmail(data: {
  contactName: string
  businessName: string
}): { subject: string; html: string } {
  return {
    subject: `We received your inquiry about ${data.businessName}`,
    html: wrap(`
      <h2 style="margin: 0 0 16px; color: #1a1a2e;">Thank You, ${data.contactName}!</h2>
      <p>We've received your inquiry about <strong>${data.businessName}</strong> and our team will be in touch soon.</p>
      <p>Here's what happens next:</p>
      <ol style="padding-left: 20px;">
        <li style="margin-bottom: 8px;">Our team reviews your inquiry within 24 hours</li>
        <li style="margin-bottom: 8px;">We'll prepare a customized proposal for your business</li>
        <li style="margin-bottom: 8px;">We'll reach out to discuss next steps</li>
      </ol>
      <p>If you have any urgent questions, feel free to reply to this email.</p>
      <p style="margin-top: 24px;">Best regards,<br><strong>Tri-Cities Business Directory Team</strong></p>
    `),
  }
}

// ── Welcome Email (new user registration) ──────────────
export function welcomeEmail(data: {
  firstName?: string
  email: string
}): { subject: string; html: string } {
  const greeting = data.firstName ? `Welcome, ${data.firstName}!` : 'Welcome!'

  return {
    subject: 'Welcome to the Tri-Cities Business Directory',
    html: wrap(`
      <h2 style="margin: 0 0 16px; color: #1a1a2e;">${greeting}</h2>
      <p>Thank you for creating an account with the Tri-Cities Business Directory.</p>
      <p>With your account you can:</p>
      <ul style="padding-left: 20px;">
        <li style="margin-bottom: 8px;">Claim and manage your business listing</li>
        <li style="margin-bottom: 8px;">Leave reviews for local businesses</li>
        <li style="margin-bottom: 8px;">Get insights on your business's online presence</li>
      </ul>
      <a href="${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/admin" style="display: inline-block; background-color: #1a1a2e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 16px; font-weight: 600;">Go to Dashboard</a>
      <p style="margin-top: 24px;">Best regards,<br><strong>Tri-Cities Business Directory Team</strong></p>
    `),
  }
}

// ── Claim Verification Email ──────────────────────────
export function claimVerificationEmail(data: {
  contactName: string
  businessName: string
  verificationUrl: string
}): { subject: string; html: string } {
  return {
    subject: `Verify your claim for ${data.businessName}`,
    html: wrap(`
      <h2 style="margin: 0 0 16px; color: #1a1a2e;">Business Claim Verification</h2>
      <p>Hi ${data.contactName},</p>
      <p>You've requested to claim <strong>${data.businessName}</strong> on the Tri-Cities Business Directory.</p>
      <p>Please click the button below to verify your ownership:</p>
      <a href="${data.verificationUrl}" style="display: inline-block; background-color: #16a34a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 16px 0; font-weight: 600;">Verify My Business</a>
      <p style="font-size: 13px; color: #666;">This link expires in 48 hours. If you didn't request this, you can safely ignore this email.</p>
      <p style="margin-top: 24px;">Best regards,<br><strong>Tri-Cities Business Directory Team</strong></p>
    `),
  }
}

// ── Weekly Lead Digest (sent to agency) ──────────────
export function weeklyLeadDigestEmail(data: {
  weekStart: string
  weekEnd: string
  totalLeads: number
  newLeads: Array<{ businessName: string; source: string; seoScore?: number }>
  topCategories: Array<{ name: string; count: number }>
}): { subject: string; html: string } {
  const leadsTableRows = data.newLeads.map((lead, i) =>
    `<tr style="${i % 2 === 0 ? 'background-color: #f9fafb;' : ''}">
      <td style="padding: 8px 12px;">${lead.businessName}</td>
      <td style="padding: 8px 12px;">${lead.source.replace(/_/g, ' ')}</td>
      <td style="padding: 8px 12px; text-align: center;">${lead.seoScore !== undefined ? `${lead.seoScore}/100` : '-'}</td>
    </tr>`
  ).join('')

  return {
    subject: `Weekly Lead Report: ${data.totalLeads} new leads (${data.weekStart} - ${data.weekEnd})`,
    html: wrap(`
      <h2 style="margin: 0 0 16px; color: #1a1a2e;">Weekly Lead Digest</h2>
      <p>${data.weekStart} &ndash; ${data.weekEnd}</p>

      <div style="background-color: #1a1a2e; color: #fff; padding: 20px; border-radius: 8px; text-align: center; margin: 16px 0;">
        <div style="font-size: 36px; font-weight: 700;">${data.totalLeads}</div>
        <div style="font-size: 14px; color: #a0a0b0;">New Leads This Week</div>
      </div>

      ${data.newLeads.length > 0 ? `
        <h3 style="margin: 24px 0 12px;">Lead Details</h3>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
          <thead>
            <tr style="background-color: #1a1a2e; color: #fff;">
              <th style="padding: 10px 12px; text-align: left;">Business</th>
              <th style="padding: 10px 12px; text-align: left;">Source</th>
              <th style="padding: 10px 12px; text-align: center;">SEO Score</th>
            </tr>
          </thead>
          <tbody>${leadsTableRows}</tbody>
        </table>
      ` : '<p style="color: #888;">No new leads this week.</p>'}

      <a href="${process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'}/admin/collections/leads" style="display: inline-block; background-color: #1a1a2e; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin-top: 16px; font-weight: 600;">View All Leads</a>
    `),
  }
}
