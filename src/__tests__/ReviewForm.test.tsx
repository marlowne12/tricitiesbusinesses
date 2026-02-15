import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ReviewForm } from '@/components/ReviewForm'

// Mock fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('ReviewForm', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('renders the form with all required fields', () => {
    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    expect(
      screen.getByText('Write a Review for Test Business'),
    ).toBeInTheDocument()
    // StarRatingInput renders 5 star buttons (not a labeled input)
    expect(screen.getByText(/Your Rating/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Review Title/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Your Review/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Your Name/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Your Email/)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Submit Review' }),
    ).toBeInTheDocument()
  })

  it('shows validation error when submitting without a rating', async () => {
    const user = userEvent.setup()
    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    // Fill all text fields but skip rating
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')
    await user.type(
      screen.getByLabelText(/Your Review/),
      'This is a test review with enough characters.',
    )

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(screen.getByText('Please select a rating')).toBeInTheDocument()
    })

    // Should NOT have called fetch since validation failed
    expect(mockFetch).not.toHaveBeenCalled()
  })

  it('shows validation error for name shorter than 2 characters', async () => {
    const user = userEvent.setup()
    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    // Select a rating first
    await user.click(screen.getByRole('button', { name: 'Rate 5 stars' }))

    await user.type(screen.getByLabelText(/Your Name/), 'J')
    await user.type(screen.getByLabelText(/Your Email/), 'j@example.com')
    await user.type(
      screen.getByLabelText(/Your Review/),
      'This is a test review with sufficient length.',
    )

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByText('Name must be at least 2 characters'),
      ).toBeInTheDocument()
    })
  })

  it('shows validation error for empty email', async () => {
    const user = userEvent.setup()
    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    await user.click(screen.getByRole('button', { name: 'Rate 4 stars' }))
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    // Leave email empty
    await user.type(
      screen.getByLabelText(/Your Review/),
      'This review has enough characters to pass validation.',
    )

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByText('Please enter a valid email address'),
      ).toBeInTheDocument()
    })
  })

  it('shows validation error for review content shorter than 10 characters', async () => {
    const user = userEvent.setup()
    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    await user.click(screen.getByRole('button', { name: 'Rate 3 stars' }))
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')
    await user.type(screen.getByLabelText(/Your Review/), 'Short')

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByText('Review must be at least 10 characters'),
      ).toBeInTheDocument()
    })
  })

  it('submits successfully with valid data', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        reviewId: 'rev-123',
        message: 'Thank you!',
      }),
    })

    render(
      <ReviewForm
        businessId="biz-1"
        businessName="Test Business"
        onSuccess={onSuccess}
      />,
    )

    // Fill the form
    await user.click(screen.getByRole('button', { name: 'Rate 5 stars' }))
    await user.type(screen.getByLabelText(/Review Title/), 'Amazing service')
    await user.type(
      screen.getByLabelText(/Your Review/),
      'Best business in the Tri-Cities area. Highly recommended to everyone.',
    )
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByText('Thank you for your review!'),
      ).toBeInTheDocument()
    })

    // Verify API was called with correct data
    expect(mockFetch).toHaveBeenCalledWith('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        businessId: 'biz-1',
        rating: 5,
        title: 'Amazing service',
        content:
          'Best business in the Tri-Cities area. Highly recommended to everyone.',
        authorName: 'Jane Smith',
        authorEmail: 'jane@example.com',
      }),
    })

    expect(onSuccess).toHaveBeenCalled()
  })

  it('shows error message when API returns failure', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        error: 'You have already submitted a review for this business',
      }),
    })

    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    await user.click(screen.getByRole('button', { name: 'Rate 4 stars' }))
    await user.type(
      screen.getByLabelText(/Your Review/),
      'Another great review content with enough characters.',
    )
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByText(
          'You have already submitted a review for this business',
        ),
      ).toBeInTheDocument()
    })
  })

  it('shows "Write Another Review" button after successful submission', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, reviewId: 'rev-123' }),
    })

    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    await user.click(screen.getByRole('button', { name: 'Rate 5 stars' }))
    await user.type(
      screen.getByLabelText(/Your Review/),
      'This review has enough characters to submit.',
    )
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Write Another Review' }),
      ).toBeInTheDocument()
    })
  })

  it('resets the form when "Write Another Review" is clicked', async () => {
    const user = userEvent.setup()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, reviewId: 'rev-123' }),
    })

    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    await user.click(screen.getByRole('button', { name: 'Rate 5 stars' }))
    await user.type(
      screen.getByLabelText(/Your Review/),
      'This review has enough characters to submit.',
    )
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    await waitFor(() => {
      expect(
        screen.getByRole('button', { name: 'Write Another Review' }),
      ).toBeInTheDocument()
    })

    await user.click(
      screen.getByRole('button', { name: 'Write Another Review' }),
    )

    // Should show the form again
    expect(
      screen.getByRole('button', { name: 'Submit Review' }),
    ).toBeInTheDocument()
  })

  it('shows loading state during submission', async () => {
    const user = userEvent.setup()
    // Use a promise that doesn't resolve immediately to see loading state
    let resolvePromise: (value: unknown) => void
    const pendingPromise = new Promise((resolve) => {
      resolvePromise = resolve
    })
    mockFetch.mockReturnValueOnce(pendingPromise)

    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    await user.click(screen.getByRole('button', { name: 'Rate 5 stars' }))
    await user.type(
      screen.getByLabelText(/Your Review/),
      'This review has enough characters to submit.',
    )
    await user.type(screen.getByLabelText(/Your Name/), 'Jane Smith')
    await user.type(screen.getByLabelText(/Your Email/), 'jane@example.com')

    await user.click(screen.getByRole('button', { name: 'Submit Review' }))

    // Should show loading state
    expect(screen.getByText('Submitting...')).toBeInTheDocument()

    // Resolve the promise to clean up
    resolvePromise!({
      ok: true,
      json: async () => ({ success: true }),
    })
  })

  it('includes email privacy notice', () => {
    render(<ReviewForm businessId="biz-1" businessName="Test Business" />)

    expect(
      screen.getByText('Your email will not be displayed publicly.'),
    ).toBeInTheDocument()
  })
})
