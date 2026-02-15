"use client"

import { useState } from "react"
import { Star, ThumbsUp, ThumbsDown, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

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

interface ReviewCardProps {
  review: Review
  className?: string
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "size-4",
            i < rating
              ? "fill-yellow-400 text-yellow-400"
              : "fill-muted text-muted"
          )}
        />
      ))}
    </div>
  )
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export function ReviewCard({ review, className }: ReviewCardProps) {
  const [helpfulCount, setHelpfulCount] = useState(review.helpfulCount ?? 0)
  const [voted, setVoted] = useState<"helpful" | "unhelpful" | null>(null)
  const [voting, setVoting] = useState(false)

  async function handleVote(vote: "helpful" | "unhelpful") {
    if (voted || voting) return
    setVoting(true)

    try {
      const res = await fetch("/api/reviews/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId: review.id, vote }),
      })

      if (res.ok) {
        const data = await res.json()
        setHelpfulCount(data.helpfulCount)
        setVoted(vote)
      }
    } catch {
      // Silently fail -- voting is non-critical
    } finally {
      setVoting(false)
    }
  }

  return (
    <Card className={cn("gap-4 py-4", className)}>
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-9">
              <AvatarFallback className="text-xs">
                {getInitials(review.authorName)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{review.authorName}</span>
                {review.isVerifiedPurchase && (
                  <Badge variant="secondary" className="gap-1 text-[10px]">
                    <CheckCircle className="size-3" />
                    Verified
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDate(review.createdAt)}
              </p>
            </div>
          </div>
          <StarDisplay rating={review.rating} />
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {review.title && (
          <h4 className="text-sm font-semibold">{review.title}</h4>
        )}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {review.content}
        </p>

        <Separator />

        {/* Helpful voting */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            Was this review helpful?
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant={voted === "helpful" ? "default" : "ghost"}
              size="icon-xs"
              onClick={() => handleVote("helpful")}
              disabled={voted !== null || voting}
              aria-label="Mark as helpful"
            >
              <ThumbsUp className="size-3" />
            </Button>
            <Button
              variant={voted === "unhelpful" ? "default" : "ghost"}
              size="icon-xs"
              onClick={() => handleVote("unhelpful")}
              disabled={voted !== null || voting}
              aria-label="Mark as unhelpful"
            >
              <ThumbsDown className="size-3" />
            </Button>
          </div>
          {helpfulCount > 0 && (
            <span className="text-xs text-muted-foreground">
              {helpfulCount} {helpfulCount === 1 ? "person" : "people"} found
              this helpful
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
