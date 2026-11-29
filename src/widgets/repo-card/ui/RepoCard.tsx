import type { SkillRepo } from '../../../entities/skill-repo'
import { formatCount, formatStars } from '../../../shared/lib/format'
import { RepoAvatar } from '../../../shared/ui/RepoAvatar'
import { StarIcon } from '../../../shared/ui/icons'

interface RepoCardProps {
  repo: SkillRepo
  onOpen: (repo: SkillRepo) => void
}

/** 网格卡片：作者头像 + 名称 + Star，下面是作者/仓库与描述。 */
export function RepoCard({ repo, onOpen }: RepoCardProps) {
  return (
    <button
      type="button"
      className="sk-card"
      aria-label={`Open ${repo.name}`}
      onClick={() => onOpen(repo)}
    >
      <span className="sk-card__top">
        <RepoAvatar ownerSlug={repo.ownerSlug} />
        <span className="sk-card__name">{repo.name}</span>
        <span className="sk-card__stars" title={`${formatCount(repo.stars)} stars`}>
          <StarIcon />
          {formatStars(repo.stars)}
        </span>
      </span>

      <span className="sk-card__byline">
        {repo.author !== '' && (
          <>
            <span className="sk-card__author">{repo.author}</span>
            <span className="sk-card__dot" aria-hidden="true">
              ·
            </span>
          </>
        )}
        <span className="sk-card__id">{repo.id}</span>
      </span>

      {repo.description !== '' && <span className="sk-card__desc">{repo.description}</span>}

      <span className="sk-card__foot">
        <span className="sk-card__count">{formatCount(repo.skills.length)} skills</span>
      </span>
    </button>
  )
}
