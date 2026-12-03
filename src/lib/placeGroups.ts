import { parseLocation } from './locations'

export type StateGroup<T> = {
  state: string
  stateCode: string
  stateSlug: string
  places: Array<{ place: T; city: string | null }>
}

/** Groups places by the US state in their address, states A–Z and places A–Z within each. */
export function groupPlacesByState<T extends { address: string; name: string }>(places: T[]): StateGroup<T>[] {
  const groups = new Map<string, StateGroup<T>>()
  for (const place of places) {
    const location = parseLocation(place.address)
    if (!location) continue
    let group = groups.get(location.stateSlug)
    if (!group) {
      group = { state: location.state, stateCode: location.stateCode, stateSlug: location.stateSlug, places: [] }
      groups.set(location.stateSlug, group)
    }
    group.places.push({ place, city: location.city })
  }
  const sorted = [...groups.values()].sort((a, b) => a.state.localeCompare(b.state))
  for (const group of sorted) group.places.sort((a, b) => a.place.name.localeCompare(b.place.name))
  return sorted
}

/** Groups one state's places by city, busiest cities first. */
export function groupByCity<T>(entries: Array<{ place: T; city: string | null }>) {
  const cities = new Map<string, T[]>()
  for (const { place, city } of entries) {
    const key = city ?? 'Other places'
    cities.set(key, [...(cities.get(key) ?? []), place])
  }
  return [...cities.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
}
