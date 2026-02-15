"use client"

import Link from "next/link"
import { Star, MapPin, Phone, Globe, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { MapBusiness } from "./types"

interface BusinessInfoWindowProps {
  business: MapBusiness
  onClose: () => void
}

/**
 * Info card displayed when a user clicks a business pin on the map.
 * Shows name, rating, address, and a link to the detail page.
 */
export function BusinessInfoWindow({ business, onClose }: BusinessInfoWindowProps) {
  const citySlug =
    typeof business.city === "string" ? business.city : business.city.slug
  const categoryName =
    typeof business.category === "string"
      ? business.category
      : business.category.name

  const rating = business.gbp?.googleRating ?? 0
  const reviewCount = business.gbp?.googleReviewCount ?? 0

  return (
    <div className="w-72 rounded-lg bg-card p-4 shadow-lg border">
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-2 right-2 rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
        aria-label="Close"
      >
        <X className="size-3.5" />
      </button>

      {/* Business name */}
      <h3 className="pr-6 font-semibold leading-tight">{business.name}</h3>

      {/* Category */}
      <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
        {categoryName}
      </span>

      {/* Rating */}
      {rating > 0 && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "size-3",
                  i < Math.round(rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "fill-muted text-muted"
                )}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {rating.toFixed(1)} ({reviewCount})
          </span>
        </div>
      )}

      {/* Address */}
      {business.address && (
        <div className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="mt-0.5 size-3 shrink-0" />
          <span className="line-clamp-2">{business.address}</span>
        </div>
      )}

      {/* Phone */}
      {business.phone && (
        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="size-3 shrink-0" />
          <a
            href={`tel:${business.phone}`}
            className="hover:text-primary hover:underline"
          >
            {business.phone}
          </a>
        </div>
      )}

      {/* Website */}
      {business.website && (
        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Globe className="size-3 shrink-0" />
          <a
            href={business.website}
            target="_blank"
            rel="noopener noreferrer"
            className="truncate hover:text-primary hover:underline"
          >
            {business.website.replace(/^https?:\/\/(www\.)?/, "")}
          </a>
        </div>
      )}

      {/* View details link */}
      <Link
        href={`/${citySlug}/${business.slug}`}
        className="mt-3 block w-full rounded-md bg-primary px-3 py-1.5 text-center text-xs font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        View Details
      </Link>
    </div>
  )
}
