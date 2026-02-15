'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Crown,
  ExternalLink,
  Loader2,
  Mail,
  Save,
  Star,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { SEOScoreBadge } from '@/components/SEOScoreBadge'

interface Business {
  id: string
  name: string
  slug: string
  status: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  city: { id: string; name: string; slug: string } | null
  category: { id: string; name: string; slug: string } | null
  gbp: {
    googleRating: number | null
    googleReviewCount: number | null
  }
  seoScore: number
  seoIssues: string[]
  isPremium: boolean
  premiumTier: string | null
  premiumExpiresAt: string | null
  stripeCustomerId: string | null
  hours: Array<{
    day: string
    open?: string | null
    close?: string | null
    closed?: boolean | null
    id?: string | null
  }>
  social: {
    facebook: string
    instagram: string
    twitter: string
    linkedin: string
    youtube: string
    yelp: string
  }
}

interface PricingTier {
  name: string
  priceMonthly: number
  features: string[]
}

interface BusinessManageClientProps {
  business: Business
  leadCount: number
  pricingTiers: {
    premium: PricingTier
    spotlight: PricingTier
  }
}

const DAYS = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const

export function BusinessManageClient({
  business,
  leadCount,
  pricingTiers,
}: BusinessManageClientProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  // Form state
  const [description, setDescription] = useState(business.description)
  const [phone, setPhone] = useState(business.phone)
  const [email, setEmail] = useState(business.email)
  const [website, setWebsite] = useState(business.website)
  const [address, setAddress] = useState(business.address)
  const [hours, setHours] = useState(() => {
    // Ensure all 7 days exist
    return DAYS.map((day) => {
      const existing = business.hours.find((h) => h.day === day)
      return {
        day,
        open: existing?.open ?? '09:00',
        close: existing?.close ?? '17:00',
        closed: existing?.closed ?? false,
      }
    })
  })
  const [social, setSocial] = useState(business.social)

  async function handleSave() {
    setSaving(true)
    setSaveMessage('')

    try {
      const res = await fetch(`/api/businesses/${business.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description,
          phone,
          email,
          website,
          address,
          hours,
          social,
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to save changes')
      }

      setSaveMessage('Changes saved successfully')
      router.refresh()
      setTimeout(() => setSaveMessage(''), 3000)
    } catch (err) {
      setSaveMessage(
        err instanceof Error ? err.message : 'Failed to save',
      )
    } finally {
      setSaving(false)
    }
  }

  async function handleStripePortal() {
    try {
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: business.id }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      // Portal redirect failed silently
    }
  }

  async function handleCheckout(tier: 'premium' | 'spotlight') {
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId: business.id, tier }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      // Checkout redirect failed silently
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon">
            <Link href="/dashboard/business">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">{business.name}</h1>
              {business.isPremium && (
                <Badge className="gap-1 bg-yellow-500 text-white">
                  <Crown className="size-3" />
                  {business.premiumTier === 'spotlight'
                    ? 'Spotlight'
                    : 'Premium'}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {business.category?.name}
              {business.city ? ` - ${business.city.name}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {business.city && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/${business.city.slug}/${business.slug}`}>
                <ExternalLink className="mr-1.5 size-3.5" />
                View Listing
              </Link>
            </Button>
          )}
          <Button onClick={handleSave} disabled={saving} size="sm">
            {saving ? (
              <>
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-1.5 size-3.5" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {saveMessage && (
        <div
          className={`rounded-md border px-4 py-2 text-sm ${
            saveMessage.includes('success')
              ? 'border-green-200 bg-green-50 text-green-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {saveMessage}
        </div>
      )}

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="hours">Hours</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
        </TabsList>

        {/* ── Details Tab ─────────────────────────────── */}
        <TabsContent value="details" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your business..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(509) 555-0123"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@yourbusiness.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://www.yourbusiness.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Social Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  Object.keys(social) as Array<keyof typeof social>
                ).map((key) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={`social-${key}`} className="capitalize">
                      {key}
                    </Label>
                    <Input
                      id={`social-${key}`}
                      value={social[key]}
                      onChange={(e) =>
                        setSocial({ ...social, [key]: e.target.value })
                      }
                      placeholder={`https://${key}.com/...`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Hours Tab ───────────────────────────────── */}
        <TabsContent value="hours" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Business Hours</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {hours.map((h, i) => (
                  <div
                    key={h.day}
                    className="flex flex-wrap items-center gap-3 rounded-md border p-3"
                  >
                    <span className="w-24 text-sm font-medium capitalize">
                      {h.day}
                    </span>
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={h.closed}
                        onChange={(e) => {
                          const updated = [...hours]
                          updated[i] = { ...updated[i], closed: e.target.checked }
                          setHours(updated)
                        }}
                        className="size-4 rounded border"
                      />
                      Closed
                    </label>
                    {!h.closed && (
                      <>
                        <Input
                          type="time"
                          value={h.open}
                          onChange={(e) => {
                            const updated = [...hours]
                            updated[i] = { ...updated[i], open: e.target.value }
                            setHours(updated)
                          }}
                          className="w-32"
                        />
                        <span className="text-sm text-muted-foreground">to</span>
                        <Input
                          type="time"
                          value={h.close}
                          onChange={(e) => {
                            const updated = [...hours]
                            updated[i] = { ...updated[i], close: e.target.value }
                            setHours(updated)
                          }}
                          className="w-32"
                        />
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Analytics Tab ───────────────────────────── */}
        <TabsContent value="analytics" className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">
                  Google Rating
                </CardTitle>
                <Star className="size-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">
                  {business.gbp.googleRating?.toFixed(1) ?? '--'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {business.gbp.googleReviewCount ?? 0} reviews
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Leads</CardTitle>
                <Mail className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{leadCount}</p>
                <p className="text-xs text-muted-foreground">Total inquiries</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">SEO Score</CardTitle>
              </CardHeader>
              <CardContent>
                <SEOScoreBadge
                  score={business.seoScore}
                  size="md"
                  showLabel
                />
              </CardContent>
            </Card>
          </div>

          {/* SEO Issues */}
          {business.seoIssues.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>SEO Improvement Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {business.seoIssues.map((issue, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-yellow-500" />
                      {issue}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ── Subscription Tab ────────────────────────── */}
        <TabsContent value="subscription" className="mt-6 space-y-6">
          {/* Current status */}
          <Card>
            <CardHeader>
              <CardTitle>Current Plan</CardTitle>
            </CardHeader>
            <CardContent>
              {business.isPremium ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Badge className="gap-1 bg-yellow-500 text-white">
                      <Crown className="size-3" />
                      {business.premiumTier === 'spotlight'
                        ? 'Spotlight'
                        : 'Premium'}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      Active
                    </span>
                  </div>
                  {business.premiumExpiresAt && (
                    <p className="text-sm text-muted-foreground">
                      Current period ends:{' '}
                      {new Date(business.premiumExpiresAt).toLocaleDateString()}
                    </p>
                  )}
                  {business.stripeCustomerId && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleStripePortal}
                    >
                      Manage Subscription
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="font-medium">Free Listing</p>
                  <p className="text-sm text-muted-foreground">
                    Upgrade to a premium plan for enhanced visibility, priority
                    placement, and more features.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Separator />

          {/* Pricing cards */}
          <div className="grid gap-6 sm:grid-cols-2">
            {(
              Object.entries(pricingTiers) as Array<
                ['premium' | 'spotlight', PricingTier]
              >
            ).map(([tier, info]) => {
              const isCurrentTier =
                business.isPremium && business.premiumTier === tier

              return (
                <Card
                  key={tier}
                  className={
                    tier === 'spotlight'
                      ? 'ring-2 ring-primary'
                      : ''
                  }
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>{info.name}</CardTitle>
                      {tier === 'spotlight' && (
                        <Badge>Most Popular</Badge>
                      )}
                    </div>
                    <p className="text-2xl font-bold">
                      ${(info.priceMonthly / 100).toFixed(0)}
                      <span className="text-sm font-normal text-muted-foreground">
                        /mo
                      </span>
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {info.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2 text-sm"
                        >
                          <Check className="mt-0.5 size-4 shrink-0 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    {isCurrentTier ? (
                      <Button disabled className="w-full" variant="secondary">
                        Current Plan
                      </Button>
                    ) : (
                      <Button
                        className="w-full"
                        variant={
                          tier === 'spotlight' ? 'default' : 'outline'
                        }
                        onClick={() => handleCheckout(tier)}
                      >
                        {business.isPremium ? 'Switch Plan' : 'Upgrade'}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
