import { cn } from '../../lib/cn'
import { formatRating } from '../../lib/ratings'

/** One rated factor: label, five-step bar, score. Rows line up when stacked. */
export default function RatingMeter({
  value,
  label,
  className,
}: {
  value: number | null
  label: string
  className?: string
}) {
  const hasValue = typeof value === 'number' && Number.isFinite(value)
  const filled = hasValue ? Math.round(value) : 0

  return (
    <div
      role="img"
      aria-label={hasValue ? `${label}: ${formatRating(value)} out of 5` : `${label}: not rated yet`}
      className={cn('grid grid-cols-[minmax(0,1fr)_7.5rem_1rem] items-center gap-4', className)}
    >
      <span>{label}</span>
      <span className="grid grid-cols-5 gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <span key={step} className={cn('h-2 rounded-sm', step <= filled ? 'bg-brand-600' : 'bg-mist-200')} />
        ))}
      </span>
      <span className="text-right font-semibold tabular-nums text-ink-900">{formatRating(value)}</span>
    </div>
  )
}
