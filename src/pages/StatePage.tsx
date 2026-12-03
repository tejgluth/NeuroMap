import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import CategoryBadge from '../components/places/CategoryBadge'
import Seo from '../components/seo/Seo'
import Card from '../components/ui/Card'
import Container from '../components/ui/Container'
import Spinner from '../components/ui/Spinner'
import { ButtonLink } from '../components/ui/Button'
import { usePlaces } from '../hooks/usePlaces'
import { stateFromSlug } from '../lib/locations'
import { groupByCity, groupPlacesByState } from '../lib/placeGroups'
import { breadcrumbJsonLd, stateSeoDescription, stateSeoTitle } from '../lib/placeSeo'
import { formatRating } from '../lib/ratings'
import { SITE_NAME, SITE_ORIGIN, absoluteUrl } from '../lib/site'
import NotFoundPage from './NotFoundPage'

function cityId(city: string) {
  return `city-${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

export default function StatePage() {
  const { state: stateSlug } = useParams()
  const state = stateFromSlug(stateSlug)
  const { places, loading, error } = usePlaces()

  if (!state) {
    return (
      <>
        <Seo title="Page not found" noindex />
        <NotFoundPage />
      </>
    )
  }

  const group = groupPlacesByState(places).find((g) => g.stateSlug === state.slug)
  const entries = group?.places ?? []
  const cities = groupByCity(entries)
  const path = `/states/${state.slug}`

  return (
    <div className="py-10 sm:py-14">
      {!loading && !error && (
        <Seo
          title={stateSeoTitle(state.name)}
          description={stateSeoDescription(
            state.name,
            [...entries].sort((a, b) => b.place.reviewCount - a.place.reviewCount).map((e) => e.place.name),
          )}
          path={path}
          noindex={entries.length === 0}
          jsonLd={breadcrumbJsonLd([
            { name: SITE_NAME, item: `${SITE_ORIGIN}/` },
            { name: 'Places', item: absoluteUrl('/places') },
            { name: state.name, item: absoluteUrl(path) },
          ])}
        />
      )}
      <Container>
        <Link
          to="/places"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-600 no-underline transition-colors hover:text-ink-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All states
        </Link>

        <div className="max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-700">{state.name}</div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            Autism-friendly places in {state.name}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-700">
            Parents of autistic kids rated these places on noise, crowds, lighting, staff and parking, from 1 to 5.
            Higher scores mean calmer and easier to visit. Open a place for the full sensory breakdown, the best times to go,
            and tips from other families.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <Spinner />
          </div>
        ) : error ? (
          <p className="mt-10 text-ink-600">We couldn't load places right now. Please try again in a moment.</p>
        ) : entries.length === 0 ? (
          <Card className="mt-10 p-8">
            <p className="text-ink-700">No places in {state.name} have been reviewed yet.</p>
            <div className="mt-4">
              <ButtonLink to="/add-review" variant="secondary">Review the first one</ButtonLink>
            </div>
          </Card>
        ) : (
          cities.map(([city, cityPlaces]) => (
            <section key={city} className="mt-12" aria-labelledby={cityId(city)}>
              <h2 id={cityId(city)} className="text-xl font-semibold text-ink-900">
                {city}
              </h2>
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {cityPlaces.map((place) => (
                  <li key={place.id}>
                    <Card className="h-full p-5">
                      <div className="flex items-start justify-between gap-3">
                        <CategoryBadge categoryId={place.categoryId} />
                        {typeof place.computedRatings.overall === 'number' && (
                          <span className="shrink-0 text-sm text-ink-600">
                            Overall <strong className="text-ink-900">{formatRating(place.computedRatings.overall)}</strong>/5
                          </span>
                        )}
                      </div>
                      <h3 className="mt-3 text-base font-semibold">
                        <Link to={`/places/${place.slug}`} className="text-ink-900 hover:text-brand-700">
                          {place.name}
                        </Link>
                      </h3>
                      <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-ink-600">{place.shortDescription}</p>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </Container>
    </div>
  )
}
