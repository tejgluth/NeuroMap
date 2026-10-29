import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useFavorites, useMyFavoritePlaces, useMyReviews } from '../../hooks/useFavorites'
import { useDeleteReview, useRenameReviewPlace, useUpdateReview } from '../../hooks/useReviews'
import { Button, ButtonLink } from '../../components/ui/Button'
import Choice from '../../components/ui/Choice'
import Field from '../../components/ui/Field'
import Notice from '../../components/ui/Notice'
import Page from '../../components/ui/Page'
import Spinner from '../../components/ui/Spinner'
import { controlClass, textareaClass } from '../../components/ui/controlClass'
import { cn } from '../../lib/cn'
import { formatDate } from '../../lib/time'
import RatingRadioGroup from '../../components/reviews/RatingRadioGroup'
import { TAGS } from '../../data/tags'
import type { TagId, VisitTime, YesNo } from '../../types'

type Tab = 'profile' | 'reviews' | 'favorites'

const VISIT_TIMES: VisitTime[] = ['Morning', 'Midday', 'Afternoon', 'Evening']

function SettingsSection({ title, description, children }: React.PropsWithChildren<{ title: string; description?: string }>) {
  return (
    <section className="py-10 first:pt-0 last:pb-0">
      <h2 className="text-xl">{title}</h2>
      {description && <p className="mt-2">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

function EmptyList({ title, children }: React.PropsWithChildren<{ title: string }>) {
  return (
    <div>
      <h2 className="text-xl">{title}</h2>
      <p className="mt-2">{children}</p>
      <ButtonLink to="/map" variant="outline" className="mt-6">Find a place</ButtonLink>
    </div>
  )
}

function ProfileTab() {
  const { user, profile, updateProfile, updateEmail, deleteAccount } = useAuth()
  const navigate = useNavigate()

  // Display name form
  const [displayName, setDisplayName] = useState(profile?.display_name ?? '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  // Email change form
  const [newEmail, setNewEmail] = useState('')
  const [emailSaving, setEmailSaving] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)

  // Delete account
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleteInput, setDeleteInput] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!displayName.trim()) { setProfileError('Display name cannot be empty.'); return }
    setProfileError(null)
    setSaving(true)
    const { error } = await updateProfile(displayName)
    setSaving(false)
    if (error) {
      setProfileError(error)
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  async function handleEmailChange(e: React.FormEvent) {
    e.preventDefault()
    setEmailError(null)
    setEmailSaving(true)
    const { error } = await updateEmail(newEmail)
    setEmailSaving(false)
    if (error) {
      setEmailError(error)
    } else {
      setEmailSent(true)
      setNewEmail('')
    }
  }

  async function handleDeleteAccount() {
    setDeleteError(null)
    setDeleting(true)
    const { error } = await deleteAccount()
    setDeleting(false)
    if (error) {
      setDeleteError(error)
    } else {
      navigate('/', { replace: true })
    }
  }

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    : null

  return (
    <div className="divide-y divide-ink-100">
      <SettingsSection title="Profile" description={memberSince ? `Member since ${memberSince}.` : undefined}>
        {profileError && <Notice tone="error" className="mb-6">{profileError}</Notice>}
        {saved && <Notice tone="success" className="mb-6">Changes saved.</Notice>}
        <form onSubmit={handleSave} className="space-y-6">
          <Field label="Display name" hint="Shown on reviews you write.">
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
              className={controlClass}
            />
          </Field>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
        </form>
      </SettingsSection>

      <SettingsSection
        title="Email"
        description={`Your email is ${user?.email ?? 'not set'}. To change it, we'll send a link to the new address. Nothing changes until you open that link.`}
      >
        {emailError && <Notice tone="error" className="mb-6">{emailError}</Notice>}
        {emailSent && (
          <Notice tone="success" className="mb-6">
            Confirmation sent. Open the link in your new inbox, and look in your spam folder if you don't see it.
          </Notice>
        )}
        <form onSubmit={handleEmailChange} className="space-y-6">
          <Field label="New email">
            <input
              type="email"
              autoComplete="email"
              required
              value={newEmail}
              onChange={(e) => { setNewEmail(e.target.value); setEmailSent(false) }}
              className={controlClass}
            />
          </Field>
          <Button type="submit" disabled={emailSaving || !newEmail}>
            {emailSaving ? 'Sending…' : 'Send confirmation'}
          </Button>
        </form>
      </SettingsSection>

      <SettingsSection
        title="Delete account"
        description="This permanently deletes your account, reviews and saved places. It can't be undone."
      >
        {deleteError && <Notice tone="error" className="mb-6">{deleteError}</Notice>}
        {!deleteConfirm ? (
          <Button type="button" variant="outline" onClick={() => setDeleteConfirm(true)} className="text-red-700">
            Delete my account
          </Button>
        ) : (
          <div className="space-y-6">
            <Field label="Type DELETE to confirm">
              <input
                type="text"
                value={deleteInput}
                onChange={(e) => setDeleteInput(e.target.value)}
                className={controlClass}
              />
            </Field>
            <div className="flex flex-wrap gap-4">
              <Button
                type="button"
                variant="danger"
                onClick={handleDeleteAccount}
                disabled={deleting || deleteInput !== 'DELETE'}
              >
                {deleting ? 'Deleting…' : 'Delete my account'}
              </Button>
              <Button type="button" variant="outline" onClick={() => { setDeleteConfirm(false); setDeleteInput('') }}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </SettingsSection>
    </div>
  )
}

function ReviewsTab() {
  const { reviews, loading, refetch } = useMyReviews()
  const { deleteReview } = useDeleteReview()
  const { updateReview, loading: updating } = useUpdateReview()
  const { renameReviewPlace, loading: renamingPlace } = useRenameReviewPlace()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editPlaceName, setEditPlaceName] = useState('')
  const [editText, setEditText] = useState('')
  const [editOverall, setEditOverall] = useState<number | null>(3)
  const [editSensoryFriendlyHours, setEditSensoryFriendlyHours] = useState('')
  const [editVisitTime, setEditVisitTime] = useState<VisitTime | ''>('')
  const [editRecommend, setEditRecommend] = useState<YesNo | ''>('')
  const [editTags, setEditTags] = useState<TagId[]>([])
  const [editError, setEditError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)

  type MyReview = (typeof reviews)[number]

  function startEdit(review: MyReview) {
    setConfirmId(null)
    setSavedId(null)
    setEditError(null)
    setActionError(null)
    setEditingId(review.id)
    setEditPlaceName(review.place_name)
    setEditText(review.review_text)
    setEditOverall(review.rating_overall)
    setEditSensoryFriendlyHours(review.sensory_friendly_hours ?? '')
    setEditVisitTime(review.visit_time ?? '')
    setEditRecommend(review.recommend ?? '')
    setEditTags(review.tags ?? [])
  }

  function cancelEdit() {
    setEditingId(null)
    setEditError(null)
  }

  function toggleEditTag(tagId: TagId) {
    setEditTags((current) =>
      current.includes(tagId)
        ? current.filter((id) => id !== tagId)
        : [...current, tagId],
    )
    if (tagId === 'sensory_friendly_hours' && editTags.includes(tagId)) {
      setEditSensoryFriendlyHours('')
    }
  }

  async function handleSaveEdit(reviewId: string) {
    const review = reviews.find((item) => item.id === reviewId)
    const trimmedText = editText.trim()
    const trimmedPlaceName = editPlaceName.trim()

    if (review?.place_can_edit_name && trimmedPlaceName.length < 2) {
      setEditError('Please enter a valid place name.')
      return
    }

    if (trimmedText.length < 20) {
      setEditError('Please write at least 20 characters.')
      return
    }

    if (
      editTags.includes('sensory_friendly_hours')
      && editSensoryFriendlyHours.trim().length < 3
    ) {
      setEditError('Please add the day and time for the sensory-friendly hours.')
      return
    }

    setEditError(null)
    const { error } = await updateReview(reviewId, {
      review_text: trimmedText,
      rating_overall: editOverall,
      sensory_friendly_hours: editTags.includes('sensory_friendly_hours')
        ? editSensoryFriendlyHours.trim()
        : null,
      visit_time: editVisitTime || null,
      recommend: editRecommend || null,
      tags: editTags.length > 0 ? editTags : null,
    })

    if (error) {
      setEditError(`Could not update your review. ${error}`)
      return
    }

    if (review?.place_can_edit_name && trimmedPlaceName !== review.place_name) {
      const { error: placeError } = await renameReviewPlace(reviewId, trimmedPlaceName)
      if (placeError) {
        setEditError(`Could not rename this place. ${placeError}`)
        return
      }
    }

    await refetch()
    setEditingId(null)
    setSavedId(reviewId)
    window.setTimeout(() => setSavedId(null), 3000)
  }

  async function handleDelete(id: string) {
    setActionError(null)
    setDeletingId(id)
    const { error } = await deleteReview(id)
    setDeletingId(null)
    if (error) {
      setActionError(error)
      return
    }
    setConfirmId(null)
    await refetch()
  }

  if (loading) return <Spinner />

  if (reviews.length === 0) {
    return <EmptyList title="No reviews yet">Reviews you write will show up here, where you can edit or delete them.</EmptyList>
  }

  return (
    <div>
      {actionError && <Notice tone="error" className="mb-6">{actionError}</Notice>}
      <ul className="divide-y divide-ink-100">
        {reviews.map((r) => (
          <li key={r.id} className="py-8 first:pt-0 last:pb-0">
            <h2 className="text-lg"><Link to={`/places/${r.place_slug}`}>{r.place_name}</Link></h2>
            {editingId === r.id ? (
              <div className="mt-6 space-y-8">
                {editError && <Notice tone="error">{editError}</Notice>}

                {r.place_can_edit_name && (
                  <Field label="Place name" hint="You added this place, so you can rename it.">
                    <input
                      value={editPlaceName}
                      onChange={(event) => setEditPlaceName(event.target.value)}
                      maxLength={120}
                      className={controlClass}
                    />
                  </Field>
                )}

                <RatingRadioGroup
                  name={`overall-${r.id}`}
                  label="Overall rating"
                  scale="5 is calm and easy, 1 is difficult."
                  value={editOverall}
                  onChange={setEditOverall}
                />

                <Field label="Time of day" className="sm:max-w-xs">
                  <select
                    value={editVisitTime}
                    onChange={(event) => setEditVisitTime(event.target.value as VisitTime | '')}
                    className={controlClass}
                  >
                    <option value="">Not specified</option>
                    {VISIT_TIMES.map((time) => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </Field>

                <fieldset>
                  <legend className="font-semibold text-ink-900">
                    Would you recommend it to families with sensory needs?
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(['yes', 'no'] as const).map((value) => (
                      <Choice
                        key={value}
                        type="radio"
                        name={`recommend-${r.id}`}
                        value={value}
                        checked={editRecommend === value}
                        onChange={() => setEditRecommend(value)}
                      >
                        {value === 'yes' ? 'Yes' : 'No'}
                      </Choice>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="font-semibold text-ink-900">Tags</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TAGS.map((tag) => (
                      <Choice
                        key={tag.id}
                        type="checkbox"
                        checked={editTags.includes(tag.id)}
                        onChange={() => toggleEditTag(tag.id)}
                      >
                        {tag.label}
                      </Choice>
                    ))}
                  </div>
                </fieldset>

                {editTags.includes('sensory_friendly_hours') && (
                  <Field label="When are the sensory-friendly hours?" hint="A regular day and time, or a specific date.">
                    <input
                      value={editSensoryFriendlyHours}
                      onChange={(event) => setEditSensoryFriendlyHours(event.target.value)}
                      maxLength={500}
                      placeholder="Saturdays, 8–9am"
                      className={controlClass}
                    />
                  </Field>
                )}

                <Field label="Review" hint={`${editText.length} of 4000 characters. At least 20 needed.`}>
                  <textarea
                    value={editText}
                    onChange={(event) => setEditText(event.target.value)}
                    maxLength={4000}
                    className={textareaClass}
                  />
                </Field>

                <div className="flex flex-wrap gap-4">
                  <Button type="button" disabled={updating || renamingPlace} onClick={() => handleSaveEdit(r.id)}>
                    {updating || renamingPlace ? 'Saving…' : 'Save changes'}
                  </Button>
                  <Button type="button" variant="outline" onClick={cancelEdit}>Cancel</Button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-ink-600">
                  {r.rating_overall != null && `Rated ${r.rating_overall} out of 5, `}
                  {formatDate(r.created_at)}
                </p>
                <p className="mt-3 line-clamp-3">{r.review_text}</p>
                {savedId === r.id && <p role="status" className="mt-3 font-semibold text-brand-700">Changes saved.</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  {confirmId === r.id ? (
                    <>
                      <Button variant="danger" size="sm" onClick={() => handleDelete(r.id)} disabled={deletingId === r.id}>
                        {deletingId === r.id ? 'Deleting…' : 'Delete review'}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setConfirmId(null)}>Keep it</Button>
                    </>
                  ) : (
                    <>
                      <Button variant="outline" size="sm" onClick={() => startEdit(r)}>Edit</Button>
                      <Button variant="outline" size="sm" onClick={() => setConfirmId(r.id)}>Delete</Button>
                    </>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function FavoritesTab() {
  const { places, loading } = useMyFavoritePlaces()
  const { toggle, toggling } = useFavorites()

  if (loading) return <Spinner />

  if (places.length === 0) {
    return <EmptyList title="No saved places yet">Choose “Save place” on any place to keep it here.</EmptyList>
  }

  return (
    <ul className="divide-y divide-ink-100">
      {places.map((p) => (
        <li key={p.place_id} className="flex items-start justify-between gap-4 py-6 first:pt-0 last:pb-0">
          <div className="min-w-0">
            <h2 className="text-lg"><Link to={`/places/${p.slug}`}>{p.name}</Link></h2>
            <p className="mt-1 text-sm text-ink-600">{p.address}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggle(p.place_id)}
            disabled={toggling === p.place_id}
            aria-label={`Remove ${p.name} from saved places`}
          >
            Remove
          </Button>
        </li>
      ))}
    </ul>
  )
}

export default function AccountPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('profile')
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/sign-in', { replace: true })
    }
  }, [authLoading, user, navigate])

  if (authLoading || !user) {
    return (
      <Page>
        <Spinner />
      </Page>
    )
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Settings' },
    { id: 'reviews', label: 'My reviews' },
    { id: 'favorites', label: 'Saved places' },
  ]

  async function handleSignOut() {
    setSigningOut(true)
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <Page>
      <div className="max-w-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="break-words text-2xl sm:text-3xl">{profile?.display_name || 'My account'}</h1>
            <p className="mt-2 break-words">{user.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut} disabled={signingOut}>
            {signingOut ? 'Signing out…' : 'Sign out'}
          </Button>
        </div>

        <div className="mb-10 mt-8 flex gap-6 border-b border-ink-200">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                '-mb-px h-11 border-b-2 text-ink-900',
                tab === id ? 'border-brand-700 font-semibold' : 'border-transparent hover:border-ink-200',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'profile' && <ProfileTab key={profile?.display_name} />}
        {tab === 'reviews' && <ReviewsTab />}
        {tab === 'favorites' && <FavoritesTab />}
      </div>
    </Page>
  )
}
