import { describe, expect, it } from 'vitest'
import { average, averageRatings, clampRating, formatRating, mergeComputedRatings, ratingLabel } from '../src/lib/ratings'
import type { Review } from '../src/types'

describe('rating helpers', () => {
  it('clamps and guards rating values', () => {
    expect(clampRating(0)).toBe(1)
    expect(clampRating(7)).toBe(5)
    expect(clampRating(Number.NaN)).toBe(1)
    expect(clampRating(3.4)).toBe(3.4)
  })

  it('averages finite numbers only', () => {
    expect(average([])).toBeNull()
    expect(average([2, Number.NaN, 4])).toBe(3)
  })

  it('computes averages per rating key', () => {
    const reviews = [
      { id: 'a', placeId: 'p', source: 'local', displayName: 'A', text: '', ratings: { noise: 4, overall: 5 } },
      { id: 'b', placeId: 'p', source: 'local', displayName: 'B', text: '', ratings: { noise: 2, lighting: 3 } },
    ] as Review[]
    const result = averageRatings(reviews)
    expect(result.noise).toBe(3)
    expect(result.overall).toBe(5)
    expect(result.lighting).toBe(3)
    expect(result.parking).toBeNull()
  })

  it('falls back to seeded ratings only when needed', () => {
    const merged = mergeComputedRatings({ noise: 4 } as never, { noise: 1, parking: 3 })
    expect(merged.noise).toBe(4)
    expect(merged.parking).toBe(3)
    expect(merged.lighting).toBeNull()
  })

  it('formats ratings as whole numbers', () => {
    expect(formatRating(4.6)).toBe('5')
    expect(formatRating(null)).toBe('—')
    expect(formatRating(Number.POSITIVE_INFINITY)).toBe('—')
  })

  it('labels every rating dimension', () => {
    expect(ratingLabel('noise')).toBe('Noise Level')
    expect(ratingLabel('nonElevatorAccess')).toBe('Non-Elevator Access')
  })
})
