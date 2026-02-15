import type { Metadata } from 'next'
import Link from 'next/link'
import { headers as getHeaders } from 'next/headers'
import { getPayload } from '@/lib/payload'
import {
  Building2,
  Crown,
  Mail,
  Star,
  ArrowRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { SEOScoreBadge } from '@/components/SEOScoreBadge'

export const metadata: Metadata = {
  title: 'Dashboard Overview',
}

export default async function DashboardPage() {
  const payload = await getPayload()
  const headers = await getHeaders()

  const { user } = await payload.auth({ headers })
  if (!user) return null

  // Fetch businesses owned by this user
  const { docs: businesses } = await payload.find({
    collection: 'businesses',
    where: {
      owner: { equals: user.id },
    },
    depth: 1,
    limit: 50,
  })

  // Fetch leads for user's businesses
  const businessIds = businesses.map((b) => b.id)
  let totalLeads = 0
  if (businessIds.length > 0) {
    const { totalDocs } = await payload.find({
      collection: 'leads',
      where: {
        business: { in: businessIds.map(String) },
      },
      limit: 0,
      overrideAccess: true,
    })
    totalLeads = totalDocs
  }

  const premiumCount = businesses.filter((b) => b.isPremium).length
  const avgSeoScore =
    businesses.length > 0
      ? Math.round(
          businesses.reduce((sum, b) => sum + (b.seoScore ?? 0), 0) /
            businesses.length,
        )
      : 0

  const firstName = (user as Record<string, unknown>).firstName as string | undefined

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Welcome back{firstName ? `, ${firstName}` : ''}
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your business listings, track leads, and grow your online
          presence.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Businesses</CardTitle>
            <Building2 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{businesses.length}</p>
            <p className="text-xs text-muted-foreground">
              {premiumCount > 0
                ? `${premiumCount} premium`
                : 'No premium listings'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Mail className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalLeads}</p>
            <p className="text-xs text-muted-foreground">
              Across all listings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Avg SEO Score</CardTitle>
            <Star className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              {avgSeoScore > 0 ? (
                <SEOScoreBadge score={avgSeoScore} size="sm" />
              ) : (
                <p className="text-2xl font-bold">--</p>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {avgSeoScore < 70 && avgSeoScore > 0
                ? 'Room for improvement'
                : avgSeoScore >= 70
                  ? 'Looking good'
                  : 'No data yet'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Premium</CardTitle>
            <Crown className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {premiumCount}/{businesses.length}
            </p>
            <p className="text-xs text-muted-foreground">
              Listings upgraded
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Business listings */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your Businesses</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/claim">Claim a Business</Link>
          </Button>
        </div>

        {businesses.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center py-12 text-center">
              <Building2 className="size-12 text-muted-foreground/40" />
              <h3 className="mt-4 text-lg font-medium">No businesses yet</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Claim your business listing to manage your information, track
                leads, and upgrade to premium placement.
              </p>
              <Button asChild className="mt-4">
                <Link href="/claim">
                  Claim Your Business
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {businesses.map((biz) => {
              const cityName =
                typeof biz.city === 'object' && biz.city
                  ? biz.city.name
                  : ''
              const categoryName =
                typeof biz.category === 'object' && biz.category
                  ? biz.category.name
                  : ''

              return (
                <Card key={biz.id} className="relative">
                  {biz.isPremium && (
                    <Badge className="absolute top-3 right-3 gap-1 bg-yellow-500 text-white">
                      <Crown className="size-3" />
                      {biz.premiumTier === 'spotlight' ? 'Spotlight' : 'Premium'}
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="line-clamp-1 text-base">
                      {biz.name}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {categoryName}
                      {cityName ? ` - ${cityName}` : ''}
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="size-3.5 text-yellow-500" />
                        <span>
                          {biz.gbp?.googleRating?.toFixed(1) ?? '--'}
                        </span>
                        <span className="text-muted-foreground">
                          ({biz.gbp?.googleReviewCount ?? 0} reviews)
                        </span>
                      </div>
                      {biz.seoScore != null && (
                        <SEOScoreBadge score={biz.seoScore} size="sm" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="secondary" className="text-xs">
                        {biz.status}
                      </Badge>
                    </div>
                    <Button asChild size="sm" className="w-full">
                      <Link href={`/dashboard/business/${biz.id}`}>
                        Manage
                        <ArrowRight className="ml-2 size-3.5" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
