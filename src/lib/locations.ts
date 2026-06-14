// Pulls a US city and state out of a free-form place address, for the
// state landing pages and the sitemap. Shared by the app and /functions,
// so it must stay free of browser- and Vite-only imports.

export const US_STATES: ReadonlyArray<readonly [code: string, name: string]> = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'],
  ['FL', 'Florida'], ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'],
  ['IN', 'Indiana'], ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'],
  ['ME', 'Maine'], ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'],
  ['MS', 'Mississippi'], ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'],
  ['NH', 'New Hampshire'], ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'],
  ['NC', 'North Carolina'], ['ND', 'North Dakota'], ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'], ['SC', 'South Carolina'], ['SD', 'South Dakota'],
  ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'], ['VT', 'Vermont'], ['VA', 'Virginia'],
  ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'], ['WY', 'Wyoming'],
  ['PR', 'Puerto Rico'],
]

export type PlaceLocation = {
  city: string | null
  state: string
  stateCode: string
  stateSlug: string
}

export function stateSlugFor(name: string) {
  return name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')
}

const STATE_LOOKUP = new Map<string, { code: string; name: string }>()
for (const [code, name] of US_STATES) {
  STATE_LOOKUP.set(code.toLowerCase(), { code, name })
  STATE_LOOKUP.set(name.toLowerCase(), { code, name })
}

const STATE_BY_SLUG = new Map(US_STATES.map(([code, name]) => [stateSlugFor(name), { code, name }]))

export function stateFromSlug(slug: string | undefined) {
  if (!slug) return null
  const hit = STATE_BY_SLUG.get(slug.toLowerCase())
  return hit ? { ...hit, slug: slug.toLowerCase() } : null
}

const COUNTRY = /^(united states( of america)?|usa|us)$/i
const ZIP = /\s*\b\d{5}(-\d{4})?$/

export function parseLocation(address: string | null | undefined): PlaceLocation | null {
  if (!address) return null
  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && !COUNTRY.test(part) && !/^\d{5}(-\d{4})?$/.test(part))

  for (let i = parts.length - 1; i >= 0; i--) {
    const candidate = parts[i].replace(ZIP, '').trim().toLowerCase()
    const state = STATE_LOOKUP.get(candidate)
    if (!state) continue
    const city = i > 0 ? parts[i - 1] : null
    return {
      city: city && !/^\d/.test(city) ? city : null,
      state: state.name,
      stateCode: state.code,
      stateSlug: stateSlugFor(state.name),
    }
  }
  return null
}
