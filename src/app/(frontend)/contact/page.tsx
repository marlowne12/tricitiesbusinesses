import type { Metadata } from 'next'
import { Mail, MapPin, Phone } from 'lucide-react'
import { ContactForm } from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with the Tri-Cities Business Directory team. Questions about listings, advertising, or partnerships — we are here to help.',
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: 'Contact Us | Tri-Cities Business Directory',
    description:
      'Get in touch with the Tri-Cities Business Directory team.',
  },
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Contact Us
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Have a question about your listing, interested in advertising, or just
          want to say hello? We would love to hear from you.
        </p>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-5">
        {/* Contact Info */}
        <div className="space-y-8 lg:col-span-2">
          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Mail className="size-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Email</h3>
              <a
                href="mailto:contact@tricitiesbusinesses.com"
                className="mt-1 text-sm text-muted-foreground hover:text-foreground"
              >
                contact@tricitiesbusinesses.com
              </a>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <MapPin className="size-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Coverage Area</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Richland, Kennewick &amp; Pasco
                <br />
                Washington State
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Phone className="size-5 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Common Questions</h3>
              <ul className="mt-1 space-y-1 text-sm text-muted-foreground">
                <li>How do I claim my business listing?</li>
                <li>What are premium listing benefits?</li>
                <li>How do I update my business info?</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-xl border bg-card p-6 shadow-sm lg:col-span-3">
          <h2 className="text-lg font-semibold">Send Us a Message</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Fill out the form below and we will get back to you as soon as possible.
          </p>
          <div className="mt-6">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  )
}
