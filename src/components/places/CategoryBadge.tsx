import type { CategoryId } from '../../types'
import { CATEGORY_BY_ID } from '../../data/categories'
import CategoryIcon from './CategoryIcon'

export default function CategoryBadge({ categoryId }: { categoryId: CategoryId }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-600">
      <CategoryIcon categoryId={categoryId} className="text-brand-600" />
      {CATEGORY_BY_ID[categoryId].label}
    </span>
  )
}
