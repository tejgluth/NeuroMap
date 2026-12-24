import { Heart } from 'lucide-react'
import { Link, useSearchParams, useParams } from 'react-router-dom'

import CategoryBadge from '../components/places/CategoryBadge'
import ReviewCard from '../components/places/ReviewCard'
import SensoryProfile from '../components/places/SensoryProfile'
import Seo from '../components/seo/Seo'
import { Button, ButtonLink } from '../components/ui/Button'
import NarrowPage from '../components/ui/NarrowPage'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import { BackLink } from '../components/ui/PageHeader'
import Spinner from '../components/ui/Spinner'
import { RATING_DIMENSIONS } from '../data/ratings'
import { usePlace } from '../hooks/usePlaces'
import { useReviews, useDeleteReview, useReportReview, dbReviewToLegacy } from '../hooks/useReviews'
import { useFavorites } from '../hooks/useFavorites'
import { useAuth } from '../contexts/AuthContext'
import { cn } from '../lib/cn'
import { parseLocation } from '../lib/locations'
import { placeJsonLd, placeSeoDescription, placeSeoTitle, type PlaceSeoInput } from '../lib/placeSeo'

function PlanningList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null
  return (
    <div>
      <h3 className="text-lg">{title}</h3>
      <ul className="mt-2 list-disc space-y-2 pl-5 marker:text-ink-400">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  )
}

