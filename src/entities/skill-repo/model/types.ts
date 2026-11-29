/** 技能仓库实体：接口只提供这些字段，插件不额外派生业务数据。 */

export interface SkillRepo {
  /** `${ownerSlug}/${slug}`，与站点路径一致 */
  id: string
  ownerSlug: string
  slug: string
  name: string
  /** 作者展示名（如 Anthropic / Cloudflare） */
  author: string
  /** 英文简介，来自站点内容；列表卡片展示两行 */
  description: string
  category: string
  categoryLabel: string
  /** GitHub Star 数 */
  stars: number
  skills: string[]
}

export interface SkillIndex {
  total: number
  items: SkillRepo[]
}
