import { describe, expect, it } from 'vitest'
import { formatDate } from '../src/lib/time'

describe('formatDate invalid input', () => {
  it('returns an empty string instead of a placeholder label', () => {
    expect(formatDate('not-a-date')).toBe('')
  })
})
