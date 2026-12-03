import { Link } from 'react-router-dom'

import Seo from '../components/seo/Seo'
import Container from '../components/ui/Container'
import Spinner from '../components/ui/Spinner'
import { ButtonLink } from '../components/ui/Button'
import { usePlaces } from '../hooks/usePlaces'
import { groupPlacesByState } from '../lib/placeGroups'
import { DIRECTORY_TITLE, directoryDescription } from '../lib/placeSeo'

export default function PlacesDirectoryPage() {
  const { places, loading, error } = usePlaces()
  const states = groupPlacesByState(places)

  return (
    <div className="py-10 sm:py-14">
      {!loading && !error && (
        <Seo title={DIRECTORY_TITLE} description={directoryDescription(places.length, states.length)} path="/places" />
      )}
      <Container>
        <div className="max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-wider text-brand-700">All places</div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-900 sm:text-4xl">
            Sensory-friendly places, state by state
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-700">
            Every place on NeuroMaps, rated by parents of autistic kids for noise, crowds, lighting, staff and parking.
            Pick a state to see what each place is really like before you go.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink to="/map" variant="primary">Open the map</ButtonLink>
            <ButtonLink to="/add-review" variant="ghost">Review a place</ButtonLink>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <Spinner />
          </div>
        ) : error ? (
          <p className="mt-10 text-ink-600">We couldn't load places right now. Please try again in a moment.</p>
        ) : (
          <>
            <nav aria-label="States" className="mt-10">
              <ul className="flex flex-wrap gap-2">
                {states.map((group) => (
                  <li key={group.stateSlug}>
                    <Link
                      to={`/states/${group.stateSlug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sand-50 px-3 py-1.5 text-sm font-medium text-ink-800 no-underline ring-1 ring-inset ring-ink-100/60 hover:bg-sand-100"
                    >
                      {group.state}
                      <span className="text-ink-500">{group.places.length}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {states.map((group) => (
                <section key={group.stateSlug} aria-labelledby={`state-${group.stateSlug}`}>
                  <h2 id={`state-${group.stateSlug}`} className="text-lg font-semibold text-ink-900">
                    <Link to={`/states/${group.stateSlug}`} className="text-ink-900 no-underline hover:text-brand-700">
                      {group.state}
                    </Link>
                  </h2>
                  <ul className="mt-3 space-y-1.5">
                    {group.places.map(({ place, city }) => (
                      <li key={place.id} className="text-sm">
                        <Link to={`/places/${place.slug}`} className="text-ink-700 hover:text-brand-700">
                          {place.name}
                        </Link>
                        {city && <span className="text-ink-500"> · {city}</span>}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </>
        )}
      </Container>
    </div>
  )
}
