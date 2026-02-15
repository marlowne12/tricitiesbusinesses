"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface StarRatingInputProps {
  value: number
  onChange: (rating: number) => void
  disabled?: boolean
  className?: string
}

export function StarRatingInput({
  value,
  onChange,
  disabled = false,
  className,
}: StarRatingInputProps) {
  const [hoverRating, setHoverRating] = useState(0)

  const displayRating = hoverRating || value

  return (
    <div
      className={cn("flex items-center gap-1", className)}
      onMouseLeave={() => setHoverRating(0)}
    >
      {Array.from({ length: 5 }).map((_, i) => {
        const starValue = i + 1
        return (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={() => onChange(starValue)}
            onMouseEnter={() => !disabled && setHoverRating(starValue)}
            className={cn(
              "transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm",
              disabled && "cursor-not-allowed opacity-50"
            )}
            aria-label={`Rate ${starValue} star${starValue > 1 ? "s" : ""}`}
          >
            <Star
              className={cn(
                "size-7 transition-colors",
                starValue <= displayRating
                  ? "fill-yellow-400 text-yellow-400"
                  : "fill-muted text-muted-foreground/40"
              )}
            />
          </button>
        )
      })}
      {value > 0 && (
        <span className="ml-2 text-sm text-muted-foreground">
          {value} / 5
        </span>
      )}
    </div>
  )
}
