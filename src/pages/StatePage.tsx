import { useParams } from 'react-router-dom'

import PlaceTable from '../components/places/PlaceTable'
import Seo from '../components/seo/Seo'
import { ButtonLink } from '../components/ui/Button'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'
import Spinner from '../components/ui/Spinner'
import { usePlaces } from '../hooks/usePlaces'
import { stateFromSlug } from '../lib/locations'
import { groupByCity, groupPlacesByState } from '../lib/placeGroups'
import { breadcrumbJsonLd, stateSeoDescription, stateSeoTitle } from '../lib/placeSeo'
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
    <Page>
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
      <PageHeader title={`Autism-friendly places in ${state.name}`} back={{ to: '/places', label: 'All states' }}>
        <p>
          Rated from 1 to 5 by parents of autistic kids. Higher is calmer and easier. Open a place for all nine ratings,
          the best times to go and tips from other families.
        </p>
      </PageHeader>

      {loading ? (
        <Spinner className="mt-12" />
      ) : error ? (
        <Notice tone="error" className="mt-12">Places could not be loaded. Refresh the page to try again.</Notice>
      ) : entries.length === 0 ? (
        <div className="mt-12">
          <p>Nobody has reviewed a place in {state.name} yet.</p>
          <ButtonLink to="/add-review" className="mt-6">Write the first review</ButtonLink>
        </div>
      ) : (
        cities.map(([city, cityPlaces]) => (
          <section key={city} className="mt-12" aria-labelledby={cityId(city)}>
            <h2 id={cityId(city)} className="mb-6 text-xl">{city}</h2>
            <PlaceTable places={cityPlaces} caption={`Places in ${city}`} />
          </section>
        ))
      )}
    </Page>
  )
}
