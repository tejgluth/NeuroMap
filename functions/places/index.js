// /places — the all-places directory, grouped by state, with every link in the HTML.

import { groupPlacesByState } from '../../src/lib/placeGroups'
import { DIRECTORY_TITLE, directoryDescription } from '../../src/lib/placeSeo'
import { escapeHtml, fetchVisiblePlaces, renderPage, renderShell, wrapBody } from '../_lib/seo'

export async function onRequestGet(context) {
  let rows
  try {
    rows = await fetchVisiblePlaces(context.env)
  } catch {
    return renderShell(context)
  }

  const states = groupPlacesByState(rows)
  const body = wrapBody([
    '<h1>Sensory-friendly places, state by state</h1>',
    '<p>Every place on NeuroMaps, rated by parents of autistic kids for noise, crowds, lighting, staff and parking.</p>',
    ...states.map(
      (group) =>
        `<h2><a href="/states/${group.stateSlug}">${escapeHtml(group.state)}</a></h2><ul>${group.places
          .map(
            ({ place, city }) =>
              `<li><a href="/places/${encodeURIComponent(place.slug)}">${escapeHtml(place.name)}</a>${city ? ` · ${escapeHtml(city)}` : ''}</li>`,
          )
          .join('')}</ul>`,
    ),
  ].join(''))

  return renderPage(context, {
    seo: { title: DIRECTORY_TITLE, description: directoryDescription(rows.length, states.length), path: '/places' },
    bodyHtml: body,
  })
}
