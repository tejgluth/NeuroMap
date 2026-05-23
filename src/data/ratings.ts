import type { RatingKey } from '../types'

export const RATING_DIMENSIONS: Array<{
  key: RatingKey
  label: string
  shortLabel: string
  description: string
  /** What the two ends of the 1–5 scale mean. */
  scale: string
}> = [
  {
    key: 'overall',
    label: 'Overall autism-friendliness',
    shortLabel: 'Overall',
    description: 'How manageable the whole visit felt.',
    scale: '1\u00a0is very hard, 5\u00a0is easy.',
  },
  {
    key: 'noise',
    label: 'Noise level',
    shortLabel: 'Noise',
    description: 'How quiet and predictable the sound was.',
    scale: '1\u00a0is loud or sudden, 5\u00a0is calm and steady.',
  },
  {
    key: 'crowdedness',
    label: 'Crowdedness',
    shortLabel: 'Crowds',
    description: 'How much space there was between people.',
    scale: '1\u00a0is packed, 5\u00a0is roomy.',
  },
  {
    key: 'lighting',
    label: 'Lighting and visual stimuli',
    shortLabel: 'Lighting',
    description: 'How comfortable the lights and visuals were.',
    scale: '1\u00a0is harsh or flashing, 5\u00a0is soft and steady.',
  },
  {
    key: 'staffHospitality',
    label: 'Staff hospitality',
    shortLabel: 'Staff',
    description: 'How patient and flexible staff were.',
    scale: '1\u00a0is difficult, 5\u00a0is supportive.',
  },
  {
    key: 'parking',
    label: 'Parking and arrival',
    shortLabel: 'Parking',
    description: 'How arriving and parking went.',
    scale: '1\u00a0is stressful, 5\u00a0is easy.',
  },
  {
    key: 'navigation',
    label: 'Navigation',
    shortLabel: 'Navigation',
    description: 'How easy it was to find your way.',
    scale: '1\u00a0is confusing, 5\u00a0is clear.',
  },
  {
    key: 'nonElevatorAccess',
    label: 'Access without an elevator',
    shortLabel: 'Elevator-free access',
    description: 'Whether ramps, stairs or ground-floor routes let you skip the elevator.',
    scale: '1\u00a0is no alternative, 5\u00a0is easy alternatives.',
  },
  {
    key: 'elevatorSensory',
    label: 'Elevator comfort',
    shortLabel: 'Elevator comfort',
    description: 'How the elevator ride felt, including pressure, motion, sound and enclosed space.',
    scale: '1\u00a0is overwhelming, 5\u00a0is comfortable.',
  },
]

export const RATING_KEYS: RatingKey[] = RATING_DIMENSIONS.map((d) => d.key)
