import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReviewCard } from '@/components/ReviewCard'

// Mock fetch for voting
const mockFetch = vi.fn()
global.fetch = mockFetch

const baseReview = {
  id: 'review-1',
  title: 'Great service!',
  rating: 4,
  content: 'Had a wonderful experience with this business. Highly recommend.',
  authorName: 'John Doe',
  helpfulCount: 3,
  isVerifiedPurchase: true,
  createdAt: '2025-12-15T10:30:00Z',
}

describe('ReviewCard', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('renders review content correctly', () => {
    render(<ReviewCard review={baseReview} />)

    expect(screen.getByText('Great service!')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Had a wonderful experience with this business. Highly recommend.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('displays the correct number of filled stars based on rating', () => {
    render(<ReviewCard review={{ ...baseReview, rating: 3 }} />)

    // Lucide Star SVGs in the ReviewCard's StarDisplay component (5 stars total)
    // The first 3 should have fill-yellow-400 (rating = 3)
    const filledStars = document.querySelectorAll(
      '[data-slot="review-card"] [class*="fill-yellow-400"], [class*="fill-yellow-400"]',
    )
    // ReviewCard renders 5 stars in StarDisplay; 3 should be filled
    // Use a more specific selector: stars inside CardHeader
    const cardStars = document.querySelectorAll('.lucide-star.fill-yellow-400')
    // Fall back to checking all yellow-filled stars
    const allFilled = document.querySelectorAll('[class*="fill-yellow-400"]')
    expect(allFilled.length).toBe(3)
  })

  it('shows verified badge when isVerifiedPurchase is true', () => {
    render(<ReviewCard review={baseReview} />)

    expect(screen.getByText('Verified')).toBeInTheDocument()
  })

  it('does not show verified badge when isVerifiedPurchase is false', () => {
    render(
      <ReviewCard review={{ ...baseReview, isVerifiedPurchase: false }} />,
    )

    expect(screen.queryByText('Verified')).not.toBeInTheDocument()
  })

  it('renders without a title when title is null', () => {
    render(<ReviewCard review={{ ...baseReview, title: null }} />)

    expect(screen.queryByText('Great service!')).not.toBeInTheDocument()
    expect(
      screen.getByText(
        'Had a wonderful experience with this business. Highly recommend.',
      ),
    ).toBeInTheDocument()
  })

  it('displays formatted date', () => {
    render(<ReviewCard review={baseReview} />)

    expect(screen.getByText('December 15, 2025')).toBeInTheDocument()
  })

  it('shows helpful count when greater than 0', () => {
    render(<ReviewCard review={baseReview} />)

    expect(
      screen.getByText('3 people found this helpful'),
    ).toBeInTheDocument()
  })

  it('shows singular "person" when helpfulCount is 1', () => {
    render(<ReviewCard review={{ ...baseReview, helpfulCount: 1 }} />)

    expect(
      screen.getByText('1 person found this helpful'),
    ).toBeInTheDocument()
  })

  it('does not show helpful count when it is 0', () => {
    render(<ReviewCard review={{ ...baseReview, helpfulCount: 0 }} />)

    expect(
      screen.queryByText(/found this helpful/),
    ).not.toBeInTheDocument()
  })

  it('renders author initials in avatar', () => {
    render(<ReviewCard review={baseReview} />)

    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('has accessible helpful/unhelpful buttons', () => {
    render(<ReviewCard review={baseReview} />)

    expect(
      screen.getByRole('button', { name: 'Mark as helpful' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Mark as unhelpful' }),
    ).toBeInTheDocument()
  })

  it('disables voting buttons after a successful vote', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ helpfulCount: 4 }),
    })

    render(<ReviewCard review={baseReview} />)

    const helpfulBtn = screen.getByRole('button', { name: 'Mark as helpful' })
    await user.click(helpfulBtn)

    // After voting, both buttons should be disabled
    expect(
      screen.getByRole('button', { name: 'Mark as helpful' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Mark as unhelpful' }),
    ).toBeDisabled()
  })

  it('calls the vote API with correct payload', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ helpfulCount: 4 }),
    })

    render(<ReviewCard review={baseReview} />)

    await user.click(screen.getByRole('button', { name: 'Mark as helpful' }))

    expect(mockFetch).toHaveBeenCalledWith('/api/reviews/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reviewId: 'review-1', vote: 'helpful' }),
    })
  })

  it('updates helpful count after successful vote', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ helpfulCount: 4 }),
    })

    render(<ReviewCard review={baseReview} />)

    await user.click(screen.getByRole('button', { name: 'Mark as helpful' }))

    expect(
      screen.getByText('4 people found this helpful'),
    ).toBeInTheDocument()
  })
})
