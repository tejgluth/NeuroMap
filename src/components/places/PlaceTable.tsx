import { Link } from 'react-router-dom'

import { CATEGORY_BY_ID } from '../../data/categories'
import type { DbPlace } from '../../hooks/usePlaces'
import { formatRating } from '../../lib/ratings'
import type { RatingKey } from '../../types'

const COLUMNS: Array<{ key: RatingKey; label: string }> = [
  { key: 'overall', label: 'Overall' },
  { key: 'noise', label: 'Noise' },
  { key: 'crowdedness', label: 'Crowds' },
  { key: 'lighting', label: 'Lighting' },
]

/** Places as comparable rows. On phones only the overall score keeps its column. */
export default function PlaceTable({
  places,
  caption,
}: {
  places: DbPlace[]
  caption: string
}) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">{caption}. Ratings are from 1 to 5, and 5 is calm and easy.</caption>
      <thead>
        <tr className="border-b border-ink-900 text-sm text-ink-900">
          <th scope="col" className="pb-3 font-semibold">Place</th>
          {COLUMNS.map(({ key, label }) => (
            <th
              key={key}
              scope="col"
              className={`w-20 pb-3 text-right font-semibold sm:w-24 ${key === 'overall' ? '' : 'hidden md:table-cell'}`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {places.map((place) => {
          return (
            <tr key={place.id} className="border-b border-ink-100 align-top">
              <th scope="row" className="py-4 pr-4 font-normal">
                <Link to={`/places/${place.slug}`} className="font-semibold">{place.name}</Link>
                <span className="mt-1 block text-sm text-ink-600">
                  {CATEGORY_BY_ID[place.categoryId].label}
                </span>
                {place.shortDescription && (
                  <span className="mt-1 line-clamp-2 max-w-xl text-sm">{place.shortDescription}</span>
                )}
              </th>
              {COLUMNS.map(({ key }) => (
                <td
                  key={key}
                  className={`py-4 text-right tabular-nums ${
                    key === 'overall' ? 'font-semibold text-ink-900' : 'hidden md:table-cell'
                  }`}
                >
                  {formatRating(place.computedRatings[key])}
                </td>
              ))}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
