import { Link } from 'react-router-dom'

import Seo from '../components/seo/Seo'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'
import Spinner from '../components/ui/Spinner'
import { usePlaces } from '../hooks/usePlaces'
import { groupPlacesByState } from '../lib/placeGroups'
import { DIRECTORY_TITLE, directoryDescription } from '../lib/placeSeo'

export default function PlacesDirectoryPage() {
  const { places, loading, error } = usePlaces()
  const states = groupPlacesByState(places)

  return (
    <Page>
      {!loading && !error && (
        <Seo title={DIRECTORY_TITLE} description={directoryDescription(places.length, states.length)} path="/places" />
      )}
      <PageHeader title="Places by state">
        <p>
          Every place on NeuroMaps, rated by parents of autistic kids for noise, crowds, lighting, staff and parking.
          Looking for somewhere nearby? <Link to="/map">Use the map</Link>.
        </p>
      </PageHeader>

      {loading ? (
        <Spinner className="mt-12" />
      ) : error ? (
        <Notice tone="error" className="mt-12">Places could not be loaded. Refresh the page to try again.</Notice>
      ) : (
        <div className="mt-12 border-b border-ink-100">
          {states.map((group) => (
            <section
              key={group.stateSlug}
              aria-labelledby={`state-${group.stateSlug}`}
              className="grid gap-4 border-t border-ink-100 py-8 lg:grid-cols-12 lg:gap-8"
            >
              <div className="lg:col-span-3">
                <h2 id={`state-${group.stateSlug}`} className="text-xl">
                  <Link to={`/states/${group.stateSlug}`}>{group.state}</Link>
                </h2>
                <p className="mt-1 text-sm text-ink-600">
                  {group.places.length === 1 ? '1 place' : `${group.places.length} places`}
                </p>
              </div>
              <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:col-span-9 lg:grid-cols-3">
                {group.places.map(({ place, city }) => (
                  <li key={place.id}>
                    <Link to={`/places/${place.slug}`} className="no-underline hover:underline">{place.name}</Link>
                    {city && <span className="block text-sm text-ink-600">{city}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </Page>
  )
}
