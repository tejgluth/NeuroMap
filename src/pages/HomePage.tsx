import { Search } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import SensoryProfile from '../components/places/SensoryProfile'
import { Button, ButtonLink } from '../components/ui/Button'
import Container from '../components/ui/Container'
import Section from '../components/ui/Section'
import { controlClass } from '../components/ui/controlClass'
import { RATING_DIMENSIONS, RATING_KEYS } from '../data/ratings'
import { usePlaces, type DbPlace } from '../hooks/usePlaces'
import { parseLocation } from '../lib/locations'

const QUOTES = [
  'I need to know what the wait feels like.',
  'We can handle noise, just not surprise noise.',
  'If I can plan an exit, we can try.',
  'Tell me whether the staff have been there before.',
]

const STATS = [
  { value: '1 in 31', label: 'children in the U.S. are autistic' },
  { value: '70%', label: 'of parents feel unwelcome in public' },
  { value: '21%', label: 'have been asked to leave a venue' },
]

/**
 * The well-reviewed place whose ratings differ most from each other, because it shows best
 * why nine ratings say more than one. Skips places with any rating missing.
 */
function pickExample(places: DbPlace[]) {
  let best: { place: DbPlace; spread: number } | null = null
  for (const place of places.slice(0, 60)) {
    const values = RATING_KEYS.map((key) => place.computedRatings[key]).filter((v) => typeof v === 'number')
    if (values.length < RATING_KEYS.length) continue
    const spread = new Set(values).size * 10 + Math.max(...values) - Math.min(...values)
    if (!best || spread > best.spread) best = { place, spread }
  }
  return best?.place
}

export default function HomePage() {
  const navigate = useNavigate()
  const { places, loading } = usePlaces()

  const mostReviewed = useMemo(
    () => [...places].sort((a, b) => b.reviewCount - a.reviewCount || a.name.localeCompare(b.name)),
    [places],
  )
  const example = useMemo(() => pickExample(mostReviewed), [mostReviewed])
  const exampleLocation = example ? parseLocation(example.address) : null

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    navigate(query ? `/map?q=${encodeURIComponent(query)}` : '/map')
  }

  return (
    <>
      <section className="bg-mist-100 py-12 lg:py-20">
        <Container className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-7">
            <h1 className="max-w-xl text-3xl sm:text-4xl">Know how loud, crowded and bright it is before you go.</h1>
            <p className="mt-6 max-w-lg text-lg">
              NeuroMaps is a map of places across the U.S., reviewed by parents of autistic kids.
            </p>

            <form onSubmit={handleSearch} role="search" className="mt-8 flex max-w-lg flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-ink-600" aria-hidden="true" />
                <input name="q" type="search" aria-label="Place name or address" placeholder="Place name or address" className={`${controlClass} pl-10`} />
              </div>
              <Button type="submit">Search the map</Button>
            </form>
          </div>

          {(loading || example) && (
            <div className="min-h-[31rem] rounded-lg bg-white p-6 sm:p-8 lg:col-span-5">
              {example && (
                <>
                  <h2 className="text-xl">
                    <Link to={`/places/${example.slug}`}>{example.name}</Link>
                  </h2>
                  <p className="mb-6 mt-1 text-sm text-ink-600">
                    {exampleLocation?.city ? `${exampleLocation.city}, ${exampleLocation.stateCode}. ` : ''}
                    {example.reviewCount === 1 ? '1 review' : `${example.reviewCount} reviews`}
                  </p>
                  <SensoryProfile ratings={example.computedRatings} />
                </>
              )}
            </div>
          )}
        </Container>
      </section>

      <Section
        title="What parents rate"
        description="Every review scores the same nine things, so you can check the ones that matter to your child."
      >
        <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {RATING_DIMENSIONS.map((dim) => (
            <div key={dim.key}>
              <dt className="font-semibold text-ink-900">{dim.label}</dt>
              <dd className="mt-1">{dim.description}</dd>
              <dd className="mt-1 text-sm text-ink-600">{dim.scale}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section
        tinted
        title="An “autism-friendly” label isn’t enough"
        description="A label can’t tell you when the music gets loud or how staff respond. These are things parents told us they need to know."
      >
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <ul className="space-y-4 text-xl text-ink-900 lg:col-span-7">
            {QUOTES.map((quote) => (
              <li key={quote} className="-indent-2.5 pl-2.5">“{quote}”</li>
            ))}
          </ul>
          <dl className="space-y-4 lg:col-span-5">
            {STATS.map(({ value, label }) => (
              <div key={value} className="grid grid-cols-[6rem_1fr] items-baseline gap-4">
                <dt className="text-xl font-semibold text-ink-900">{value}</dt>
                <dd>{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <section className="bg-ink-900 py-12 lg:py-16">
        <Container className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl text-white">Been somewhere recently?</h2>
            <p className="mt-2 text-lg text-ink-100">
              Tell other families what it was like. You can add a place that isn’t on the map yet.
            </p>
          </div>
          <ButtonLink to="/add-review" variant="outline" className="border-white">Add a review</ButtonLink>
        </Container>
      </section>
    </>
  )
}
