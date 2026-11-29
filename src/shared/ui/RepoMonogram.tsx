/** 仓库字母牌：GitHub 头像加载失败时的兜底，颜色由 owner 哈希决定。 */
import { colorIndexFor, monogramFor } from '../lib/format'

interface RepoMonogramProps {
  ownerSlug: string
  size?: number
}

export function RepoMonogram({ ownerSlug, size = 36 }: RepoMonogramProps) {
  const tone = colorIndexFor(ownerSlug)
  return (
    <span
      className={`sk-mono sk-mono--${tone}`}
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.33)) }}
      aria-hidden="true"
    >
      {monogramFor(ownerSlug)}
    </span>
  )
}
