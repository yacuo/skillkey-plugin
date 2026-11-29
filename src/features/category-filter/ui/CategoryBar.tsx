import { ALL_CATEGORY } from '../../../shared/config'
import type { CategoryOption } from '../model/useCategoryFilter'
import { categoryChipLabel } from '../model/useCategoryFilter'

interface CategoryBarProps {
  options: CategoryOption[]
  active: string
  onSelect: (id: string) => void
}

export function CategoryBar({ options, active, onSelect }: CategoryBarProps) {
  return (
    <div className="sk-cats" role="group" aria-label="Filter by category">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={option.id === active ? 'sk-cat sk-cat--active' : 'sk-cat'}
          aria-pressed={option.id === active}
          disabled={option.count === 0 && option.id !== ALL_CATEGORY}
          onClick={() => onSelect(option.id)}
        >
          {categoryChipLabel(option)}
        </button>
      ))}
    </div>
  )
}
