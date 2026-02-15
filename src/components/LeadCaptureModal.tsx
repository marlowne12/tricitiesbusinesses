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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const leadSchema = z.object({
  contactName: z.string().min(2, "Name must be at least 2 characters"),
  contactEmail: z.string().email("Please enter a valid email address"),
  contactPhone: z.string().optional(),
  message: z.string().optional(),
})

type LeadFormData = z.infer<typeof leadSchema>

interface LeadCaptureModalProps {
  /** The business this lead is for */
  businessName: string
  businessId?: string
  seoScore?: number
  /** Custom trigger element; if not provided, a default button is rendered */
  trigger?: React.ReactNode
  /** Called on successful submission */
  onSuccess?: () => void
  className?: string
}

export function LeadCaptureModal({
  businessName,
  businessId,
  seoScore,
  trigger,
  onSuccess,
  className,
}: LeadCaptureModalProps) {
  const [open, setOpen] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle")
  const [errorMessage, setErrorMessage] = useState("")

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
  })

  async function onSubmit(data: LeadFormData) {
    setSubmitStatus("loading")
    setErrorMessage("")

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName,
          business: businessId,
          contactName: data.contactName,
          contactEmail: data.contactEmail,
          contactPhone: data.contactPhone || undefined,
          message: data.message || undefined,
          seoScore,
          source: "contact",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to submit. Please try again.")
      }

      setSubmitStatus("success")
      reset()
      onSuccess?.()

      // Auto-close after success
      setTimeout(() => {
        setOpen(false)
        setSubmitStatus("idle")
      }, 2000)
    } catch (err) {
      setSubmitStatus("error")
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong."
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className={className}>Get a Free SEO Report</Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contact About {businessName}</DialogTitle>
          <DialogDescription>
            Fill out the form below and we will get back to you shortly.
          </DialogDescription>
        </DialogHeader>

        {submitStatus === "success" ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-green-100 text-green-600">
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
            <p className="font-medium">Thank you!</p>
            <p className="mt-1 text-sm text-muted-foreground">
              We will be in touch soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contactName">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="contactName"
                placeholder="Your name"
                aria-invalid={!!errors.contactName}
                {...register("contactName")}
              />
              {errors.contactName && (
                <p className="text-xs text-destructive">
                  {errors.contactName.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactEmail">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="you@example.com"
                aria-invalid={!!errors.contactEmail}
                {...register("contactEmail")}
              />
              {errors.contactEmail && (
                <p className="text-xs text-destructive">
                  {errors.contactEmail.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactPhone">Phone</Label>
              <Input
                id="contactPhone"
                type="tel"
                placeholder="(509) 555-0123"
                {...register("contactPhone")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Tell us how we can help..."
                rows={3}
                {...register("message")}
              />
            </div>

            {submitStatus === "error" && (
              <p className="text-sm text-destructive">{errorMessage}</p>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={submitStatus === "loading"}
            >
              {submitStatus === "loading" ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Message"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
