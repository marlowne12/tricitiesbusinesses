import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'Terms of service for the Tri-Cities Business Directory. Review the terms governing your use of our directory and services.',
  alternates: {
    canonical: '/terms',
  },
}

export default function TermsOfServicePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        Terms of Service
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Last updated: February 2026
      </p>

      <div className="mt-10 space-y-8 text-muted-foreground [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground">
        <section>
          <h2>Acceptance of Terms</h2>
          <p className="mt-2">
            By accessing or using the Tri-Cities Business Directory website
            (&quot;Service&quot;), you agree to be bound by these Terms of
            Service. If you do not agree to these terms, please do not use the
            Service.
          </p>
        </section>

        <section>
          <h2>Description of Service</h2>
          <p className="mt-2">
            Tri-Cities Business Directory provides an online directory of
            businesses in the Richland, Kennewick, and Pasco, Washington area.
            We aggregate publicly available information, including data from
            Google Business Profiles, to help users find local businesses.
          </p>
        </section>

        <section>
          <h2>User Accounts</h2>
          <p className="mt-2">
            Business owners may create accounts to claim and manage their
            listings. You are responsible for maintaining the confidentiality of
            your account credentials and for all activity that occurs under your
            account.
          </p>
        </section>

        <section>
          <h2>Business Listings</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>
              Business information is sourced from publicly available data and
              may be updated by verified business owners.
            </li>
            <li>
              We strive for accuracy but do not guarantee that all listing
              information is complete, current, or error-free.
            </li>
            <li>
              Business owners who claim their listing agree to provide truthful
              and accurate information.
            </li>
          </ul>
        </section>

        <section>
          <h2>Premium Listings</h2>
          <p className="mt-2">
            Premium listing subscriptions are billed on a recurring monthly
            basis. You may cancel at any time through your account dashboard.
            Cancellation takes effect at the end of the current billing period.
            Refunds are not provided for partial billing periods.
          </p>
        </section>

        <section>
          <h2>Prohibited Conduct</h2>
          <p className="mt-2">You agree not to:</p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Submit false or misleading business information.</li>
            <li>
              Use the Service to send unsolicited commercial communications.
            </li>
            <li>
              Attempt to scrape, crawl, or extract data from the Service in
              bulk without prior written permission.
            </li>
            <li>
              Interfere with or disrupt the operation of the Service.
            </li>
          </ul>
        </section>

        <section>
          <h2>Disclaimer of Warranties</h2>
          <p className="mt-2">
            The Service is provided &quot;as is&quot; and &quot;as
            available&quot; without warranties of any kind, either express or
            implied. We do not warrant that the Service will be uninterrupted,
            secure, or error-free.
          </p>
        </section>

        <section>
          <h2>Limitation of Liability</h2>
          <p className="mt-2">
            To the fullest extent permitted by law, Tri-Cities Business
            Directory shall not be liable for any indirect, incidental, special,
            or consequential damages arising from your use of the Service.
          </p>
        </section>

        <section>
          <h2>Changes to Terms</h2>
          <p className="mt-2">
            We reserve the right to update these Terms of Service at any time.
            Continued use of the Service after changes constitutes acceptance of
            the revised terms.
          </p>
        </section>

        <section>
          <h2>Contact</h2>
          <p className="mt-2">
            For questions about these Terms, please contact us at{' '}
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
