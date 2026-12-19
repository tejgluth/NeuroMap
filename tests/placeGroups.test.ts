import { describe, expect, it } from 'vitest'
import { groupByCity, groupPlacesByState } from '../src/lib/placeGroups'

const places = [
  { id: '1', name: 'Zoo Park', address: '1 Zoo Rd, San Diego, CA 92101' },
  { id: '2', name: 'Alpha Cafe', address: '2 Main St, San Diego, CA 92101' },
  { id: '3', name: 'Bay Aquarium', address: '3 Ocean Ave, Monterey, CA 93940' },
  { id: '4', name: 'No Address', address: 'unknown' },
]

describe('place grouping', () => {
  it('groups by state and sorts places by name', () => {
    const groups = groupPlacesByState(places)
    expect(groups).toHaveLength(1)
    expect(groups[0].stateCode).toBe('CA')
    expect(groups[0].places.map((entry) => entry.place.name)).toEqual(['Alpha Cafe', 'Bay Aquarium', 'Zoo Park'])
  })

  it('groups a state by city, busiest first', () => {
    const state = groupPlacesByState(places)[0]
    expect(groupByCity(state.places).map(([city, items]) => [city, items.length])).toEqual([
      ['Monterey', 1],
      ['San Diego', 2],
    ].sort((a, b) => (b[1] as number) - (a[1] as number) || String(a[0]).localeCompare(String(b[0]))))
  })
})
