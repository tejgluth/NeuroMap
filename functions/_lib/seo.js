// Server-side SEO for the single-page app. Pages Functions use these helpers to
// put real titles, descriptions, structured data and readable content into the
// HTML that search engines download, instead of an empty <div id="root">.
// React replaces the #root content as soon as the app starts in the browser.

import { CATEGORY_BY_ID } from '../../src/data/categories'
import { RATING_DIMENSIONS } from '../../src/data/ratings'
import { parseLocation } from '../../src/lib/locations'
import { SITE_NAME, absoluteUrl, clipDescription, pageTitle, DEFAULT_IMAGE } from '../../src/lib/site'

export { absoluteUrl }

const RATING_COLUMNS = {
  overall: 'overall',
  noise: 'noise',
  crowdedness: 'crowdedness',
  staffHospitality: 'staff_hospitality',
  lighting: 'lighting',
  parking: 'parking',
  navigation: 'navigation',
  nonElevatorAccess: 'elevators',
  elevatorSensory: 'stairs',
}

// Same security headers as public/_headers, which Cloudflare does not apply to
// responses that come from Functions.
const SECURITY_HEADERS = {
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'X-Permitted-Cross-Domain-Policies': 'none',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(), payment=(), geolocation=(self)',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'Content-Security-Policy':
    "default-src 'self'; connect-src 'self' *.supabase.co *.supabase.com https://api.mapbox.com; img-src 'self' data: *.tile.openstreetmap.org https://api.mapbox.com; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests",
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

// ── Data ────────────────────────────────────────────────────────────────────

function supabaseConfig(env) {
  const url = String(env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
  const key = String(env.VITE_SUPABASE_PUBLISHABLE_KEY || '')
  if (!url || !key) throw new Error('Supabase is not configured for Functions')
  return { url, key }
}

async function supabaseGet(env, path, init = {}) {
  const { url, key } = supabaseConfig(env)
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key, 'Content-Type': 'application/json', Accept: 'application/json', ...init.headers },
  })
  if (!response.ok) throw new Error(`Supabase ${path.split('?')[0]} failed with ${response.status}`)
  return response.json()
}

function hasSeedRatings(row) {
  return Object.values(RATING_COLUMNS).some((column) => Number.isFinite(row[`seed_${column}`]))
}

/** Same rule as usePlaces: only places with seed ratings or community reviews are shown. */
function isVisible(row) {
  return hasSeedRatings(row) || Number(row.community_review_count ?? 0) > 0
}

export async function fetchVisiblePlaces(env, filter = '') {
  const rows = await supabaseGet(env, `rpc/get_places_with_ratings${filter}`, { method: 'POST', body: '{}' })
  return (Array.isArray(rows) ? rows : []).filter(isVisible)
}

export async function fetchPlace(env, slug) {
  const rows = await fetchVisiblePlaces(env, `?slug=eq.${encodeURIComponent(slug)}&limit=1`)
  return rows[0] ?? null
}

export async function fetchRecentReviews(env, placeId, limit = 8) {
  const rows = await supabaseGet(
    env,
    `reviews?place_id=eq.${encodeURIComponent(placeId)}&is_hidden=eq.false&review_text=neq.&select=review_text,created_at&order=created_at.desc&limit=${limit}`,
  )
  return Array.isArray(rows) ? rows : []
}

export function ratingsFor(row) {
  return RATING_DIMENSIONS.map(({ key, label }) => {
    const column = RATING_COLUMNS[key]
    const avg = row[`avg_${column}`]
    const value = Number.isFinite(avg) ? avg : row[`seed_${column}`]
    return { key, label, value: Number.isFinite(value) ? Math.round(value) : null }
  }).filter((r) => r.value !== null)
}

export function toSeoInput(row) {
  return {
    slug: row.slug,
    name: row.name,
    categoryId: row.category_id,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    shortDescription: row.short_description,
    sensoryOverview: row.sensory_overview,
  }
}

export function categoryLabel(categoryId) {
  return CATEGORY_BY_ID[categoryId]?.label ?? 'Place'
}

export { parseLocation }

// ── HTML ────────────────────────────────────────────────────────────────────

function headTags({ title, description, path, noindex, type = 'website', jsonLd }) {
  const fullTitle = escapeHtml(pageTitle(title))
  const desc = escapeHtml(clipDescription(description))
  const url = escapeHtml(absoluteUrl(path))
  const image = escapeHtml(absoluteUrl(DEFAULT_IMAGE))
  const ld = jsonLd
    ? `<script type="application/ld+json" id="seo-jsonld">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>`
    : ''
  return [
    `<title>${fullTitle}</title>`,
    `<meta name="description" content="${desc}" />`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:title" content="${fullTitle}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${fullTitle}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    ld,
  ].join('\n    ')
}

class Remove {
  element(el) {
    el.remove()
  }
}

/**
 * Returns the app's index.html with the SEO tags replaced and `bodyHtml` placed
 * inside #root. `status` lets a missing place answer 404 while still loading the
 * app, so visitors see the normal "not found" page.
 */
export async function renderPage(context, { seo, bodyHtml = '', status = 200 }) {
  const shell = await context.env.ASSETS.fetch(new URL('/', context.request.url))
  const headers = new Headers(shell.headers)
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(name)) headers.set(name, value)
  }
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Cache-Control', 'no-cache')
  headers.delete('Content-Length')
  headers.delete('ETag')

  const rewritten = new HTMLRewriter()
    .on('title', new Remove())
    .on('meta[name="description"]', new Remove())
    .on('meta[name="robots"]', new Remove())
    .on('meta[property^="og:"]', new Remove())
    .on('meta[name^="twitter:"]', new Remove())
    .on('link[rel="canonical"]', new Remove())
    .on('script[type="application/ld+json"]', new Remove())
    .on('head', {
      element(el) {
        el.append(headTags(seo), { html: true })
      },
    })
    .on('div#root', {
      element(el) {
        if (bodyHtml) el.setInnerContent(bodyHtml, { html: true })
      },
    })
    .transform(shell)

  return new Response(rewritten.body, { status, headers })
}

/** Serves the plain app shell when the database can't be reached, rather than a false 404. */
export async function renderShell(context) {
  const shell = await context.env.ASSETS.fetch(new URL('/', context.request.url))
  return new Response(shell.body, { status: 200, headers: shell.headers })
}

const WRAPPER_STYLE = 'max-width:72rem;margin:0 auto;padding:2rem 1rem;line-height:1.6'

export function wrapBody(inner) {
  return `<div style="${WRAPPER_STYLE}">${inner}</div>`
}

export function breadcrumbHtml(crumbs) {
  return `<nav aria-label="Breadcrumb"><ol style="display:flex;flex-wrap:wrap;gap:.5rem;list-style:none;padding:0">${crumbs
    .map((c, i) => `<li>${i ? '› ' : ''}${c.href ? `<a href="${escapeHtml(c.href)}">${escapeHtml(c.name)}</a>` : escapeHtml(c.name)}</li>`)
    .join('')}</ol></nav>`
}

export function listHtml(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
}
