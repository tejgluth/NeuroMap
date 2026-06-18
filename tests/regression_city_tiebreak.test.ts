import { describe, expect, it } from 'vitest'
import { groupByCity } from '../src/lib/placeGroups'

describe('groupByCity tie-breaking', () => {
  it('sorts equal-sized cities alphabetically', () => {
    const groups = groupByCity([
      { city: 'Zeta', place: { name: 'One' } },
      { city: 'Alpha', place: { name: 'Two' } },
    ])
    expect(groups.map(([city]) => city)).toEqual(['Alpha', 'Zeta'])
  })
})
