import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin, Search, Star, Users } from 'lucide-react'

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn about the Tri-Cities Business Directory — our mission to connect local businesses with customers in Richland, Kennewick, and Pasco, Washington.',
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: 'About | Tri-Cities Business Directory',
    description:
      'Our mission is to connect Tri-Cities businesses with customers.',
  },
}

const aboutSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About Tri-Cities Business Directory',
  description:
    'Learn about the Tri-Cities Business Directory — our mission to connect local businesses with customers in Richland, Kennewick, and Pasco, Washington.',
  mainEntity: {
    '@type': 'Organization',
    name: 'Tri-Cities Business Directory',
    description:
      'A comprehensive directory of local businesses in the Tri-Cities area of Washington state.',
    areaServed: [
      { '@type': 'City', name: 'Richland', containedInPlace: { '@type': 'State', name: 'Washington' } },
      { '@type': 'City', name: 'Kennewick', containedInPlace: { '@type': 'State', name: 'Washington' } },
      { '@type': 'City', name: 'Pasco', containedInPlace: { '@type': 'State', name: 'Washington' } },
    ],
  },
}

const steps = [
  {
    icon: Search,
    title: 'Search',
    description:
      'Browse by category or search for exactly the service you need. Filter by city, rating, and more.',
  },
  {
    icon: Star,
    title: 'Compare',
    description:
      'See ratings, reviews, hours, and SEO scores side by side to find the best match for your needs.',
  },
  {
    icon: MapPin,
    title: 'Connect',
    description:
      'Contact businesses directly through their listing with phone, email, or by visiting their website.',
  },
]

export default function AboutPage() {
  return (
    <>
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
    />
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          About Tri-Cities Business Directory
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Connecting local businesses with customers across Richland, Kennewick,
          and Pasco, Washington.
        </p>
      </div>

      {/* Mission */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight">Our Mission</h2>
        <div className="mt-4 space-y-4 text-muted-foreground">
          <p>
            The Tri-Cities area is home to a vibrant community of businesses
            serving Richland, Kennewick, and Pasco. From family-owned
            restaurants to professional service firms, these businesses are the
            backbone of our local economy.
          </p>
          <p>
            Our mission is simple: make it easy for residents and visitors to
            discover, evaluate, and connect with the best local businesses in
            the Tri-Cities. We aggregate information from Google Business
            Profiles, provide SEO insights for business owners, and create a
            single, searchable directory for the entire community.
          </p>
        </div>
      </section>

      {/* How it Works */}
      <section className="mt-16">
        <h2 className="mb-8 text-center text-2xl font-bold tracking-tight">
          How It Works
        </h2>
        <div className="grid gap-8 sm:grid-cols-3">
          {steps.map((step, i) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-xl bg-primary/10">
                <step.icon className="size-7 text-primary" />
              </div>
              <p className="mt-2 text-xs font-semibold text-primary">
                Step {i + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* For Business Owners */}
      <section className="mt-16 rounded-xl border bg-muted/30 p-8">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Users className="size-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">For Business Owners</h2>
            <p className="mt-2 text-muted-foreground">
              Claim your free listing to update your business information,
              respond to reviews, and see how your online presence compares
              to competitors with our SEO scoring system. Upgrade to a
              premium listing for enhanced visibility and priority placement.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/claim"
                className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Claim Your Listing
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Coverage Area */}
      <section className="mt-16 text-center">
        <h2 className="text-2xl font-bold tracking-tight">Coverage Area</h2>
        <p className="mt-3 text-muted-foreground">
          We cover all three cities and their surrounding communities in
          southeastern Washington state.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {['Richland', 'Kennewick', 'Pasco'].map((city) => (
            <Link
              key={city}
              href={`/${city.toLowerCase()}`}
              className="rounded-xl border p-6 transition-colors hover:border-primary/30 hover:bg-muted/50"
            >
              <MapPin className="mx-auto size-8 text-primary" />
              <h3 className="mt-3 text-lg font-semibold">{city}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Washington
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
    </>
  )
}
