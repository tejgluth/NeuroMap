import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'

import CategoryBadge from '../components/places/CategoryBadge'
import RatingRadioGroup from '../components/reviews/RatingRadioGroup'
import AddressAutocomplete from '../components/ui/AddressAutocomplete'
import PlaceAutocomplete from '../components/ui/PlaceAutocomplete'
import { Button, ButtonLink } from '../components/ui/Button'
import Choice from '../components/ui/Choice'
import Field, { FieldError } from '../components/ui/Field'
import Notice from '../components/ui/Notice'
import Page from '../components/ui/Page'
import PageHeader from '../components/ui/PageHeader'
import { controlClass, textareaClass } from '../components/ui/controlClass'
import { CATEGORIES } from '../data/categories'
import { RATING_DIMENSIONS } from '../data/ratings'
import { TAGS } from '../data/tags'
import { geocodeAddress, slugify, type AddressSuggestion } from '../lib/geocoding'
import { usePlaces, useSubmitPlace } from '../hooks/usePlaces'
import { useSubmitReview } from '../hooks/useReviews'
import { useAuth } from '../contexts/AuthContext'
import type { CategoryId, ChildAgeRange, ComputedRatings, Review, TagId, VisitTime } from '../types'
import type { PlaceInsert, ReviewInsert } from '../lib/database.types'
import type { MapboxPlace } from '../lib/mapboxSearch'

const DEFAULT_RATINGS: ComputedRatings = {
  noise: 3,
  crowdedness: 3,
  staffHospitality: 3,
  lighting: 3,
  parking: 3,
  navigation: 3,
  nonElevatorAccess: 3,
  elevatorSensory: 3,
  overall: 3,
}

const VISIT_TIMES: VisitTime[] = ['Morning', 'Midday', 'Afternoon', 'Evening']
const AGE_RANGES: ChildAgeRange[] = ['0–3', '4–7', '8–12', '13–17', '18+']

type ReviewMode = 'listed' | 'unlisted'

function isNonEmpty(text: string) {
  return text.trim().length > 0
}

function validateReview(input: {
  mode: ReviewMode
  placeSlug: string
  placeExists: boolean
  customPlaceName: string
  customAddress: string
  customCategory: CategoryId | ''
  visitTime: VisitTime | ''
  recommend: Review['recommendForSensorySensitiveFamilies'] | ''
  sensoryFriendlyHours: string
  hasSensoryFriendlyHours: boolean
  text: string
}) {
  const errors: Record<string, string> = {}

  if (input.mode === 'listed') {
    if (!input.placeSlug || !input.placeExists) errors.placeId = 'Please choose a place.'
  } else {
    if (!isNonEmpty(input.customPlaceName)) errors.customPlaceName = 'Please enter the place name.'
    if (!input.customCategory) errors.customCategory = 'Please choose a category.'
    if (!isNonEmpty(input.customAddress)) errors.customAddress = 'Please enter the specific address.'
  }

  if (!input.visitTime) errors.visitTime = 'Please choose a visit time.'
  if (!input.recommend) errors.recommend = 'Please choose yes or no.'
  if (input.hasSensoryFriendlyHours && input.sensoryFriendlyHours.trim().length < 3) {
    errors.sensoryFriendlyHours = 'Please add the day and time for the sensory-friendly hours.'
  }
  if (input.text.trim().length < 20) errors.text = 'Please write at least 20 characters.'
  return errors
}

