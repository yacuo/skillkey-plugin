/** 站点与接口的固定入口；所有 URL 只在这里拼。 */

export const API_BASE =
  typeof __SKILLKEY_API_BASE__ === 'string' && __SKILLKEY_API_BASE__
    ? __SKILLKEY_API_BASE__
    : 'https://api.skillkey.org'

export const INDEX_PATH = '/index.en.json'

/** 站点首页（品牌块、主按钮、底部链接都指这里）。 */
export const HOMEPAGE_URL = 'https://skillkey.org/'

/** 仓库详情页：站点目前只有仓库级页面，没有单技能路由。 */
export function repoDetailUrl(ownerSlug: string, slug: string): string {
  return `https://skillkey.org/skills/${ownerSlug}/${slug}`
}

/** 仓库卡片列表每页行数：每页条数 = 当前列数 × 该值。 */
export const REPOS_PAGE_ROWS = 4

/** 仓库详情里技能列表的每页条数。 */
export const SKILLS_PAGE_SIZE = 20

/** 分类 chip 的固定顺序：All + 站点 8 个分类。 */
export const ALL_CATEGORY = 'all'

export const CATEGORY_ORDER = [
  'development',
  'infra',
  'design',
  'automation',
  'research',
  'documents',
  'security',
  'growth',
] as const

export type SortMode = 'stars' | 'name'
