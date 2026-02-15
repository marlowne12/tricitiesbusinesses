"use client"

import { AlertTriangle, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { SEOScoreBadge } from "@/components/SEOScoreBadge"
import { LeadCaptureModal } from "@/components/LeadCaptureModal"
import { Button } from "@/components/ui/button"

interface ImproveListingCTAProps {
  businessName: string
  businessId?: string
  seoScore: number
  seoIssues?: string[]
  className?: string
}

/**
 * Displays a call-to-action banner for businesses with low SEO scores.
 * Shows the score, top issues, and a button that opens the lead capture modal.
 * Only renders when seoScore < 70.
 */
export function ImproveListingCTA({
  businessName,
  businessId,
  seoScore,
  seoIssues = [],
  className,
}: ImproveListingCTAProps) {
  if (seoScore >= 70) return null

  const topIssues = seoIssues.slice(0, 3)
  const isLow = seoScore < 40

  return (
    <div
      className={cn(
        "rounded-lg border p-4 sm:p-6",
        isLow
          ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
          : "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30",
        className,
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
        <SEOScoreBadge score={seoScore} size="lg" showLabel />

        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle
              className={cn(
                "size-5",
                isLow ? "text-red-500" : "text-yellow-500",
              )}
            />
            <h3 className="font-semibold">
              {isLow
                ? "This listing needs significant improvement"
                : "This listing could rank higher"}
            </h3>
          </div>

          <p className="text-sm text-muted-foreground">
            {businessName} has an SEO score of {seoScore}/100.{" "}
            {isLow
              ? "Important information is missing that potential customers are looking for."
              : "A few optimizations could help this business get found by more customers."}
          </p>

          {topIssues.length > 0 && (
            <ul className="space-y-1">
              {topIssues.map((issue) => (
                <li
                  key={issue}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <span
                    className={cn(
                      "inline-block size-1.5 rounded-full",
                      isLow ? "bg-red-400" : "bg-yellow-400",
                    )}
                  />
                  {issue}
                </li>
              ))}
              {seoIssues.length > 3 && (
                <li className="text-xs text-muted-foreground">
                  ...and {seoIssues.length - 3} more{" "}
                  {seoIssues.length - 3 === 1 ? "issue" : "issues"}
                </li>
              )}
            </ul>
          )}

          <LeadCaptureModal
            businessName={businessName}
            businessId={businessId}
            seoScore={seoScore}
            trigger={
              <Button
                size="sm"
                className={cn(
                  "gap-1.5",
                  isLow
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-yellow-600 hover:bg-yellow-700",
                )}
              >
                <TrendingUp className="size-4" />
                Improve Your Listing
              </Button>
            }
          />
        </div>
      </div>
    </div>
  )
}
