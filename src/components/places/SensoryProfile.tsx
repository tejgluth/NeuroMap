import { RATING_DIMENSIONS } from '../../data/ratings'
import type { ComputedRatings } from '../../types'
import RatingMeter from '../ui/RatingMeter'

/** All nine ratings for a place, in a fixed order so two places can be compared line by line. */
export default function SensoryProfile({ ratings }: { ratings: ComputedRatings }) {
  return (
    <div>
      <div className="space-y-3">
        {RATING_DIMENSIONS.map((dim) => (
          <RatingMeter
            key={dim.key}
            value={ratings[dim.key]}
            label={dim.shortLabel}
            className={dim.key === 'overall' ? 'mb-4 border-b border-ink-200 pb-4 font-semibold text-ink-900' : undefined}
          />
        ))}
      </div>
      <p className="mt-6 text-sm text-ink-600">5 is calm and easy. 1 is difficult.</p>
    </div>
  )
}
