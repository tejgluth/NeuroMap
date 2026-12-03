// Single source of truth for the public site address and default SEO copy.
// Imported by the React app and by the Cloudflare Pages Functions in /functions.
// If the domain ever changes, change SITE_ORIGIN here and redeploy.

export const SITE_ORIGIN = 'https://neuromaps.it.com'
export const SITE_NAME = 'NeuroMaps'

export const DEFAULT_TITLE = 'NeuroMaps: Sensory-Friendly Places for Autistic Kids and Families'
export const DEFAULT_DESCRIPTION =
  'Parent-written reviews of how loud, crowded and bright real places are, so families with autistic kids can plan outings with confidence. Zoos, museums, parks, beaches and restaurants across the US.'
export const DEFAULT_IMAGE = '/logo-full.png'

export function absoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) return path
  return `${SITE_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`
}

/** Formats a page title as "Page | NeuroMaps", unless it already names the site. */
export function pageTitle(title?: string) {
  if (!title) return DEFAULT_TITLE
  return title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`
}

/** Trims text to a search-snippet-sized description without cutting a word in half. */
export function clipDescription(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[,.;:\s]+$/, '')}…`
}
