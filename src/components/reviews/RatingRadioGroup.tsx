import Choice from '../ui/Choice'

const OPTIONS = [1, 2, 3, 4, 5, null] as const

/** One factor to rate: what it means on the left, the 1–5 scale on the right. */
export default function RatingRadioGroup({
  name,
  label,
  description,
  scale,
  value,
  onChange,
}: {
  name: string
  label: string
  description?: string
  scale: string
  value: number | null
  onChange: (value: number | null) => void
}) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="grid gap-4 md:grid-cols-2 md:items-center md:gap-8">
        <div>
          <div className="font-semibold text-ink-900" aria-hidden="true">{label}</div>
          {description && <p className="mt-1 text-sm text-ink-600">{description}</p>}
          <p className="text-sm text-ink-600">{scale}</p>
        </div>
        <div className="grid grid-cols-6 gap-2">
          {OPTIONS.map((option) => (
            <Choice
              key={option ?? 'na'}
              type="radio"
              name={name}
              value={option ?? 'na'}
              checked={value === option}
              onChange={() => onChange(option)}
              className="px-0"
            >
              {option ?? 'N/A'}
            </Choice>
          ))}
        </div>
      </div>
    </fieldset>
  )
}
