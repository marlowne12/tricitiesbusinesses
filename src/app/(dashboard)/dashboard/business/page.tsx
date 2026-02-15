import type { Metadata } from 'next'
import Link from 'next/link'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from '@/lib/payload'
import {
  Building2,
  Crown,
  Star,
  MapPin,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SEOScoreBadge } from '@/components/SEOScoreBadge'

export const metadata: Metadata = {
  title: 'My Businesses',
}

export default async function BusinessListPage() {
  const payload = await getPayload()
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  if (!user) return null

  const { docs: businesses } = await payload.find({
    collection: 'businesses',
    where: { owner: { equals: user.id } },
    depth: 1,
    limit: 100,
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Businesses</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage all your claimed business listings.
          </p>
        </div>
        <Button asChild>
          <Link href="/claim">Claim a Business</Link>
        </Button>
      </div>

      {businesses.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <Building2 className="size-16 text-muted-foreground/30" />
            <h2 className="mt-4 text-xl font-medium">No businesses claimed yet</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Search for your business in our directory and claim it to start
              managing your listing, responding to leads, and upgrading for
              better visibility.
            </p>
            <Button asChild className="mt-6">
              <Link href="/claim">
                Claim Your Business
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {businesses.map((biz) => {
            const cityName =
              typeof biz.city === 'object' && biz.city ? biz.city.name : ''
            const citySlug =
              typeof biz.city === 'object' && biz.city ? biz.city.slug : ''
            const categoryName =
              typeof biz.category === 'object' && biz.category
                ? biz.category.name
                : ''

            return (
              <Card key={biz.id}>
                <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{biz.name}</CardTitle>
                      {biz.isPremium && (
                        <Badge className="gap-1 bg-yellow-500 text-white">
                          <Crown className="size-3" />
                          {biz.premiumTier === 'spotlight'
                            ? 'Spotlight'
                            : 'Premium'}
                        </Badge>
                      )}
                      <Badge variant="secondary">{biz.status}</Badge>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      {categoryName && <span>{categoryName}</span>}
                      {cityName && (
                        <span className="flex items-center gap-1">
                          <MapPin className="size-3" />
                          {cityName}
                        </span>
                      )}
                      {biz.gbp?.googleRating != null && (
                        <span className="flex items-center gap-1">
                          <Star className="size-3 text-yellow-500" />
                          {biz.gbp.googleRating.toFixed(1)} (
                          {biz.gbp.googleReviewCount ?? 0})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {biz.seoScore != null && (
                      <SEOScoreBadge score={biz.seoScore} size="sm" />
                    )}
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/${citySlug}/${biz.slug}`}>
                        <ExternalLink className="mr-1.5 size-3.5" />
                        View
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link href={`/dashboard/business/${biz.id}`}>
                        Manage
                      </Link>
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
