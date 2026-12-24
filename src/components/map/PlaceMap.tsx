import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import type { ComputedRatings, Place } from '../../types'
import CategoryBadge from '../places/CategoryBadge'
import { ButtonLink } from '../ui/Button'
import RatingMeter from '../ui/RatingMeter'
import { formatRating } from '../../lib/ratings'
import { reverseMapboxPlaces, SAN_DIEGO_CENTER, type MapboxPlace } from '../../lib/mapboxSearch'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined

const markerBase =
  'display:flex;align-items:center;justify-content:center;border-radius:9999px;font-weight:700;line-height:1;box-sizing:border-box;box-shadow:0 1px 4px rgb(28 52 68 / .4);'

/** Darker means calmer. Every pair keeps the number readable against its background. */
function markerColor(overall: number | null) {
  if (typeof overall !== 'number' || !Number.isFinite(overall)) return 'background:#FFFFFF;color:#1C3444;'
  if (overall >= 4) return 'background:#1B5A63;color:#FFFFFF;'
  if (overall >= 3) return 'background:#86C9CE;color:#1C3444;'
  return 'background:#D5E3E7;color:#1C3444;'
}

function createMarkerIcon(overall: number | null) {
  return L.divIcon({
    html: `<div style="${markerBase}${markerColor(overall)}width:32px;height:32px;border:2px solid #FFFFFF;font-size:14px">${formatRating(overall)}</div>`,
    className: '',
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16],
  })
}

const discoveredMarkerIcon = L.divIcon({
  html: `<div style="${markerBase}width:32px;height:32px;background:#FFFFFF;border:2px solid #22707A;color:#1C3444;font-size:18px">+</div>`,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
})

function MapController({
  activePlace,
  markerById,
}: {
  activePlace?: Place
  markerById: Map<string, L.Marker>
}) {
  const map = useMap()

  useEffect(() => {
    if (!activePlace) return
    const prefersReducedMotion =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    const target: [number, number] = [activePlace.coordinates.lat, activePlace.coordinates.lng]
    const zoom = Math.max(map.getZoom(), 14)
    const openPopup = () => markerById.get(activePlace.id)?.openPopup()

    if (prefersReducedMotion) {
      map.setView(target, zoom, { animate: false })
      openPopup()
    } else {
      map.once('moveend', openPopup)
      map.flyTo(target, zoom, { duration: 0.45 })
      const fallbackTimer = window.setTimeout(openPopup, 600)
      return () => {
        map.off('moveend', openPopup)
        window.clearTimeout(fallbackTimer)
      }
    }
  }, [activePlace, map, markerById])

  return null
}

