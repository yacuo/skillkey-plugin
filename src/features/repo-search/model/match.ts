/** 搜索匹配：仓库名 / owner / 仓库 id / 技能名，多关键词全部命中。 */
import type { SkillRepo } from '../../../entities/skill-repo'

function includesAll(haystack: string, tokens: string[]): boolean {
  return tokens.every((token) => haystack.includes(token))
}

export function matchesQuery(repo: SkillRepo, query: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return true

  const head = `${repo.id} ${repo.ownerSlug} ${repo.name}`.toLowerCase()
  if (includesAll(head, tokens)) return true

  return includesAll(repo.skills.join(' ').toLowerCase(), tokens)
}
