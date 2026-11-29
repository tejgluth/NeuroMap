// /sitemap.xml — built from the database on each request, so new places are
// listed as soon as they appear on the site. Submit this URL in Google Search Console.

import { groupPlacesByState } from '../src/lib/placeGroups'
import { absoluteUrl, escapeHtml, fetchVisiblePlaces } from './_lib/seo'

const STATIC_PATHS = ['/', '/map', '/places', '/about', '/contact', '/feedback', '/terms', '/privacy']

export async function onRequestGet(context) {
  let rows
  try {
    rows = await fetchVisiblePlaces(context.env)
  } catch {
    return new Response('Sitemap temporarily unavailable', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '600', 'Cache-Control': 'no-store' },
    })
  }

  const paths = [
    ...STATIC_PATHS,
    ...groupPlacesByState(rows).map((group) => `/states/${group.stateSlug}`),
    ...rows.map((row) => `/places/${encodeURIComponent(row.slug)}`),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${escapeHtml(absoluteUrl(path))}</loc></url>`).join('\n')}
</urlset>
`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
