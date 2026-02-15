import type { Metadata } from 'next'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'

export const metadata: Metadata = {
  title: {
    default: 'Tri-Cities Business Directory',
    template: '%s | Tri-Cities Business Directory',
  },
  description:
    'Find and discover local businesses in the Tri-Cities area — Richland, Kennewick, and Pasco, Washington.',
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[calc(100vh-4rem)]">{children}</main>
      <Footer />
    </>
  )
}
