/** 把网络返回值收敛成实体；坏数据直接丢弃，不让页面崩。 */
import type { SkillIndex, SkillRepo } from '../model/types'

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function names(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.length > 0)
}

function toRepo(raw: unknown): SkillRepo | null {
  if (raw === null || typeof raw !== 'object') return null
  const row = raw as Record<string, unknown>
  const ownerSlug = text(row.ownerSlug)
  const slug = text(row.slug)
  if (!ownerSlug || !slug) return null

  return {
    id: text(row.id) || `${ownerSlug}/${slug}`,
    ownerSlug,
    slug,
    name: text(row.name) || slug,
    author: text(row.author) || ownerSlug,
    description: text(row.description),
    category: text(row.category),
    categoryLabel: text(row.categoryLabel) || text(row.category) || 'Other',
    stars: typeof row.stars === 'number' && Number.isFinite(row.stars) ? Math.max(0, row.stars) : 0,
    skills: names(row.skills),
  }
}

export function toSkillIndex(raw: unknown): SkillIndex {
  const row = raw !== null && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const items = Array.isArray(row.items)
    ? row.items.map(toRepo).filter((item): item is SkillRepo => item !== null)
    : []
  return { total: items.length, items }
}
