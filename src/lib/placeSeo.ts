// Titles, descriptions and structured data for place and state pages.
// Shared by the React pages and the Pages Functions so that what Google
// reads in the server HTML matches what the app shows after it loads.

import { parseLocation, type PlaceLocation } from './locations'
import { SITE_NAME, SITE_ORIGIN, absoluteUrl, clipDescription } from './site'

export type PlaceSeoInput = {
  slug: string
  name: string
  categoryId: string
  address: string
  lat: number
  lng: number
  shortDescription: string
  sensoryOverview?: string | null
}

const SCHEMA_TYPE: Record<string, string> = {
  restaurant: 'Restaurant',
  park: 'Park',
  beach: 'Beach',
  entertainment: 'TouristAttraction',
  retail: 'Store',
  grocery: 'GroceryStore',
  salon: 'BeautySalon',
  doctor: 'MedicalClinic',
  dentist: 'Dentist',
}

export function placeLocationLabel(location: PlaceLocation | null) {
  if (!location) return null
  return location.city ? `${location.city}, ${location.stateCode}` : location.state
}

export function placeSeoTitle(place: PlaceSeoInput) {
  const where = placeLocationLabel(parseLocation(place.address))
  return `Is ${place.name} Autism-Friendly? Sensory Guide${where ? ` (${where})` : ''}`
}

export function placeSeoDescription(place: PlaceSeoInput) {
  const where = placeLocationLabel(parseLocation(place.address))
  const lead = `Sensory guide to ${place.name}${where ? ` in ${where}` : ''}, written by parents of autistic kids.`
  const detail = (place.sensoryOverview || place.shortDescription || '').trim()
  return clipDescription(`${lead} ${detail || 'Noise, crowds, lighting, staff and parking, rated 1 to 5.'}`)
}

export function placeJsonLd(place: PlaceSeoInput) {
  const location = parseLocation(place.address)
  const url = absoluteUrl(`/places/${place.slug}`)

  const placeNode: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[place.categoryId] ?? 'Place',
    name: place.name,
    url,
    description: place.shortDescription,
    address: {
      '@type': 'PostalAddress',
      streetAddress: place.address,
      ...(location?.city ? { addressLocality: location.city } : {}),
      ...(location ? { addressRegion: location.stateCode } : {}),
      addressCountry: 'US',
    },
    geo: { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lng },
  }

  const crumbs = [
    { name: SITE_NAME, item: `${SITE_ORIGIN}/` },
    { name: 'Places', item: absoluteUrl('/places') },
    ...(location ? [{ name: location.state, item: absoluteUrl(`/states/${location.stateSlug}`) }] : []),
    { name: place.name, item: url },
  ]

  return [placeNode, breadcrumbJsonLd(crumbs)]
}

export function breadcrumbJsonLd(crumbs: Array<{ name: string; item: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  }
}

export function stateSeoTitle(stateName: string) {
  return `Autism-Friendly Places in ${stateName}: Sensory Reviews by Parents`
}

export function stateSeoDescription(stateName: string, placeNames: string[]) {
  const count = placeNames.length
  const examples = placeNames.slice(0, 3).join(', ')
  return clipDescription(
    `${count} ${count === 1 ? 'place' : 'places'} in ${stateName} rated by parents of autistic kids for noise, crowds, lighting and staff${examples ? `, including ${examples}` : ''}.`,
  )
}

export const DIRECTORY_TITLE = 'Autism-Friendly Places Across the US, by State'
export function directoryDescription(placeCount: number, stateCount: number) {
  return clipDescription(
    `Browse ${placeCount} zoos, museums, parks, beaches and restaurants in ${stateCount} states, each rated by parents of autistic kids for noise, crowds, lighting and staff.`,
  )
}
