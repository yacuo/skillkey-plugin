/** 仓库作者头像：GitHub owner 头像，失败时回退到字母牌。 */
import { useState } from 'react'
import { RepoMonogram } from './RepoMonogram'

interface RepoAvatarProps {
  ownerSlug: string
  size?: number
}

export function RepoAvatar({ ownerSlug, size = 36 }: RepoAvatarProps) {
  const [failed, setFailed] = useState(false)

  if (failed || ownerSlug === '') {
    return <RepoMonogram ownerSlug={ownerSlug} size={size} />
  }

  return (
    <img
      className="sk-avatar"
      src={`https://github.com/${encodeURIComponent(ownerSlug)}.png?size=${size * 2}`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  )
}