export default function PlacePage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const { place, loading: placeLoading } = usePlace(slug)
  const { rows, loading: reviewsLoading, refetch } = useReviews(place?.id)
  const { user } = useAuth()
  const { favoriteIds, toggling, toggle } = useFavorites()
  const { deleteReview } = useDeleteReview()
  const { report } = useReportReview()

  const isFavorite = place ? favoriteIds.has(place.id) : false
  const isToggling = place ? toggling === place.id : false

  if (placeLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!place) {
    return (
      <>
        <Seo title="Place not found" noindex />
        <NarrowPage title="Place not found" intro={<p>It may have been removed or renamed. Try searching for it on the map.</p>}>
          <ButtonLink to="/map">Go to the map</ButtonLink>
        </NarrowPage>
      </>
    )
  }

  const ratings = place.computedRatings
  const location = parseLocation(place.address)
  const seoInput: PlaceSeoInput = {
    slug: place.slug,
    name: place.name,
    categoryId: place.categoryId,
    address: place.address,
    lat: place.coordinates.lat,
    lng: place.coordinates.lng,
    shortDescription: place.shortDescription,
    sensoryOverview: place.sensoryOverview,
  }
  const addReviewUrl = `/add-review?place=${encodeURIComponent(place.slug)}`
  const reviewed = searchParams.get('reviewed') === '1'
  const hasStructuredRatings = Object.values(ratings).some((v) => typeof v === 'number' && Number.isFinite(v))
  const sensoryFriendlyHours = Array.from(new Set(
    rows
      .map((row) => row.sensory_friendly_hours?.trim())
      .filter((hours): hours is string => Boolean(hours)),
  ))

  const showPlanningInfo =
    Boolean(place.sensoryOverview) ||
    sensoryFriendlyHours.length > 0 ||
    Boolean(place.bestTimesToVisit?.length) ||
    Boolean(place.commonTriggers?.length) ||
    Boolean(place.helpfulAccommodations?.length) ||
    Boolean(place.parentTips?.length)

  async function handleDelete(reviewId: string) {
    await deleteReview(reviewId)
    refetch()
  }

  async function handleReport(reviewId: string, reason: string) {
    if (!user) return
    await report(reviewId, reason)
  }

  return (
    <Page>
      <Seo
        title={placeSeoTitle(seoInput)}
        description={placeSeoDescription(seoInput)}
        path={`/places/${place.slug}`}
        type="place"
        jsonLd={placeJsonLd(seoInput)}
      />

      {reviewed && (
        <Notice tone="success" className="mb-8">Thank you. Your review is published below.</Notice>
      )}

      <BackLink to="/map" label="Back to map" />

      <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-8">
        <div className="lg:col-span-7">
          <h1 className="text-2xl sm:text-3xl">{place.name}</h1>
          <div className="mt-4"><CategoryBadge categoryId={place.categoryId} /></div>
          <p className="mt-1">{place.address}</p>
          {place.shortDescription && <p className="mt-6 max-w-xl text-lg">{place.shortDescription}</p>}

          <div className="mt-8 flex flex-wrap gap-4">
            <ButtonLink to={addReviewUrl}>Add a review</ButtonLink>
            {user ? (
              <Button
                variant="outline"
                onClick={() => toggle(place.id)}
                disabled={isToggling}
                aria-pressed={isFavorite}
              >
                <Heart className={cn('h-4 w-4 text-brand-700', isFavorite && 'fill-brand-700')} aria-hidden="true" />
                {isFavorite ? 'Saved' : 'Save place'}
              </Button>
            ) : (
              <ButtonLink variant="outline" to={`/sign-in?returnTo=/places/${place.slug}`}>
                <Heart className="h-4 w-4 text-brand-700" aria-hidden="true" />
                Save place
              </ButtonLink>
            )}
          </div>

          {location && (
            <p className="mt-8">
              <Link to={`/states/${location.stateSlug}`}>More sensory-friendly places in {location.state}</Link>
            </p>
          )}
        </div>

        <section aria-labelledby="ratings-heading" className="rounded-lg bg-mist-50 p-6 sm:p-8 lg:col-span-5">
          <h2 id="ratings-heading" className="mb-6 text-xl">Ratings</h2>
          {hasStructuredRatings ? (
            <>
              <SensoryProfile ratings={ratings} />
              <details className="mt-4 text-sm">
                <summary className="cursor-pointer font-semibold text-brand-700">What each rating means</summary>
                <dl className="mt-4 space-y-4">
                  {RATING_DIMENSIONS.map((dim) => (
                    <div key={dim.key}>
                      <dt className="font-semibold text-ink-900">{dim.shortLabel}</dt>
                      <dd>{dim.description} {dim.scale}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            </>
          ) : (
            <p>No ratings yet. The first review will fill this in.</p>
          )}
        </section>
      </div>

      {showPlanningInfo && (
        <section aria-labelledby="planning-heading" className="mt-16 border-t border-ink-100 pt-12">
          <h2 id="planning-heading" className="text-2xl">What to expect</h2>
          {place.sensoryOverview && <p className="mt-4 max-w-2xl text-lg">{place.sensoryOverview}</p>}
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <PlanningList title="Best times to visit" items={place.bestTimesToVisit} />
            <PlanningList title="Sensory-friendly hours" items={sensoryFriendlyHours} />
            <PlanningList title="Common triggers" items={place.commonTriggers} />
            <PlanningList title="Helpful accommodations" items={place.helpfulAccommodations} />
            <PlanningList title="Tips from parents" items={place.parentTips} />
          </div>
        </section>
      )}

      <section aria-labelledby="reviews-heading" className="mt-16 border-t border-ink-100 pt-12">
        <h2 id="reviews-heading" className="text-2xl">Reviews from parents</h2>
        {reviewsLoading ? (
          <Spinner className="mt-8" />
        ) : rows.length === 0 ? (
          <div className="mt-4">
            <p>Nobody has reviewed {place.name} yet. If you have been, tell other families what it was like.</p>
            <ButtonLink to={addReviewUrl} variant="outline" className="mt-6">Write the first review</ButtonLink>
          </div>
        ) : (
          <div className="mt-4 max-w-3xl divide-y divide-ink-100">
            {rows.map((row) => (
              <ReviewCard
                key={row.id}
                review={dbReviewToLegacy(row)}
                currentUserId={user?.id}
                reviewUserId={row.user_id}
                onDelete={handleDelete}
                onReport={handleReport}
              />
            ))}
          </div>
        )}
      </section>
    </Page>
  )
}
