import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import PlaceMap, { type MapPlace } from '../components/map/PlaceMap'
import { Button } from '../components/ui/Button'
import Field from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'
import Spinner from '../components/ui/Spinner'
import { controlClass } from '../components/ui/controlClass'
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories'
import type { CategoryId } from '../types'
import { cn } from '../lib/cn'
import { parseLocation } from '../lib/locations'
import { formatRating } from '../lib/ratings'
import { usePlaces } from '../hooks/usePlaces'
import { searchMapboxPlaces, type MapboxPlace } from '../lib/mapboxSearch'

type CategoryFilter = CategoryId | 'all'

function MinimumFilter({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className={controlClass}>
        <option value={0}>Any</option>
        {[2, 3, 4].map((n) => (
          <option key={n} value={n}>{n} or higher</option>
        ))}
        <option value={5}>5 only</option>
      </select>
    </Field>
  )
}

export default function MapPage() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(() => searchParams.get('q') ?? '')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [minOverall, setMinOverall] = useState(0)
  const [minNoise, setMinNoise] = useState(0)
  const [minCrowds, setMinCrowds] = useState(0)
  const [activePlaceId, setActivePlaceId] = useState<string | undefined>(undefined)
  const [discoveredPlaces, setDiscoveredPlaces] = useState<MapboxPlace[]>([])
  const [searchingMapbox, setSearchingMapbox] = useState(false)

  const { places: placesWithRatings, loading, error } = usePlaces()

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      if (query.trim().length < 2) {
        setDiscoveredPlaces([])
        setSearchingMapbox(false)
        return
      }
      setSearchingMapbox(true)
      try {
        const results = await searchMapboxPlaces(query, controller.signal)
        const reviewedNames = new Set(placesWithRatings.map((place) => place.name.toLowerCase()))
        setDiscoveredPlaces(results.filter((place) => !reviewedNames.has(place.name.toLowerCase())))
      } catch (searchError) {
        if (!(searchError instanceof DOMException && searchError.name === 'AbortError')) setDiscoveredPlaces([])
      } finally {
        if (!controller.signal.aborted) setSearchingMapbox(false)
      }
    }, 350)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [placesWithRatings, query])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return placesWithRatings
      .filter((p) => {
        if (category !== 'all' && p.categoryId !== category) return false
        if (minOverall > 0) {
          if (typeof p.computedRatings.overall !== 'number') return false
          if (p.computedRatings.overall < minOverall) return false
        }
        if (minNoise > 0) {
          if (typeof p.computedRatings.noise !== 'number') return false
          if (p.computedRatings.noise < minNoise) return false
        }
        if (minCrowds > 0) {
          if (typeof p.computedRatings.crowdedness !== 'number') return false
          if (p.computedRatings.crowdedness < minCrowds) return false
        }
        if (!q) return true
        return (
          p.name.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const aOverall = a.computedRatings.overall
        const bOverall = b.computedRatings.overall
        const aRated = typeof aOverall === 'number' && Number.isFinite(aOverall)
        const bRated = typeof bOverall === 'number' && Number.isFinite(bOverall)
        if (aRated !== bRated) return aRated ? -1 : 1
        if (aRated && bRated && aOverall !== bOverall) return (bOverall as number) - (aOverall as number)
        if (a.reviewCount !== b.reviewCount) return b.reviewCount - a.reviewCount
        return a.name.localeCompare(b.name)
      }) as Array<MapPlace & { reviewCount: number }>
  }, [category, minCrowds, minNoise, minOverall, placesWithRatings, query])

  const hasFilters = query || category !== 'all' || minOverall > 0 || minNoise > 0 || minCrowds > 0

  function resetFilters() {
    setQuery('')
    setCategory('all')
    setMinOverall(0)
    setMinNoise(0)
    setMinCrowds(0)
  }

  return (
    <Page>
      <PageHeader title="Find a place">
        <p>Search places parents have reviewed, or click anywhere on the map to add a new one.</p>
      </PageHeader>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-12">
        <Field label="Search" className="col-span-2 lg:col-span-4">
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-ink-600" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Place name or address"
              className={`${controlClass} pl-10`}
            />
          </span>
        </Field>
        <Field label="Category" className="lg:col-span-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryFilter)}
            className={controlClass}
          >
            <option value="all">All</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </Field>
        <div className="lg:col-span-2"><MinimumFilter label="Overall" value={minOverall} onChange={setMinOverall} /></div>
        <div className="lg:col-span-2"><MinimumFilter label="Quietness" value={minNoise} onChange={setMinNoise} /></div>
        <div className="lg:col-span-2"><MinimumFilter label="Space" value={minCrowds} onChange={setMinCrowds} /></div>
      </div>

      <div className="mt-8 grid gap-8 lg:h-[44rem] lg:grid-cols-12">
        <div className="order-2 flex min-h-0 flex-col lg:order-1 lg:col-span-4">
          <div className="flex h-9 shrink-0 items-start justify-between gap-4 border-b border-ink-900 px-3">
            <h2 className="text-base" aria-live="polite">
              {loading ? 'Loading places…' : filtered.length === 1 ? '1 place' : `${filtered.length} places`}
              {searchingMapbox && <span className="font-normal text-ink-600"> (searching for more…)</span>}
            </h2>
            {hasFilters && (
              <button type="button" onClick={resetFilters} className="font-semibold text-brand-700 hover:underline">
                Clear filters
              </button>
            )}
          </div>

          <div className="max-h-[36rem] flex-1 overflow-y-auto lg:max-h-none">
            {loading ? (
              <Spinner className="mx-auto my-12" />
            ) : error ? (
              <Notice tone="error" className="mt-4">Places could not be loaded. Refresh the page to try again.</Notice>
            ) : filtered.length === 0 ? (
              <div className="py-6">
                <p>No reviewed places match. Try a lower rating or a different category.</p>
                <Button variant="outline" size="sm" onClick={resetFilters} className="mt-4">Clear filters</Button>
              </div>
            ) : (
              <ul>
                {filtered.map((p) => {
                  const location = parseLocation(p.address)
                  const active = activePlaceId === p.id
                  return (
                    <li
                      key={p.id}
                      className={cn('border-b border-ink-100 px-3 py-4', active && 'bg-mist-100')}
                    >
                      <button
                        type="button"
                        onClick={() => setActivePlaceId(p.id)}
                        aria-pressed={active}
                        className="flex w-full items-start justify-between gap-4 text-left"
                      >
                        <span className="min-w-0">
                          <span className="block font-semibold text-ink-900">{p.name}</span>
                          <span className="block text-sm text-ink-600">
                            {CATEGORY_BY_ID[p.categoryId].label}
                            {location?.city ? ` in ${location.city}, ${location.stateCode}` : ''}
                          </span>
                        </span>
                        <span className="shrink-0 text-xl font-semibold tabular-nums text-ink-900">
                          <span className="sr-only">Overall rating </span>
                          {formatRating(p.computedRatings.overall)}
                        </span>
                      </button>
                      <div className="mt-2 flex gap-4 text-sm">
                        <Link to={`/places/${p.slug}`}>Details</Link>
                        <Link to={`/add-review?place=${encodeURIComponent(p.slug)}`}>Add a review</Link>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        <div className="order-1 flex flex-col lg:order-2 lg:col-span-8">
          <div className="isolate h-96 overflow-hidden rounded-lg lg:h-auto lg:flex-1">
            <PlaceMap
              places={filtered}
              discoveredPlaces={discoveredPlaces}
              searchQuery={query}
              activePlaceId={activePlaceId}
              onActivatePlace={setActivePlaceId}
            />
          </div>
          <p className="mt-3 text-sm text-ink-600">
            Numbers are overall ratings from 1 to 5. A plus sign marks a place nobody has reviewed yet.
          </p>
        </div>
      </div>
    </Page>
  )
}
