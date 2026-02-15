import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy policy for the Tri-Cities Business Directory. Learn how we collect, use, and protect your information.',
  alternates: {
    canonical: '/privacy',
  },
}

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Last updated: February 2026
      </p>

      <div className="mt-10 space-y-8 text-muted-foreground [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground">
        <section>
          <h2>Introduction</h2>
          <p className="mt-2">
            Tri-Cities Business Directory (&quot;we,&quot; &quot;our,&quot; or
            &quot;us&quot;) is committed to protecting your privacy. This Privacy
            Policy explains how we collect, use, disclose, and safeguard your
            information when you visit our website and use our services.
          </p>
        </section>

        <section>
          <h2>Information We Collect</h2>
          <p className="mt-2">We may collect the following types of information:</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              <strong>Personal information</strong> you provide voluntarily, such
              as your name, email address, and phone number when submitting a
              contact form or claiming a business listing.
            </li>
            <li>
              <strong>Business information</strong> from publicly available
              sources, including Google Business Profile data, to populate
              directory listings.
            </li>
            <li>
              <strong>Usage data</strong> collected automatically, such as your
              IP address, browser type, pages visited, and referring URLs.
            </li>
          </ul>
        </section>

        <section>
          <h2>How We Use Your Information</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>To operate and maintain our business directory.</li>
            <li>To process your inquiries and respond to your requests.</li>
            <li>To send transactional emails related to your account or listings.</li>
            <li>To improve our website, services, and user experience.</li>
            <li>To comply with legal obligations.</li>
          </ul>
        </section>

        <section>
          <h2>Information Sharing</h2>
          <p className="mt-2">
            We do not sell your personal information. We may share information
            with third-party service providers who assist us in operating our
            website (such as email delivery and payment processing), but only as
            necessary to provide those services.
          </p>
        </section>

        <section>
          <h2>Data Retention</h2>
          <p className="mt-2">
            We retain your personal information only for as long as necessary to
            fulfill the purposes for which it was collected, or as required by
            applicable laws and regulations.
          </p>
        </section>

        <section>
          <h2>Your Rights</h2>
          <p className="mt-2">
            You may request access to, correction of, or deletion of your
            personal information at any time by contacting us at{' '}
            <a
              href="mailto:contact@tricitiesbusinesses.com"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              contact@tricitiesbusinesses.com
            </a>
            .
          </p>
        </section>

        <section>
          <h2>Cookies</h2>
          <p className="mt-2">
            Our website may use cookies and similar technologies to enhance your
            browsing experience. You can control cookie preferences through your
            browser settings.
          </p>
        </section>

        <section>
          <h2>Contact Us</h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy, please contact us
            at{' '}
            <a
              href="mailto:contact@tricitiesbusinesses.com"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              contact@tricitiesbusinesses.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
