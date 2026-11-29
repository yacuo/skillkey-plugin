import { useCallback, useEffect, useState } from 'react'
import { loadSkillIndex } from '../../../entities/skill-repo'
import type { SkillIndex } from '../../../entities/skill-repo'

interface SkillIndexState {
  data: SkillIndex | null
  loading: boolean
  error: string | null
  retry: () => void
}

/** 页面数据：只拉一次索引，失败可重试。 */
export function useSkillIndex(): SkillIndexState {
  const [data, setData] = useState<SkillIndex | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(null)

    loadSkillIndex()
      .then((index) => {
        if (!alive) return
        setData(index)
      })
      .catch((cause: unknown) => {
        if (!alive) return
        setError(cause instanceof Error ? cause.message : 'Failed to load SkillKey index')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [nonce])

  const retry = useCallback(() => setNonce((value) => value + 1), [])

  return { data, loading, error, retry }
}
