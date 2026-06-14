import { describe, expect, it } from 'vitest'
import { parseLocation } from '../src/lib/locations'

describe('parseLocation city guard', () => {
  it('does not treat a street address as the city', () => {
    const location = parseLocation('123 Main St, CA')
    expect(location).toMatchObject({ stateCode: 'CA', city: null })
  })
})
