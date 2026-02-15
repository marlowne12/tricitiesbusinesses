"use client"

import { useCallback, useEffect, useState } from "react"
import { Star, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ReviewCard } from "@/components/ReviewCard"

interface Review {
  id: string
  title?: string | null
  rating: number
  content: string
  authorName: string
  helpfulCount?: number | null
  isVerifiedPurchase?: boolean | null
  createdAt: string
}

interface ReviewStats {
  totalReviews: number
  averageRating: number
  distribution: Record<number, number>
}

interface ReviewListProps {
  businessId: string
  /** Pre-loaded reviews for SSR (optional) */
  initialReviews?: Review[]
  initialStats?: ReviewStats
  className?: string
}

function RatingBar({ stars, count, total }: { stars: number; count: number; total: number }) {
  const pct = total > 0 ? (count / total) * 100 : 0

  return (
    <div className="flex items-center gap-2">
      <span className="w-6 text-right text-xs text-muted-foreground">
        {stars}
      </span>
      <Star className="size-3 fill-yellow-400 text-yellow-400" />
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-yellow-400 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-6 text-right text-xs text-muted-foreground">
        {count}
      </span>
    </div>
  )
}

export function ReviewList({
  businessId,
  initialReviews,
  initialStats,
  className,
}: ReviewListProps) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews ?? [])
  const [stats, setStats] = useState<ReviewStats | null>(initialStats ?? null)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(!initialReviews)
  const [loadingMore, setLoadingMore] = useState(false)

  const fetchReviews = useCallback(
    async (pageNum: number, append: boolean) => {
      try {
        const res = await fetch(
          `/api/reviews?businessId=${businessId}&page=${pageNum}&limit=10`
        )
        if (!res.ok) return

        const data = await res.json()

        if (append) {
          setReviews((prev) => [...prev, ...data.reviews])
        } else {
          setReviews(data.reviews)
        }

        setStats(data.stats)
        setHasMore(data.pagination.hasNextPage)
      } catch {
        // Non-critical -- fail silently
      }
    },
    [businessId]
  )

  // Initial load if no SSR data provided
  useEffect(() => {
    if (!initialReviews) {
      fetchReviews(1, false).finally(() => setLoading(false))
    }
  }, [fetchReviews, initialReviews])

  async function loadMore() {
    const nextPage = page + 1
    setLoadingMore(true)
    await fetchReviews(nextPage, true)
    setPage(nextPage)
    setLoadingMore(false)
  }

  if (loading) {
    return (
      <div className={cn("flex items-center justify-center py-12", className)}>
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className={className}>
      {/* Rating Summary */}
      {stats && stats.totalReviews > 0 && (
        <div className="mb-6 flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* Average score */}
          <div className="flex flex-col items-center gap-1 sm:min-w-[120px]">
            <span className="text-4xl font-bold">{stats.averageRating}</span>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "size-4",
                    i < Math.round(stats.averageRating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "fill-muted text-muted"
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              {stats.totalReviews} {stats.totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>

          {/* Rating distribution bars */}
          <div className="flex-1 space-y-1.5">
            {[5, 4, 3, 2, 1].map((stars) => (
              <RatingBar
                key={stars}
                stars={stars}
                count={stats.distribution[stars] || 0}
                total={stats.totalReviews}
              />
            ))}
          </div>
        </div>
      )}

      <Separator className="mb-6" />

      {/* Reviews list */}
      {reviews.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm text-muted-foreground">
            No reviews yet. Be the first to share your experience!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}

      {/* Load More */}
      {hasMore && reviews.length > 0 && (
        <div className="mt-6 flex justify-center">
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load More Reviews"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
