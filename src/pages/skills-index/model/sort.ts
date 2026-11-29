import type { SkillRepo } from '../../../entities/skill-repo'
import type { SortMode } from '../../../shared/config'

/** stars 保持接口热度序；name 按名称 A–Z。 */
export function sortRepos(items: SkillRepo[], mode: SortMode): SkillRepo[] {
  if (mode === 'stars') return items
  return [...items].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
}
