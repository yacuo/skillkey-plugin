/** 纯展示函数，无 React、无网络、无业务实体依赖，便于单测。 */

const NUMBER = new Intl.NumberFormat('en-US')

/** 2,013 / 56 这类计数。 */
export function formatCount(value: number): string {
  return NUMBER.format(Number.isFinite(value) ? value : 0)
}

/** Star 数的紧凑写法：1,234 → 1.2k，2,013 → 2k，1,200,000 → 1.2m。 */
export function formatStars(value: number): string {
  const count = Number.isFinite(value) ? Math.max(0, value) : 0
  if (count >= 1_000_000) {
    return `${trimZero(count / 1_000_000)}m`
  }
  if (count >= 1_000) {
    return `${trimZero(count / 1_000)}k`
  }
  return String(Math.round(count))
}

function trimZero(value: number): string {
  const fixed = value.toFixed(1)
  return fixed.endsWith('.0') ? fixed.slice(0, -2) : fixed
}

/** owner 的字母牌文本：取前两个字母数字字符。 */
export function monogramFor(ownerSlug: string): string {
  const letters = ownerSlug.replace(/[^a-z0-9]/gi, '').slice(0, 2)
  return (letters || '?').toUpperCase()
}

/** 字母牌配色下标：同一 owner 永远同一色。 */
export function colorIndexFor(ownerSlug: string): number {
  let hash = 0
  for (let i = 0; i < ownerSlug.length; i += 1) {
    hash = (hash * 31 + ownerSlug.charCodeAt(i)) % 997
  }
  return hash % 6
}