/** One step of the form. The parent's dividers separate steps; spacing inside is fixed here. */
function FormSection({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="py-10 first:pt-0">
      <h2 className="text-xl">{title}</h2>
      {hint && <p className="mt-2">{hint}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

export default function AddReviewPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const placeSlug = searchParams.get('place') || ''

  const { places: dbPlaces, loading: placesLoading } = usePlaces()
  const { submit, loading: submittingReview } = useSubmitReview()
  const { submit: submitPlace, loading: submittingPlace } = useSubmitPlace()
  const submitting = submittingReview || submittingPlace
  const { user, profile, loading: authLoading } = useAuth()
  const signInUrl = `/sign-in?returnTo=${encodeURIComponent('/add-review' + (placeSlug ? `?place=${placeSlug}` : ''))}`

  const [reviewMode, setReviewMode] = useState<ReviewMode>(() => searchParams.get('source') === 'mapbox' ? 'unlisted' : 'listed')
  const [customPlaceLocked, setCustomPlaceLocked] = useState(() => searchParams.get('source') === 'mapbox')
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [visitTime, setVisitTime] = useState<VisitTime | ''>('')
  const [childAgeRange, setChildAgeRange] = useState<ChildAgeRange | ''>('')
  const [recommend, setRecommend] = useState<Review['recommendForSensorySensitiveFamilies'] | ''>('')
  const [tags, setTags] = useState<TagId[]>([])
  const [sensoryFriendlyHours, setSensoryFriendlyHours] = useState('')
  const [text, setText] = useState('')
  const [ratings, setRatings] = useState<ComputedRatings>({ ...DEFAULT_RATINGS })
  const [customPlaceName, setCustomPlaceName] = useState(() => searchParams.get('name') ?? '')
  const [customAddress, setCustomAddress] = useState(() => searchParams.get('address') ?? '')
  const [customAddressCoords, setCustomAddressCoords] = useState<{ lat: number; lng: number } | null>(() => {
    const lat = Number(searchParams.get('lat'))
    const lng = Number(searchParams.get('lng'))
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null
  })
  const [customCategory, setCustomCategory] = useState<CategoryId | ''>(() => {
    const category = searchParams.get('category')
    return CATEGORIES.some((item) => item.id === category) ? category as CategoryId : ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)

  const selectedPlace = useMemo(
    () => dbPlaces.find((p) => p.slug === placeSlug) ?? null,
    [dbPlaces, placeSlug],
  )

  const canSubmit =
    reviewMode === 'listed'
      ? Boolean(placeSlug)
      : isNonEmpty(customPlaceName) && Boolean(customCategory) && isNonEmpty(customAddress)

  function switchMode(nextMode: ReviewMode) {
    setReviewMode(nextMode)
    setErrors({})
    setSubmitError(null)
    if (nextMode === 'unlisted') {
      if (reviewMode !== 'unlisted') setCustomPlaceLocked(false)
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          params.delete('place')
          return params
        },
        { replace: true },
      )
    }
  }

  function selectListedPlace(slug: string) {
    setReviewMode('listed')
    setCustomPlaceLocked(false)
    setSearchParams({ place: slug }, { replace: true })
    setErrors((current) => ({ ...current, placeId: '' }))
  }

  function selectMapboxPlace(place: MapboxPlace) {
    setReviewMode('unlisted')
    setCustomPlaceLocked(true)
    setCustomPlaceName(place.name)
    setCustomAddress(place.address)
    setCustomAddressCoords({ lat: place.lat, lng: place.lng })
    setCustomCategory(place.categoryId)
    setSearchParams({}, { replace: true })
    setErrors((current) => ({
      ...current,
      placeId: '',
      customPlaceName: '',
      customAddress: '',
      customCategory: '',
    }))
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setSubmitError(null)

    const nextErrors = validateReview({
      mode: reviewMode,
      placeSlug,
      placeExists: Boolean(selectedPlace),
      customPlaceName,
      customAddress,
      customCategory,
      visitTime,
      recommend,
      sensoryFriendlyHours,
      hasSensoryFriendlyHours: tags.includes('sensory_friendly_hours'),
      text,
    })
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    if (!user) { setSubmitError('Please sign in to post a review.'); return }

    const resolvedName = isNonEmpty(displayName)
      ? displayName.trim()
      : (profile?.display_name ?? 'Anonymous')

    const ratingFields = {
      rating_overall: ratings.overall,
      rating_noise: ratings.noise,
      rating_crowdedness: ratings.crowdedness,
      rating_staff_hospitality: ratings.staffHospitality,
      rating_lighting: ratings.lighting,
      rating_parking: ratings.parking,
      rating_navigation: ratings.navigation,
      // Keep using the legacy database slot for the replacement access factor.
      rating_elevators: ratings.nonElevatorAccess,
      // Keep using the legacy database slot until the backend column can be renamed safely.
      rating_stairs: ratings.elevatorSensory,
    }

    try {
      if (reviewMode === 'listed') {
        if (!selectedPlace) { setSubmitError('Place not found. Please try again.'); return }

        const payload: Omit<ReviewInsert, 'user_id'> = {
          place_id: selectedPlace.id,
          display_name: resolvedName,
          review_text: text.trim(),
          visit_time: visitTime as VisitTime,
          child_age_range: childAgeRange ? (childAgeRange as ChildAgeRange) : null,
          recommend: recommend ? (recommend as Review['recommendForSensorySensitiveFamilies']) : null,
          tags: tags.length > 0 ? tags : null,
          sensory_friendly_hours: tags.includes('sensory_friendly_hours')
            ? sensoryFriendlyHours.trim()
            : null,
          ...ratingFields,
        }

        const { error } = await submit(payload)
        if (error) { setSubmitError(`Could not save your review. ${error}`); return }

        navigate(`/places/${selectedPlace.slug}?reviewed=1`, { replace: true })
        return
      }

      const { lat, lng } = customAddressCoords ?? (await geocodeAddress(customAddress.trim()))

      const placePayload: PlaceInsert = {
        name: customPlaceName.trim(),
        slug: slugify(customPlaceName.trim()),
        category_id: customCategory as CategoryId,
        address: customAddress.trim(),
        lat,
        lng,
      }

      const { id: newPlaceId, error: placeError } = await submitPlace(placePayload)
      if (placeError || !newPlaceId) {
        setSubmitError(`Could not save this place. ${placeError ?? 'Unknown error'}`)
        return
      }

      const reviewPayload: Omit<ReviewInsert, 'user_id'> = {
        place_id: newPlaceId,
        display_name: resolvedName,
        review_text: text.trim(),
        visit_time: visitTime as VisitTime,
        child_age_range: childAgeRange ? (childAgeRange as ChildAgeRange) : null,
        recommend: recommend ? (recommend as Review['recommendForSensorySensitiveFamilies']) : null,
        tags: tags.length > 0 ? tags : null,
        sensory_friendly_hours: tags.includes('sensory_friendly_hours')
          ? sensoryFriendlyHours.trim()
          : null,
        ...ratingFields,
      }

      const { error: reviewError } = await submit(reviewPayload)
      if (reviewError) { setSubmitError(`Could not save your review. ${reviewError}`); return }

      navigate(`/places/${placePayload.slug}?reviewed=1`, { replace: true })
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error'
      setSubmitError(`Could not save your review. ${message}`)
    }
  }

  return (
    <Page>
      <PageHeader title="Add a review">
        <p>Describe what the place felt like. Details like the time of day and what helped are the most useful.</p>
        {!user && !authLoading && (
          <p className="mt-4 text-base">
            <Link to={signInUrl} className="font-semibold">Sign in</Link> before you start. You need an account to post,
            and answers aren’t kept when you leave this page.
          </p>
        )}
      </PageHeader>

      <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-8">
        <form className="divide-y divide-ink-100 lg:col-span-8" onSubmit={handleSubmit}>
          <FormSection title="Which place?">
            <div role="radiogroup" aria-label="Is the place on NeuroMaps?" className="flex flex-wrap gap-2">
              <Choice type="radio" name="review-mode" checked={reviewMode === 'listed'} onChange={() => switchMode('listed')}>
                Search for it
              </Choice>
              <Choice type="radio" name="review-mode" checked={reviewMode === 'unlisted'} onChange={() => switchMode('unlisted')}>
                Enter it myself
              </Choice>
            </div>

            {reviewMode === 'listed' ? (
              <Field
                label="Place"
                className="mt-6"
                hint="New places from the search are added to the map with your review."
                error={errors.placeId}
              >
                <PlaceAutocomplete
                  places={dbPlaces}
                  selectedPlace={selectedPlace}
                  loading={placesLoading}
                  onSelectListed={(place) => selectListedPlace(place.slug)}
                  onSelectMapbox={selectMapboxPlace}
                />
              </Field>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <Field
                  label="Place name"
                  hint={customPlaceLocked ? 'Filled in from the map.' : undefined}
                  error={errors.customPlaceName}
                >
                  <input
                    value={customPlaceName}
                    onChange={(e) => {
                      if (!customPlaceLocked) setCustomPlaceName(e.target.value)
                    }}
                    readOnly={customPlaceLocked}
                    className={controlClass}
                  />
                </Field>
                <Field label="Category" error={errors.customCategory}>
                  <select
                    value={customCategory}
                    onChange={(e) => setCustomCategory(e.target.value as CategoryId | '')}
                    className={controlClass}
                  >
                    <option value="">Choose a category</option>
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </Field>
                <Field
                  label="Address"
                  className="sm:col-span-2"
                  hint={customPlaceLocked ? 'Filled in from the map.' : 'Start typing, then choose a suggestion.'}
                  error={errors.customAddress}
                >
                  {customPlaceLocked ? (
                    <input value={customAddress} readOnly className={controlClass} />
                  ) : (
                    <AddressAutocomplete
                      value={customAddress}
                      onChange={(next) => {
                        setCustomAddress(next)
                        setCustomAddressCoords(null)
                      }}
                      onSelect={(suggestion: AddressSuggestion) => {
                        setCustomAddress(suggestion.placeName)
                        setCustomAddressCoords({ lat: suggestion.lat, lng: suggestion.lng })
                      }}
                      className={controlClass}
                    />
                  )}
                </Field>
              </div>
            )}
          </FormSection>

          <FormSection title="Your visit">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Time of day" error={errors.visitTime}>
                <select
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value as VisitTime | '')}
                  className={controlClass}
                >
                  <option value="">Choose a time</option>
                  {VISIT_TIMES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Child’s age" optional>
                <select
                  value={childAgeRange}
                  onChange={(e) => setChildAgeRange(e.target.value as ChildAgeRange | '')}
                  className={controlClass}
                >
                  <option value="">Prefer not to say</option>
                  {AGE_RANGES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Ratings"
            hint="5 is calm and easy, 1 is difficult. Choose N/A if something didn’t apply or you didn’t notice."
          >
            <div className="space-y-8">
              {RATING_DIMENSIONS.map((dim) => (
                <RatingRadioGroup
                  key={dim.key}
                  name={dim.key}
                  label={dim.label}
                  description={dim.description}
                  scale={dim.scale}
                  value={ratings[dim.key]}
                  onChange={(v) => setRatings((r) => ({ ...r, [dim.key]: v }))}
                />
              ))}
            </div>
          </FormSection>

          <FormSection title="Your review" hint="What went well? What was hard? Any tips on timing, seating or staff?">
            <Field label="Review" error={errors.text} hint={`${text.length} of 4000 characters. At least 20 needed.`}>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={7}
                maxLength={4000}
                placeholder="We went at opening and it was calm. Music got louder around 10am. Staff were kind when we asked to sit away from the speakers."
                className={textareaClass}
              />
            </Field>

            <fieldset className="mt-8">
              <legend className="font-semibold text-ink-900">
                Would you recommend it to families with sensory needs?
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(['yes', 'no'] as const).map((val) => (
                  <Choice
                    key={val}
                    type="radio"
                    name="recommend"
                    value={val}
                    checked={recommend === val}
                    onChange={() => setRecommend(val)}
                  >
                    {val === 'yes' ? 'Yes' : 'No'}
                  </Choice>
                ))}
              </div>
              <FieldError className="mt-2">{errors.recommend}</FieldError>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="font-semibold text-ink-900">
                Tags <span className="font-normal text-ink-600">(optional)</span>
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {TAGS.map((tag) => {
                  const checked = tags.includes(tag.id)
                  return (
                    <Choice
                      key={tag.id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setTags((curr) =>
                          checked ? curr.filter((id) => id !== tag.id) : [...curr, tag.id],
                        )
                        if (tag.id === 'sensory_friendly_hours' && checked) {
                          setSensoryFriendlyHours('')
                          setErrors((current) => ({ ...current, sensoryFriendlyHours: '' }))
                        }
                      }}
                    >
                      {tag.label}
                    </Choice>
                  )
                })}
              </div>
            </fieldset>

            {tags.includes('sensory_friendly_hours') && (
              <Field
                label="When are the sensory-friendly hours?"
                className="mt-6"
                hint="A regular day and time, or a specific date."
                error={errors.sensoryFriendlyHours}
              >
                <input
                  value={sensoryFriendlyHours}
                  onChange={(event) => {
                    setSensoryFriendlyHours(event.target.value)
                    setErrors((current) => ({ ...current, sensoryFriendlyHours: '' }))
                  }}
                  maxLength={500}
                  placeholder="Sundays, 9–10am before general opening"
                  className={controlClass}
                />
              </Field>
            )}

            <Field
              label="Name to show"
              optional
              className="mt-8 sm:max-w-sm"
              hint={user ? 'Leave blank to use your display name.' : 'Leave blank to post as Anonymous.'}
            >
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={profile?.display_name ?? 'Anonymous'}
                maxLength={80}
                className={controlClass}
              />
            </Field>
          </FormSection>

          <div className="pt-10">
            {submitError && <Notice tone="error" className="mb-6">{submitError}</Notice>}
            {Object.values(errors).some(Boolean) && (
              <Notice tone="error" className="mb-6">Some answers are missing. Check the messages in red above.</Notice>
            )}
            {!user ? (
              <ButtonLink to={signInUrl}>Sign in to post</ButtonLink>
            ) : (
              <Button type="submit" disabled={!canSubmit || submitting}>
                {submitting ? 'Posting…' : reviewMode === 'listed' ? 'Post review' : 'Add place and post review'}
              </Button>
            )}
          </div>
        </form>

        <aside className="order-first rounded-lg bg-mist-50 p-6 lg:sticky lg:top-24 lg:order-none lg:col-span-4">
          <h2 className="text-lg">You’re reviewing</h2>
          {reviewMode === 'listed' ? (
            selectedPlace ? (
              <div className="mt-4 space-y-1">
                <Link to={`/places/${selectedPlace.slug}`} className="font-semibold">{selectedPlace.name}</Link>
                <p>{selectedPlace.address}</p>
                <CategoryBadge categoryId={selectedPlace.categoryId} />
              </div>
            ) : (
              <p className="mt-2">{placesLoading ? 'Loading places…' : 'No place chosen yet.'}</p>
            )
          ) : isNonEmpty(customPlaceName) || customCategory ? (
            <div className="mt-4 space-y-1">
              <p className="font-semibold text-ink-900">{isNonEmpty(customPlaceName) ? customPlaceName : 'Unnamed place'}</p>
              {isNonEmpty(customAddress) && <p>{customAddress}</p>}
              {customCategory && <CategoryBadge categoryId={customCategory} />}
              <p className="pt-2 text-sm">This place will be added to the map with your review.</p>
            </div>
          ) : (
            <p className="mt-2">No place entered yet.</p>
          )}
        </aside>
      </div>
    </Page>
  )
}
