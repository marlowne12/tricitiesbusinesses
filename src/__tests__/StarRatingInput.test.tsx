import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StarRatingInput } from '@/components/StarRatingInput'

describe('StarRatingInput', () => {
  it('renders 5 star buttons', () => {
    render(<StarRatingInput value={0} onChange={() => {}} />)

    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(5)
  })

  it('has correct aria-labels on each star', () => {
    render(<StarRatingInput value={0} onChange={() => {}} />)

    expect(screen.getByRole('button', { name: 'Rate 1 star' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Rate 2 stars' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Rate 3 stars' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Rate 4 stars' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Rate 5 stars' })).toBeInTheDocument()
  })

  it('calls onChange with the correct rating when a star is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<StarRatingInput value={0} onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: 'Rate 3 stars' }))
    expect(onChange).toHaveBeenCalledWith(3)

    await user.click(screen.getByRole('button', { name: 'Rate 5 stars' }))
    expect(onChange).toHaveBeenCalledWith(5)

    await user.click(screen.getByRole('button', { name: 'Rate 1 star' }))
    expect(onChange).toHaveBeenCalledWith(1)
  })

  it('highlights stars up to the current value', () => {
    render(<StarRatingInput value={3} onChange={() => {}} />)

    const filledStars = document.querySelectorAll('[class*="fill-yellow-400"]')
    expect(filledStars.length).toBe(3)
  })

  it('shows the rating text when value > 0', () => {
    render(<StarRatingInput value={4} onChange={() => {}} />)

    expect(screen.getByText('4 / 5')).toBeInTheDocument()
  })

  it('does not show rating text when value is 0', () => {
    render(<StarRatingInput value={0} onChange={() => {}} />)

    expect(screen.queryByText(/\/ 5/)).not.toBeInTheDocument()
  })

  it('disables all buttons when disabled prop is true', () => {
    render(<StarRatingInput value={2} onChange={() => {}} disabled />)

    const buttons = screen.getAllByRole('button')
    buttons.forEach((button) => {
      expect(button).toBeDisabled()
    })
  })

  it('does not call onChange when disabled', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    render(<StarRatingInput value={2} onChange={onChange} disabled />)

    await user.click(screen.getByRole('button', { name: 'Rate 4 stars' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('highlights stars on hover', async () => {
    const user = userEvent.setup()

    render(<StarRatingInput value={0} onChange={() => {}} />)

    const star4 = screen.getByRole('button', { name: 'Rate 4 stars' })
    await user.hover(star4)

    // After hovering over star 4, stars 1-4 should be highlighted
    const filledStars = document.querySelectorAll('[class*="fill-yellow-400"]')
    expect(filledStars.length).toBe(4)
  })

  it('reverts highlight when mouse leaves', async () => {
    const user = userEvent.setup()

    const { container } = render(
      <StarRatingInput value={2} onChange={() => {}} />,
    )

    const star5 = screen.getByRole('button', { name: 'Rate 5 stars' })
    await user.hover(star5)

    // Move mouse away from the component
    await user.unhover(star5)

    // Should revert to showing only 2 filled stars (the value)
    const filledStars = document.querySelectorAll('[class*="fill-yellow-400"]')
    expect(filledStars.length).toBe(2)
  })
})
