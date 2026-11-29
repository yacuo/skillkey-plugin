/** 唯一的网络入口：拉技能索引，进程内缓存 5 分钟。 */
import { API_BASE, INDEX_PATH } from '../../../shared/config'
import { toSkillIndex } from '../lib/normalize'
import type { SkillIndex } from '../model/types'

const TTL_MS = 5 * 60_000

let cache: { at: number; data: SkillIndex } | null = null

export async function loadSkillIndex(): Promise<SkillIndex> {
  if (cache !== null && Date.now() - cache.at < TTL_MS) return cache.data

  const response = await fetch(`${API_BASE}${INDEX_PATH}`, { cache: 'no-cache' })
  if (!response.ok) {
    throw new Error(`Index request failed (${response.status})`)
  }

  const data = toSkillIndex(await response.json())
  cache = { at: Date.now(), data }
  return data
}
