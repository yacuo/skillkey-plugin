import { useMemo, useState } from 'react'
import type { SkillRepo } from '../../../entities/skill-repo'
import { matchesQuery } from './match'

export interface RepoSearch {
  query: string
  setQuery: (value: string) => void
  results: SkillRepo[]
}

/** 本地搜索：输入即过滤，不发请求。 */
export function useRepoSearch(items: SkillRepo[]): RepoSearch {
  const [query, setQuery] = useState('')

  const results = useMemo(() => {
    if (query.trim() === '') return items
    return items.filter((item) => matchesQuery(item, query))
  }, [items, query])

  return { query, setQuery, results }
}
