import { useEffect, useMemo, useRef, useState } from 'react'
import type { SkillRepo } from '../../../entities/skill-repo'
import { CategoryBar, useCategoryFilter } from '../../../features/category-filter'
import { Pagination, useGridColumns, usePagination } from '../../../features/pagination'
import { SearchField, useRepoSearch } from '../../../features/repo-search'
import { HOMEPAGE_URL, REPOS_PAGE_ROWS } from '../../../shared/config'
import type { SortMode } from '../../../shared/config'
import { formatCount } from '../../../shared/lib/format'
import { BrandLogo } from '../../../shared/ui/BrandLogo'
import { SidebarIcon } from '../../../shared/ui/SidebarIcon'
import { ExternalIcon } from '../../../shared/ui/icons'
import { RepoCard } from '../../../widgets/repo-card'
import { RepoSkillsView } from '../../../widgets/repo-skills-view'
import { sortRepos } from '../model/sort'
import { useSkillIndex } from '../model/useSkillIndex'

const EMPTY: SkillRepo[] = []

export function SkillsIndexPage() {
  const index = useSkillIndex()
  const [sort, setSort] = useState<SortMode>('stars')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const bodyRef = useRef<HTMLElement>(null)

  const items = index.data?.items ?? EMPTY
  const skillTotal = useMemo(
    () => items.reduce((sum, repo) => sum + repo.skills.length, 0),
    [items]
  )

  const category = useCategoryFilter(items)
  const scoped = useMemo(() => category.filter(items), [items, category.filter])
  const search = useRepoSearch(scoped)
  const visible = useMemo(() => sortRepos(search.results, sort), [search.results, sort])

  const listRef = useRef<HTMLDivElement>(null)
  const columns = useGridColumns(listRef, 4, visible.length > 0)
  const resetKey = `${search.query}\u0000${category.active}\u0000${sort}\u0000${columns}`
  const pagination = usePagination(visible.length, Math.max(1, columns * REPOS_PAGE_ROWS), resetKey)
  const paged = useMemo(
    () => visible.slice(pagination.start, pagination.end),
    [visible, pagination.start, pagination.end]
  )

  const selected = selectedId === null ? null : items.find((repo) => repo.id === selectedId) ?? null

  useEffect(() => {
    bodyRef.current?.scrollTo(0, 0)
  }, [selectedId, pagination.page])

  const stats =
    index.loading && index.data === null
      ? 'Loading…'
      : `${formatCount(items.length)} repos · ${formatCount(skillTotal)} skills`

  return (
    <div className="sk-page">
      <header className="sk-header">
        <a
          className="sk-brand"
          href={HOMEPAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open SkillKey homepage"
        >
          <BrandLogo size={28} />
          <span className="sk-brand__text">
            <span className="sk-brand__title">SkillKey</span>
            <span className="sk-brand__sub">Skills Index</span>
          </span>
        </a>

        <div className="sk-header__right">
          <span className="sk-stats">{stats}</span>
          <a className="sk-cta" href={HOMEPAGE_URL} target="_blank" rel="noopener noreferrer">
            Open site
            <ExternalIcon />
          </a>
        </div>
      </header>

      {selected !== null ? (
        <main className="sk-body" ref={bodyRef}>
          <RepoSkillsView key={selected.id} repo={selected} onBack={() => setSelectedId(null)} />
        </main>
      ) : (
        <>
          <div className="sk-controls">
            <div className="sk-controls__row">
              <SearchField value={search.query} onChange={search.setQuery} />
              <select
                className="sk-sort"
                value={sort}
                aria-label="Sort repositories"
                onChange={(event) => setSort(event.target.value as SortMode)}
              >
                <option value="stars">Stars</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
            <CategoryBar
              options={category.options}
              active={category.active}
              onSelect={category.setActive}
            />
          </div>

          <main className="sk-body" ref={bodyRef}>
            {index.error !== null && (
              <div className="sk-banner" role="alert">
                <span>{index.error}</span>
                <button type="button" onClick={index.retry}>
                  Retry
                </button>
              </div>
            )}

            {index.loading && index.data === null && <SkeletonList />}

            {!index.loading && items.length === 0 && index.error === null && (
              <EmptyState message="No repositories published yet." />
            )}

            {items.length > 0 && visible.length === 0 && (
              <EmptyState
                message="No repositories or skills match your search."
                action={{ label: 'Clear search', run: () => search.setQuery('') }}
              />
            )}

            {visible.length > 0 && (
              <>
                <div className="sk-list__label">
                  <span>Repositories</span>
                  <span className="sk-list__count">{formatCount(visible.length)}</span>
                </div>
                <div className="sk-list" ref={listRef}>
                  {paged.map((repo) => (
                    <RepoCard key={repo.id} repo={repo} onOpen={(next) => setSelectedId(next.id)} />
                  ))}
                </div>
                <Pagination state={pagination} unit="repositories" />
              </>
            )}
          </main>
        </>
      )}

      <footer className="sk-footer">
        <a href={HOMEPAGE_URL} target="_blank" rel="noopener noreferrer">
          View all {formatCount(items.length)} skill repositories on SkillKey.org
          <ExternalIcon />
        </a>
      </footer>
    </div>
  )
}

function SkeletonList() {
  return (
    <div className="sk-list" aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="sk-skeleton">
          <span className="sk-skeleton__mono" />
          <span className="sk-skeleton__lines">
            <span className="sk-skeleton__line sk-skeleton__line--title" />
            <span className="sk-skeleton__line sk-skeleton__line--chips" />
          </span>
        </div>
      ))}
    </div>
  )
}

interface EmptyStateProps {
  message: string
  action?: { label: string; run: () => void }
}

function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="sk-empty">
      <SidebarIcon size={36} />
      <p>{message}</p>
      {action !== undefined && (
        <button type="button" className="sk-empty__action" onClick={action.run}>
          {action.label}
        </button>
      )}
    </div>
  )
}
