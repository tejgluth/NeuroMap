import { describe, expect, it } from 'vitest'
import { parseLocation, stateFromSlug, stateSlugFor } from '../src/lib/locations'

describe('location parsing', () => {
  it('extracts city and state from a full address', () => {
    expect(parseLocation('1234 Main St, San Diego, CA 92130, USA')).toEqual({
      city: 'San Diego',
      state: 'California',
      stateCode: 'CA',
      stateSlug: 'california',
    })
  })

  it('handles states without a city and trailing zips', () => {
    expect(parseLocation('123 Main St, La Jolla, California 92037')).toMatchObject({ city: 'La Jolla', stateCode: 'CA' })
    expect(parseLocation('', null)).toBeNull()
  })

  it('resolves state slugs and names', () => {
    expect(stateSlugFor('New York')).toBe('new-york')
    expect(stateFromSlug('new-york')).toEqual({ code: 'NY', name: 'New York', slug: 'new-york' })
    expect(stateFromSlug('not-a-state')).toBeNull()
  })
})
