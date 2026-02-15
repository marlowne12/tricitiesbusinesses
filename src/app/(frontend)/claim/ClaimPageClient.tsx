'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Search,
  Building2,
  ShieldCheck,
  Send,
  CheckCircle2,
  Loader2,
  MapPin,
  Star,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import type { SuggestionResult } from '@/lib/search'

// ── Types ──────────────────────────────────────

interface BusinessSuggestion {
  id: string | number
  name: string
  slug: string
  category?: string
  city?: string
  rating?: number
}

type Step = 'find' | 'verify' | 'submit' | 'success'

const steps: Array<{ id: Step; label: string; icon: React.ElementType }> = [
  { id: 'find', label: 'Find Your Business', icon: Search },
  { id: 'verify', label: 'Verify Ownership', icon: ShieldCheck },
  { id: 'submit', label: 'Submit Claim', icon: Send },
]

// ── Component ──────────────────────────────────

export function ClaimPageClient() {
  const searchParams = useSearchParams()
  const preSelectedSlug = searchParams.get('business') ?? ''

  const [currentStep, setCurrentStep] = useState<Step>('find')
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<BusinessSuggestion[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedBusiness, setSelectedBusiness] =
    useState<BusinessSuggestion | null>(null)

  // Verification fields
  const [verificationMethod, setVerificationMethod] = useState<
    'phone' | 'email' | 'document'
  >('phone')

  // Contact form fields
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Pre-select business from URL param
  useEffect(() => {
    if (preSelectedSlug) {
      setSearchQuery(preSelectedSlug.replace(/-/g, ' '))
      // Fetch the business
      fetch(`/api/search/suggest?q=${encodeURIComponent(preSelectedSlug)}`)
        .then((res) => res.json())
        .then((data) => {
          const biz = data.suggestions?.find(
            (s: SuggestionResult) =>
              s.type === 'business' && s.slug === preSelectedSlug,
          )
          if (biz) {
            setSelectedBusiness({
              id: biz.id,
              name: biz.name,
              slug: biz.slug,
              category: biz.extra,
            })
            setCurrentStep('verify')
          }
        })
        .catch(() => {})
    }
  }, [preSelectedSlug])

  // Search businesses
  const handleSearch = useCallback(async (q: string) => {
    setSearchQuery(q)
    if (q.length < 2) {
      setSuggestions([])
      return
    }

    setIsSearching(true)
    try {
      const res = await fetch(
        `/api/search/suggest?q=${encodeURIComponent(q)}`,
      )
      if (!res.ok) throw new Error('Search failed')
      const data = await res.json()
      const businesses: BusinessSuggestion[] = (data.suggestions ?? [])
        .filter((s: SuggestionResult) => s.type === 'business')
        .map((s: SuggestionResult) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          category: s.extra,
        }))
      setSuggestions(businesses)
    } catch {
      setSuggestions([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  const selectBusiness = useCallback((biz: BusinessSuggestion) => {
    setSelectedBusiness(biz)
    setCurrentStep('verify')
    setSuggestions([])
  }, [])

  const handleVerificationNext = useCallback(() => {
    setCurrentStep('submit')
  }, [])

  const handleSubmitClaim = useCallback(async () => {
    if (!contactName || !contactEmail || !selectedBusiness) return

    setIsSubmitting(true)
    setSubmitError('')

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: selectedBusiness.name,
          businessId: selectedBusiness.id,
          contactName,
          contactEmail,
          contactPhone: contactPhone || undefined,
          message:
            message ||
            `Claim request for ${selectedBusiness.name}. Verification method: ${verificationMethod}`,
          source: 'claim',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to submit claim. Please try again.')
      }

      setCurrentStep('success')
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Something went wrong.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }, [
    selectedBusiness,
    contactName,
    contactEmail,
    contactPhone,
    message,
    verificationMethod,
  ])

  const stepIndex = steps.findIndex((s) => s.id === currentStep)

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          Claim Your Business
        </h1>
        <p className="mt-2 text-muted-foreground">
          Take control of your business listing. Update your information,
          respond to reviews, and unlock premium features.
        </p>
      </div>

      {/* Step Indicator */}
      {currentStep !== 'success' && (
        <div className="mb-10">
          <div className="flex items-center justify-between">
            {steps.map((step, i) => {
              const Icon = step.icon
              const isActive = step.id === currentStep
              const isCompleted = stepIndex > i

              return (
                <div
                  key={step.id}
                  className="flex flex-1 items-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={cn(
                        'flex size-10 items-center justify-center rounded-full border-2 transition-colors',
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : isCompleted
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-muted text-muted-foreground',
                      )}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="size-5" />
                      ) : (
                        <Icon className="size-5" />
                      )}
                    </div>
                    <span
                      className={cn(
                        'text-xs font-medium',
                        isActive
                          ? 'text-foreground'
                          : 'text-muted-foreground',
                      )}
                    >
                      {step.label}
                    </span>
                  </div>
                  {i < steps.length - 1 && (
                    <div
                      className={cn(
                        'mx-2 mb-6 h-0.5 flex-1',
                        isCompleted ? 'bg-primary' : 'bg-muted',
                      )}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Step 1: Find Your Business ──────────────── */}
      {currentStep === 'find' && (
        <Card>
          <CardHeader>
            <CardTitle>Find Your Business</CardTitle>
            <CardDescription>
              Search for your business below to get started.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Type your business name..."
                className="pl-10"
                autoFocus
              />
              {isSearching && (
                <Loader2 className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
              )}
            </div>

            {/* Search Results */}
            {suggestions.length > 0 && (
              <div className="divide-y rounded-lg border">
                {suggestions.map((biz) => (
                  <button
                    key={biz.id}
                    onClick={() => selectBusiness(biz)}
                    className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-accent"
                  >
                    <div>
                      <p className="font-medium">{biz.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {biz.category}
                      </p>
                    </div>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </button>
                ))}
              </div>
            )}

            {searchQuery.length >= 2 &&
              !isSearching &&
              suggestions.length === 0 && (
                <div className="rounded-lg border border-dashed p-6 text-center">
                  <Building2 className="mx-auto size-8 text-muted-foreground" />
                  <p className="mt-2 text-sm font-medium">
                    Business not found?
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Don&apos;t worry! You can still submit a claim request and we&apos;ll
                    add your business to our directory.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      setSelectedBusiness({
                        id: '',
                        name: searchQuery,
                        slug: '',
                      })
                      setCurrentStep('verify')
                    }}
                  >
                    Continue with &ldquo;{searchQuery}&rdquo;
                  </Button>
                </div>
              )}
          </CardContent>
        </Card>
      )}

      {/* ── Step 2: Verify Ownership ───────────────── */}
      {currentStep === 'verify' && selectedBusiness && (
        <Card>
          <CardHeader>
            <CardTitle>Verify Ownership</CardTitle>
            <CardDescription>
              How would you like to verify that you own{' '}
              <strong>{selectedBusiness.name}</strong>?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Selected Business Summary */}
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <Building2 className="size-8 text-muted-foreground" />
              <div>
                <p className="font-medium">{selectedBusiness.name}</p>
                {selectedBusiness.category && (
                  <p className="text-sm text-muted-foreground">
                    {selectedBusiness.category}
                  </p>
                )}
              </div>
            </div>

            {/* Verification Methods */}
            <div className="space-y-3">
              <Label>Select a verification method:</Label>
              {[
                {
                  id: 'phone' as const,
                  label: 'Phone Verification',
                  desc: 'We will call the phone number on file for the business.',
                },
                {
                  id: 'email' as const,
                  label: 'Email Verification',
                  desc: 'We will send a verification link to the business email.',
                },
                {
                  id: 'document' as const,
                  label: 'Document Verification',
                  desc: 'Upload a business license or utility bill for verification.',
                },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setVerificationMethod(method.id)}
                  className={cn(
                    'w-full rounded-lg border p-4 text-left transition-colors',
                    verificationMethod === method.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-accent',
                  )}
                >
                  <p className="font-medium">{method.label}</p>
                  <p className="text-sm text-muted-foreground">{method.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setCurrentStep('find')
                  setSelectedBusiness(null)
                }}
              >
                Back
              </Button>
              <Button onClick={handleVerificationNext}>Continue</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Step 3: Submit Claim ────────────────────── */}
      {currentStep === 'submit' && selectedBusiness && (
        <Card>
          <CardHeader>
            <CardTitle>Submit Your Claim</CardTitle>
            <CardDescription>
              Provide your contact information so we can verify your ownership of{' '}
              <strong>{selectedBusiness.name}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="claim-name">
                Your Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="claim-name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="claim-email">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="claim-email"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="claim-phone">Phone Number</Label>
              <Input
                id="claim-phone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="(509) 555-0123"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="claim-message">Additional Information</Label>
              <Textarea
                id="claim-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Your role at the business, years of operation, etc."
                rows={3}
              />
            </div>

            {submitError && (
              <p className="text-sm text-destructive">{submitError}</p>
            )}

            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('verify')}
              >
                Back
              </Button>
              <Button
                onClick={handleSubmitClaim}
                disabled={!contactName || !contactEmail || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="size-4" />
                    Submit Claim
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Success State ───────────────────────────── */}
      {currentStep === 'success' && (
        <Card className="text-center">
          <CardContent className="py-12">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-green-100 text-green-600">
              <CheckCircle2 className="size-8" />
            </div>
            <h2 className="text-2xl font-bold">Claim Submitted!</h2>
            <p className="mt-2 text-muted-foreground">
              Thank you for claiming{' '}
              <strong>{selectedBusiness?.name}</strong>. We will review your
              request and contact you within 24 hours.
            </p>
            <div className="mt-6 rounded-lg bg-muted p-4 text-left text-sm">
              <h3 className="mb-2 font-medium">What happens next?</h3>
              <ul className="space-y-1 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-primary" />
                  Our team will review your claim request
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-primary" />
                  We will verify your ownership using your selected method
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-primary" />
                  Once verified, you will receive login credentials to manage your listing
                </li>
              </ul>
            </div>
            <div className="mt-6 flex justify-center gap-3">
              <Button asChild variant="outline">
                <Link href="/">Return Home</Link>
              </Button>
              <Button asChild>
                <Link href="/search">Browse Businesses</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Benefits Section */}
      {currentStep === 'find' && (
        <section className="mt-12">
          <h2 className="mb-6 text-center text-xl font-bold">
            Why Claim Your Business?
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: Building2,
                title: 'Control Your Info',
                desc: 'Update hours, photos, description, and contact details anytime.',
              },
              {
                icon: Star,
                title: 'Manage Reviews',
                desc: 'Respond to customer reviews and build your reputation.',
              },
              {
                icon: MapPin,
                title: 'Boost Visibility',
                desc: 'Improve your SEO score and get found by more customers.',
              },
            ].map((benefit) => {
              const Icon = benefit.icon
              return (
                <Card key={benefit.title}>
                  <CardContent className="pt-6 text-center">
                    <Icon className="mx-auto mb-3 size-8 text-primary" />
                    <h3 className="font-semibold">{benefit.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {benefit.desc}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
