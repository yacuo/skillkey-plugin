import { useCallback, useMemo, useState } from 'react'
import type { SkillRepo } from '../../../entities/skill-repo'
import { ALL_CATEGORY, CATEGORY_ORDER } from '../../../shared/config'
import { formatCount } from '../../../shared/lib/format'

export interface CategoryOption {
  id: string
  label: string
  count: number
}

export interface CategoryFilter {
  active: string
  setActive: (id: string) => void
  options: CategoryOption[]
  filter: (items: SkillRepo[]) => SkillRepo[]
}

function fallbackLabel(id: string): string {
  return id.charAt(0).toUpperCase() + id.slice(1)
}

/** 固定 9 个分类（All + 8 类），计数来自索引。 */
export function useCategoryFilter(items: SkillRepo[]): CategoryFilter {
  const [active, setActive] = useState<string>(ALL_CATEGORY)

  const options = useMemo<CategoryOption[]>(() => {
    const counts = new Map<string, number>()
    const labels = new Map<string, string>()

    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1)
      if (item.categoryLabel) labels.set(item.category, item.categoryLabel)
    }

    return [
      { id: ALL_CATEGORY, label: 'All', count: items.length },
      ...CATEGORY_ORDER.map((id) => ({
        id,
        label: labels.get(id) ?? fallbackLabel(id),
        count: counts.get(id) ?? 0,
      })),
    ]
  }, [items])

  const filter = useCallback(
    (list: SkillRepo[]) => (active === ALL_CATEGORY ? list : list.filter((item) => item.category === active)),
    [active]
  )

  return { active, setActive, options, filter }
}

/** chip 上的可读文本：`Development 39`。 */
export function categoryChipLabel(option: CategoryOption): string {
  return `${option.label} ${formatCount(option.count)}`
}