/** Moves the map to the search results once typing pauses. Jumps rather than animates. */
function FitToSearch({ query, points }: { query: string; points: Array<[number, number]> }) {
  const map = useMap()
  const pointsKey = JSON.stringify(points)

  useEffect(() => {
    const targets = JSON.parse(pointsKey) as Array<[number, number]>
    if (query.trim().length < 2 || targets.length === 0) return
    const timer = window.setTimeout(() => {
      map.fitBounds(L.latLngBounds(targets), { padding: [40, 40], maxZoom: 14, animate: false })
    }, 400)
    return () => window.clearTimeout(timer)
  }, [map, pointsKey, query])

  return null
}

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event) {
      onClick(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

type ClickDiscovery = {
  lat: number
  lng: number
  loading: boolean
  places: MapboxPlace[]
  error: string
  outsideUnitedStates: boolean
}

export type MapPlace = Place & { computedRatings: ComputedRatings }

export default function PlaceMap({
  places,
  discoveredPlaces = [],
  searchQuery = '',
  activePlaceId,
  onActivatePlace,
}: {
  places: MapPlace[]
  discoveredPlaces?: MapboxPlace[]
  searchQuery?: string
  activePlaceId?: string
  onActivatePlace?: (placeId: string) => void
}) {
  const active = activePlaceId ? places.find((p) => p.id === activePlaceId) : undefined
  const iconById = useMemo(() => new Map(places.map((p) => [p.id, createMarkerIcon(p.computedRatings.overall)])), [places])
  const reviewedByName = useMemo(
    () => new Map(places.map((place) => [place.name.trim().toLowerCase(), place])),
    [places],
  )
  const markerById = useMemo(() => new Map<string, L.Marker>(), [])
  const discoveryController = useRef<AbortController | null>(null)
  const [clickDiscovery, setClickDiscovery] = useState<ClickDiscovery | null>(null)

  useEffect(() => () => discoveryController.current?.abort(), [])

  const discoverPlacesAt = useCallback(async (lat: number, lng: number) => {
    discoveryController.current?.abort()
    const controller = new AbortController()
    discoveryController.current = controller
    setClickDiscovery({ lat, lng, loading: true, places: [], error: '', outsideUnitedStates: false })

    try {
      const result = await reverseMapboxPlaces(lat, lng, controller.signal)
      if (!controller.signal.aborted) {
        setClickDiscovery({
          lat,
          lng,
          loading: false,
          places: result.places,
          error: result.places.length === 0 && !result.outsideUnitedStates
            ? 'No nearby places were found. Try clicking closer to a place label.'
            : '',
          outsideUnitedStates: result.outsideUnitedStates,
        })
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setClickDiscovery({
          lat,
          lng,
          loading: false,
          places: [],
          error: error instanceof Error ? error.message : 'Could not look up this location.',
          outsideUnitedStates: false,
        })
      }
    }
  }, [])

  return (
    <MapContainer
      center={[SAN_DIEGO_CENTER.lat, SAN_DIEGO_CENTER.lng]}
      zoom={11}
      scrollWheelZoom={false}
      className="h-full w-full"
    >
      {MAPBOX_TOKEN ? (
        <TileLayer
          attribution='&copy; <a href="https://www.mapbox.com/about/maps/">Mapbox</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={`https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/256/{z}/{x}/{y}@2x?access_token=${MAPBOX_TOKEN}`}
        />
      ) : (
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
      )}

      <MapController activePlace={active} markerById={markerById} />
      <FitToSearch
        query={searchQuery}
        points={
          places.length > 0
            ? places.map((p) => [p.coordinates.lat, p.coordinates.lng])
            : discoveredPlaces.map((p) => [p.lat, p.lng])
        }
      />
      <MapClickHandler onClick={discoverPlacesAt} />

      {clickDiscovery && (
        <Popup
          key={`${clickDiscovery.lat}-${clickDiscovery.lng}`}
          position={[clickDiscovery.lat, clickDiscovery.lng]}
          maxWidth={320}
        >
          <div className="w-64">
            <h3 className="text-base">
              {clickDiscovery.outsideUnitedStates ? 'Outside the United States' : 'Places near this point'}
            </h3>
            {clickDiscovery.loading ? (
              <p className="mt-2">Looking for places…</p>
            ) : clickDiscovery.outsideUnitedStates ? (
              <p className="mt-2">NeuroMaps only covers places in the U.S. for now.</p>
            ) : clickDiscovery.error ? (
              <p className="mt-2">{clickDiscovery.error}</p>
            ) : (
              <div className="mt-2 max-h-64 divide-y divide-ink-100 overflow-y-auto">
                {clickDiscovery.places.map((place) => {
                  const reviewedPlace = reviewedByName.get(place.name.trim().toLowerCase())
                  const params = new URLSearchParams({
                    source: 'mapbox',
                    name: place.name,
                    address: place.address,
                    lat: String(place.lat),
                    lng: String(place.lng),
                    category: place.categoryId,
                  })
                  const reviewUrl = reviewedPlace
                    ? `/add-review?place=${encodeURIComponent(reviewedPlace.slug)}`
                    : `/add-review?${params.toString()}`

                  return (
                    <div key={place.id} className="py-3">
                      <div className="font-semibold text-ink-900">{place.name}</div>
                      <div className="text-ink-600">{place.address}</div>
                      <Link to={reviewUrl} className="mt-1 inline-block font-semibold">
                        {reviewedPlace ? 'Add a review' : 'Write the first review'}
                      </Link>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </Popup>
      )}

      {places.map((p) => (
        <Marker
          key={p.id}
          ref={(marker) => {
            if (marker) markerById.set(p.id, marker)
            else markerById.delete(p.id)
          }}
          position={[p.coordinates.lat, p.coordinates.lng]}
          icon={iconById.get(p.id)}
          eventHandlers={{
            click: () => onActivatePlace?.(p.id),
          }}
        >
          <Popup>
            <div className="w-64">
              <h3 className="text-lg">{p.name}</h3>
              <div className="mt-1"><CategoryBadge categoryId={p.categoryId} /></div>
              <div className="mt-1">{p.address}</div>
              <RatingMeter value={p.computedRatings.overall} label="Overall" className="mt-4" />
              {p.shortDescription && <div className="mt-4">{p.shortDescription}</div>}
              <div className="mt-4 flex gap-2">
                <ButtonLink to={`/places/${p.slug}`} size="sm" className="!text-white">See all ratings</ButtonLink>
                <ButtonLink
                  to={`/add-review?place=${encodeURIComponent(p.slug)}`}
                  size="sm"
                  variant="outline"
                  className="!text-ink-900"
                >
                  Add a review
                </ButtonLink>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}

      {discoveredPlaces.map((place) => {
        const params = new URLSearchParams({
          source: 'mapbox',
          name: place.name,
          address: place.address,
          lat: String(place.lat),
          lng: String(place.lng),
          category: place.categoryId,
        })
        return (
          <Marker key={`mapbox-${place.id}`} position={[place.lat, place.lng]} icon={discoveredMarkerIcon}>
            <Popup>
              <div className="w-60">
                <h3 className="text-lg">{place.name}</h3>
                <div className="mt-1">{place.address}</div>
                <div className="mt-4">Nobody has reviewed this place yet.</div>
                <ButtonLink to={`/add-review?${params.toString()}`} size="sm" className="mt-4 !text-white">
                  Write the first review
                </ButtonLink>
              </div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}
