import { useState } from 'react'

import type { Review } from '../../types'
import { TAG_BY_ID } from '../../data/tags'
import { Button } from '../ui/Button'
import Field from '../ui/Field'
import RatingMeter from '../ui/RatingMeter'
import { controlClass } from '../ui/controlClass'
import { formatDate } from '../../lib/time'

const REPORT_REASONS = [
  'Inaccurate information',
  'Spam',
  'Offensive language',
  'Other',
] as const

type ReviewCardProps = {
  review: Review
  currentUserId?: string | null
  reviewUserId?: string | null
  onDelete?: (reviewId: string) => Promise<void>
  onReport?: (reviewId: string, reason: string) => Promise<void>
}

export default function ReviewCard({
  review,
  currentUserId,
  reviewUserId,
  onDelete,
  onReport,
}: ReviewCardProps) {
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [isReporting, setIsReporting] = useState(false)
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0])
  const [reporting, setReporting] = useState(false)
  const [reportDone, setReportDone] = useState(false)

  const isOwn = Boolean(currentUserId && reviewUserId && currentUserId === reviewUserId)
  const canReport = Boolean(currentUserId && !isOwn && onReport)

  const recommend =
    review.recommendForSensorySensitiveFamilies === 'yes'
      ? 'yes'
      : review.recommendForSensorySensitiveFamilies === 'no'
        ? 'no'
        : null

  const meta: string[] = []
  if (review.createdAt) {
    const formatted = formatDate(review.createdAt)
    if (formatted) meta.push(formatted)
  }
  if (review.visitTime) meta.push(`${review.visitTime.toLowerCase()} visit`)
  if (review.childAgeRange) meta.push(`child aged ${review.childAgeRange}`)

  const overall = typeof review.ratings?.overall === 'number' ? review.ratings.overall : null
  const noise = typeof review.ratings?.noise === 'number' ? review.ratings.noise : null
  const showRatings = overall !== null || noise !== null

  async function handleDelete() {
    if (!onDelete) return
    setDeleting(true)
    await onDelete(review.id)
    setDeleting(false)
    setIsConfirmingDelete(false)
  }

  async function handleReport(e: React.FormEvent) {
    e.preventDefault()
    if (!onReport) return
    setReporting(true)
    await onReport(review.id, reportReason)
    setReporting(false)
    setReportDone(true)
    setIsReporting(false)
  }

  const tagLabels = review.tags?.map((tag) => TAG_BY_ID[tag]?.label ?? tag) ?? []

  return (
    <article className="py-8">
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h3 className="text-lg">{review.displayName || 'Anonymous'}</h3>
        {recommend && (
          <span className={recommend === 'yes' ? 'font-semibold text-brand-700' : 'font-semibold text-ink-900'}>
            {recommend === 'yes' ? 'Recommends it' : 'Doesn’t recommend it'}
          </span>
        )}
      </div>
      {meta.length > 0 && <p className="mt-1 text-sm text-ink-600">{meta.join(', ')}</p>}

      <p className="mt-4 whitespace-pre-line">{review.text}</p>

      {showRatings && (
        <div className="mt-6 max-w-xs space-y-3 text-sm">
          <RatingMeter value={overall} label="Overall" />
          <RatingMeter value={noise} label="Noise" />
        </div>
      )}

      {(review.sensoryFriendlyHours || tagLabels.length > 0) && (
        <dl className="mt-6 space-y-2 text-sm">
          {review.sensoryFriendlyHours && (
            <div>
              <dt className="inline font-semibold text-ink-900">Sensory-friendly hours: </dt>
              <dd className="inline">{review.sensoryFriendlyHours}</dd>
            </div>
          )}
          {tagLabels.length > 0 && (
            <div>
              <dt className="inline font-semibold text-ink-900">Tagged: </dt>
              <dd className="inline">{tagLabels.join(', ').toLowerCase()}</dd>
            </div>
          )}
        </dl>
      )}

      {isOwn && onDelete && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {isConfirmingDelete ? (
            <>
              <Button variant="danger" size="sm" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting…' : 'Delete review'}
              </Button>
              <Button variant="outline" size="sm" onClick={() => setIsConfirmingDelete(false)}>Keep it</Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setIsConfirmingDelete(true)}>Delete</Button>
          )}
        </div>
      )}

      {canReport && (
        <div className="mt-4 text-sm">
          {reportDone ? (
            <p role="status">Reported. Thank you.</p>
          ) : isReporting ? (
            <form onSubmit={handleReport} className="max-w-sm">
              <Field label="Why are you reporting this review?">
                <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} className={controlClass}>
                  {REPORT_REASONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <div className="mt-4 flex gap-2">
                <Button type="submit" size="sm" disabled={reporting}>{reporting ? 'Sending…' : 'Send report'}</Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setIsReporting(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <button type="button" onClick={() => setIsReporting(true)} className="text-ink-600 hover:underline">
              Report this review
            </button>
          )}
        </div>
      )}
    </article>
  )
}
