// /places/:slug — sends each place page with its own title, description,
// structured data and readable content, and a real 404 for unknown slugs.

import { placeJsonLd, placeSeoDescription, placeSeoTitle } from '../../src/lib/placeSeo'
import {
  breadcrumbHtml,
  categoryLabel,
  escapeHtml,
  fetchPlace,
  fetchRecentReviews,
  listHtml,
  parseLocation,
  ratingsFor,
  renderPage,
  renderShell,
  toSeoInput,
  wrapBody,
} from '../_lib/seo'

function section(title, items) {
  return items?.length ? `<h2>${escapeHtml(title)}</h2>${listHtml(items)}` : ''
}

function placeBody(row, reviews) {
  const location = parseLocation(row.address)
  const ratings = ratingsFor(row)
  const crumbs = [
    { name: 'NeuroMaps', href: '/' },
    { name: 'Places', href: '/places' },
    ...(location ? [{ name: location.state, href: `/states/${location.stateSlug}` }] : []),
    { name: row.name },
  ]

  return wrapBody([
    breadcrumbHtml(crumbs),
    `<h1>${escapeHtml(row.name)}</h1>`,
    `<p>${escapeHtml(categoryLabel(row.category_id))} · ${escapeHtml(row.address)}</p>`,
    row.short_description ? `<p>${escapeHtml(row.short_description)}</p>` : '',
    ratings.length
      ? `<h2>Sensory ratings from parents</h2><p>Scores are 1 to 5. Higher means calmer or more accessible.</p>${listHtml(
          ratings.map((r) => `${r.label}: ${r.value} out of 5`),
        )}`
      : '',
    row.sensory_overview ? `<h2>Sensory overview</h2><p>${escapeHtml(row.sensory_overview)}</p>` : '',
    section('Best times to visit', row.best_times_to_visit),
    section('Common sensory triggers', row.common_triggers),
    section('Helpful accommodations', row.helpful_accommodations),
    section('Tips from parents', row.parent_tips),
    reviews.length
      ? `<h2>Recent reviews</h2>${reviews
          .map((r) => `<blockquote><p>${escapeHtml(r.review_text)}</p></blockquote>`)
          .join('')}`
      : '',
    `<p><a href="/add-review?place=${encodeURIComponent(row.slug)}">Add a review</a> · <a href="/map">Explore the map</a>${
      location ? ` · <a href="/states/${location.stateSlug}">More places in ${escapeHtml(location.state)}</a>` : ''
    }</p>`,
  ].join(''))
}

export async function onRequestGet(context) {
  const slug = String(context.params.slug || '')

  let row
  let reviews = []
  try {
    row = await fetchPlace(context.env, slug)
    if (row) reviews = await fetchRecentReviews(context.env, row.id).catch(() => [])
  } catch {
    return renderShell(context)
  }

  if (!row) {
    return renderPage(context, {
      status: 404,
      seo: { title: 'Place not found', description: 'We could not find that place.', path: `/places/${slug}`, noindex: true },
    })
  }

  const input = toSeoInput(row)
  return renderPage(context, {
    seo: {
      title: placeSeoTitle(input),
      description: placeSeoDescription(input),
      path: `/places/${row.slug}`,
      type: 'place',
      jsonLd: placeJsonLd(input),
    },
    bodyHtml: placeBody(row, reviews),
  })
}
