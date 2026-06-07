import { describe, expect, it } from 'vitest'
import { formatRating } from '../src/lib/ratings'

describe('formatRating max argument', () => {
  it('respects a custom maximum instead of always using the default scale', () => {
    expect(formatRating(4.6, 3)).toBe('3')
  })
})
