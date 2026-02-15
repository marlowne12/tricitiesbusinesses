"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CreditCard, ExternalLink, Loader2, Check } from "lucide-react"

const PLANS = [
  {
    tier: "premium" as const,
    name: "Premium",
    price: "$29",
    period: "/month",
    description: "Stand out in search results",
    features: [
      "Priority placement in search results",
      "Highlighted listing badge",
      "Business hours display",
      "Photo gallery (up to 10)",
      "Direct website link",
      "Monthly analytics report",
    ],
  },
  {
    tier: "spotlight" as const,
    name: "Spotlight",
    price: "$79",
    period: "/month",
    description: "Maximum visibility and leads",
    features: [
      "Everything in Premium",
      "Featured on homepage carousel",
      "Top placement in category pages",
      "Unlimited photo gallery",
      "Video embed support",
      "Lead capture form on listing",
      "Weekly analytics report",
      "Social media links",
    ],
    popular: true,
  },
]

export default function BillingPage() {
  const [loading, setLoading] = useState<string | null>(null)

  async function handleUpgrade(tier: string) {
    setLoading(tier)
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      // Error handling is simple for now
    } finally {
      setLoading(null)
    }
  }

  async function handleManageBilling() {
    setLoading("portal")
    try {
      const res = await fetch("/api/stripe/portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      }
    } catch {
      // Error handling
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Billing & Plans</h2>
        <p className="text-sm text-muted-foreground">
          Upgrade your listing to reach more customers in the Tri-Cities area.
        </p>
      </div>

      {/* Manage existing subscription */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CreditCard className="size-4" />
            Manage Subscription
          </CardTitle>
          <CardDescription>
            View invoices, update payment methods, or cancel your subscription.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={handleManageBilling}
            disabled={loading === "portal"}
          >
            {loading === "portal" ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <ExternalLink className="mr-1 size-4" />
                Open Billing Portal
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Pricing plans */}
      <div className="grid gap-6 md:grid-cols-2">
        {PLANS.map((plan) => (
          <Card
            key={plan.tier}
            className={plan.popular ? "border-primary ring-1 ring-primary" : ""}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                {plan.popular && <Badge>Most Popular</Badge>}
              </div>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-2">
                <span className="text-3xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-green-500" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full"
                variant={plan.popular ? "default" : "outline"}
                onClick={() => handleUpgrade(plan.tier)}
                disabled={loading === plan.tier}
              >
                {loading === plan.tier ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Upgrade to ${plan.name}`
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
