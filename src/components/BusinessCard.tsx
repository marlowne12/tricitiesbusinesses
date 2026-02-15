import Link from "next/link"
import Image from "next/image"
import { Star, MapPin, Crown } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SEOScoreBadge } from "@/components/SEOScoreBadge"

interface BusinessCardProps {
  business: {
    id: string
    name: string
    slug: string
    category: { name: string; slug: string } | string
    city: { name: string; slug: string } | string
    gbp?: {
      googleRating?: number | null
      googleReviewCount?: number | null
      googlePhotos?: Array<{ url: string; attribution?: string | null }> | null
    } | null
    featuredImage?: { url: string; alt?: string } | null
    seoScore?: number | null
    isPremium?: boolean | null
    description?: string | null
  }
  className?: string
}

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={cn(
              "size-3.5",
              i < Math.round(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "fill-muted text-muted"
            )}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        {rating.toFixed(1)} ({count})
      </span>
    </div>
  )
}

export function BusinessCard({ business, className }: BusinessCardProps) {
  const categoryName =
    typeof business.category === "string"
      ? business.category
      : business.category.name
  const cityName =
    typeof business.city === "string" ? business.city : business.city.name
  const citySlug =
    typeof business.city === "string" ? business.city : business.city.slug

  const imageUrl =
    business.featuredImage?.url ??
    business.gbp?.googlePhotos?.[0]?.url ??
    null

  const rating = business.gbp?.googleRating ?? 0
  const reviewCount = business.gbp?.googleReviewCount ?? 0

  return (
    <Card
      className={cn(
        "group relative overflow-hidden transition-shadow hover:shadow-md",
        business.isPremium && "ring-2 ring-yellow-400/50",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={business.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <MapPin className="size-8" />
          </div>
        )}
        {/* Premium badge */}
        {business.isPremium && (
          <Badge className="absolute top-2 left-2 gap-1 bg-yellow-500 text-white hover:bg-yellow-600">
            <Crown className="size-3" />
            Premium
          </Badge>
        )}
        {/* Category badge */}
        <Badge variant="secondary" className="absolute top-2 right-2">
          {categoryName}
        </Badge>
      </div>

      <CardHeader className="pb-0">
        <CardTitle className="line-clamp-1 text-base">{business.name}</CardTitle>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="size-3" />
          {cityName}
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        {rating > 0 && <StarRating rating={rating} count={reviewCount} />}
        {business.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {business.description}
          </p>
        )}
      </CardContent>

      <CardFooter className="flex items-center justify-between">
        {business.seoScore != null && business.seoScore < 70 && (
          <SEOScoreBadge score={business.seoScore} size="sm" />
        )}
        <Button asChild size="sm" className="ml-auto">
          <Link href={`/business/${business.slug}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
