// /states/:state — a landing page per US state listing its reviewed places.

import { stateFromSlug } from '../../src/lib/locations'
import { groupByCity, groupPlacesByState } from '../../src/lib/placeGroups'
import { breadcrumbJsonLd, stateSeoDescription, stateSeoTitle } from '../../src/lib/placeSeo'
import { SITE_NAME, SITE_ORIGIN } from '../../src/lib/site'
import {
  absoluteUrl,
  breadcrumbHtml,
  categoryLabel,
  escapeHtml,
  fetchVisiblePlaces,
  ratingsFor,
  renderPage,
  renderShell,
  wrapBody,
} from '../_lib/seo'

export async function onRequestGet(context) {
  const slug = String(context.params.state || '').toLowerCase()
  const state = stateFromSlug(slug)
  const path = `/states/${slug}`
  const notFound = () =>
    renderPage(context, {
      status: 404,
      seo: { title: 'Page not found', description: 'We could not find that page.', path, noindex: true },
    })

  if (!state) return notFound()

  let rows
  try {
    rows = await fetchVisiblePlaces(context.env)
  } catch {
    return renderShell(context)
  }

  const group = groupPlacesByState(rows).find((g) => g.stateSlug === state.slug)
  if (!group) return notFound()

  const cities = groupByCity(group.places)
  const body = wrapBody([
    breadcrumbHtml([{ name: 'NeuroMaps', href: '/' }, { name: 'Places', href: '/places' }, { name: state.name }]),
    `<h1>Autism-friendly places in ${escapeHtml(state.name)}</h1>`,
    '<p>Parents of autistic kids rated these places on noise, crowds, lighting, staff and parking, from 1 to 5. Higher scores mean calmer and easier to visit.</p>',
    ...cities.map(
      ([city, places]) =>
        `<h2>${escapeHtml(city)}</h2><ul>${places
          .map((row) => {
            const overall = ratingsFor(row).find((r) => r.key === 'overall')
            return `<li><a href="/places/${encodeURIComponent(row.slug)}">${escapeHtml(row.name)}</a> (${escapeHtml(
              categoryLabel(row.category_id),
            )}${overall ? `, overall ${overall.value}/5` : ''}): ${escapeHtml(row.short_description)}</li>`
          })
          .join('')}</ul>`,
    ),
  ].join(''))

  return renderPage(context, {
    seo: {
      title: stateSeoTitle(state.name),
      description: stateSeoDescription(
        state.name,
        [...group.places]
          .sort((a, b) => Number(b.place.review_count ?? 0) - Number(a.place.review_count ?? 0))
          .map((p) => p.place.name),
      ),
      path: `/states/${state.slug}`,
      jsonLd: breadcrumbJsonLd([
        { name: SITE_NAME, item: `${SITE_ORIGIN}/` },
        { name: 'Places', item: absoluteUrl('/places') },
        { name: state.name, item: absoluteUrl(`/states/${state.slug}`) },
      ]),
    },
    bodyHtml: body,
  })
}
