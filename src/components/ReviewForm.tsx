"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { StarRatingInput } from "@/components/StarRatingInput"

const reviewSchema = z.object({
  title: z.string().optional(),
  content: z
    .string()
    .min(10, "Review must be at least 10 characters")
    .max(2000, "Review must be under 2000 characters"),
  authorName: z.string().min(2, "Name must be at least 2 characters"),
  authorEmail: z.string().email("Please enter a valid email address"),
})

type ReviewFormData = z.infer<typeof reviewSchema>

interface ReviewFormProps {
  businessId: string
  businessName: string
  /** Called after successful submission */
  onSuccess?: () => void
  className?: string
}

export function ReviewForm({
  businessId,
  businessName,
  onSuccess,
  className,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [ratingError, setRatingError] = useState("")
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewSchema),
  })

  async function onSubmit(data: ReviewFormData) {
    // Validate rating separately since it's not a standard form input
    if (rating === 0) {
      setRatingError("Please select a rating")
      return
    }
    setRatingError("")
    setSubmitStatus("loading")
    setErrorMessage("")

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId,
          rating,
          title: data.title || undefined,
          content: data.content,
          authorName: data.authorName,
          authorEmail: data.authorEmail,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to submit review")
      }

      setSubmitStatus("success")
      reset()
      setRating(0)
      onSuccess?.()
    } catch (err) {
      setSubmitStatus("error")
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong."
      )
    }
  }

  if (submitStatus === "success") {
    return (
      <div className={className}>
        <div className="rounded-lg border bg-green-50 p-6 text-center dark:bg-green-950/30">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900">
            <svg
              className="size-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="font-medium">Thank you for your review!</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Your review has been submitted and will be visible after moderation.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setSubmitStatus("idle")}
          >
            Write Another Review
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      <h3 className="text-lg font-semibold">
        Write a Review for {businessName}
      </h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Share your experience to help others in the community.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
        {/* Star Rating */}
        <div className="space-y-2">
          <Label>
            Your Rating <span className="text-destructive">*</span>
          </Label>
          <StarRatingInput
            value={rating}
            onChange={(r) => {
              setRating(r)
              if (ratingError) setRatingError("")
            }}
            disabled={submitStatus === "loading"}
          />
          {ratingError && (
            <p className="text-xs text-destructive">{ratingError}</p>
          )}
        </div>

        {/* Review Title (optional) */}
        <div className="space-y-2">
          <Label htmlFor="review-title">Review Title</Label>
          <Input
            id="review-title"
            placeholder="Summarize your experience"
            {...register("title")}
          />
        </div>

        {/* Review Content */}
        <div className="space-y-2">
          <Label htmlFor="review-content">
            Your Review <span className="text-destructive">*</span>
          </Label>
          <Textarea
            id="review-content"
            placeholder="What did you like or dislike? What should other customers know?"
            rows={5}
            aria-invalid={!!errors.content}
            {...register("content")}
          />
          {errors.content && (
            <p className="text-xs text-destructive">
              {errors.content.message}
            </p>
          )}
        </div>

        {/* Author Info */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="review-author">
              Your Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="review-author"
              placeholder="John Doe"
              aria-invalid={!!errors.authorName}
              {...register("authorName")}
            />
            {errors.authorName && (
              <p className="text-xs text-destructive">
                {errors.authorName.message}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="review-email">
              Your Email <span className="text-destructive">*</span>
            </Label>
            <Input
              id="review-email"
              type="email"
              placeholder="john@example.com"
              aria-invalid={!!errors.authorEmail}
              {...register("authorEmail")}
            />
            {errors.authorEmail && (
              <p className="text-xs text-destructive">
                {errors.authorEmail.message}
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              Your email will not be displayed publicly.
            </p>
          </div>
        </div>

        {submitStatus === "error" && (
          <p className="text-sm text-destructive">{errorMessage}</p>
        )}

        <Button
          type="submit"
          disabled={submitStatus === "loading"}
        >
          {submitStatus === "loading" ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Review"
          )}
        </Button>
      </form>
    </div>
  )
}
