import type { Metadata } from 'next'
import { Suspense } from 'react'
import { ClaimPageClient } from './ClaimPageClient'

export const metadata: Metadata = {
  title: 'Claim Your Business',
  description:
    'Own a business in the Tri-Cities? Claim your listing to update your information, respond to reviews, and access premium features.',
  alternates: {
    canonical: '/claim',
  },
  openGraph: {
    title: 'Claim Your Business | Tri-Cities Business Directory',
    description:
      'Own a business in the Tri-Cities? Claim your listing to update your information and access premium features.',
  },
}

export default function ClaimPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 rounded bg-muted" />
            <div className="h-12 w-full rounded-lg bg-muted" />
          </div>
        </div>
      }
    >
      <ClaimPageClient />
    </Suspense>
  )
}
