import type { SkillRepo } from '../../../entities/skill-repo'
import { Pagination, usePagination } from '../../../features/pagination'
import { SKILLS_PAGE_SIZE, repoDetailUrl } from '../../../shared/config'
import { formatCount, formatStars } from '../../../shared/lib/format'
import { RepoAvatar } from '../../../shared/ui/RepoAvatar'
import { ArrowLeftIcon, ExternalIcon, StarIcon } from '../../../shared/ui/icons'

interface RepoSkillsViewProps {
  repo: SkillRepo
  onBack: () => void
}

/** 仓库详情：竖排技能文件列表，带分页；技能点击回到官网详情。 */
export function RepoSkillsView({ repo, onBack }: RepoSkillsViewProps) {
  const pagination = usePagination(repo.skills.length, SKILLS_PAGE_SIZE, repo.id)
  const pageSkills = repo.skills.slice(pagination.start, pagination.end)
  const detailUrl = repoDetailUrl(repo.ownerSlug, repo.slug)

  return (
    <section className="sk-detail">
      <button type="button" className="sk-back" onClick={onBack}>
        <ArrowLeftIcon />
        Back to all repositories
      </button>

      <header className="sk-detail__head">
        <RepoAvatar ownerSlug={repo.ownerSlug} size={40} />
        <div className="sk-detail__titles">
          <h1 className="sk-detail__name">{repo.name}</h1>
          <span className="sk-detail__byline">
            {repo.author !== '' && (
              <>
                <span className="sk-detail__author">{repo.author}</span>
                <span className="sk-detail__dot" aria-hidden="true">
                  ·
                </span>
              </>
            )}
            <span className="sk-detail__id">{repo.id}</span>
          </span>
        </div>
        <a className="sk-cta sk-detail__cta" href={detailUrl} target="_blank" rel="noopener noreferrer">
          Open on SkillKey
          <ExternalIcon />
        </a>
      </header>

      {repo.description !== '' && <p className="sk-detail__desc">{repo.description}</p>}

      <div className="sk-detail__meta">
        <span className="sk-detail__tag">{repo.categoryLabel}</span>
        <span>{formatCount(repo.skills.length)} skills</span>
        <span className="sk-card__stars" title={`${formatCount(repo.stars)} stars`}>
          <StarIcon />
          {formatStars(repo.stars)}
        </span>
      </div>

      <div className="sk-detail__section">
        <div className="sk-list__label">
          <span>Skill files</span>
          <span className="sk-list__count">{formatCount(repo.skills.length)}</span>
        </div>

        {repo.skills.length === 0 ? (
          <div className="sk-empty">
            <p>No skills listed for this repository.</p>
          </div>
        ) : (
          <>
            <ul className="sk-skill-list">
              {pageSkills.map((name, index) => (
                <li key={name}>
                  <a
                    className="sk-skill"
                    href={detailUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${name} details on SkillKey`}
                  >
                    <span className="sk-skill__index">{pagination.start + index + 1}</span>
                    <span className="sk-skill__name">{name}</span>
                    <ExternalIcon className="sk-skill__arrow" />
                  </a>
                </li>
              ))}
            </ul>
            <Pagination state={pagination} unit="skills" />
          </>
        )}
      </div>
    </section>
  )
}
