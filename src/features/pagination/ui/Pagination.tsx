import { ChevronIcon } from '../../../shared/ui/icons'
import type { Pagination as PaginationState } from '../model/usePagination'
import { pageWindow } from '../model/usePagination'

interface PaginationProps {
  state: PaginationState
  /** 可选单位，如 repositories / skills */
  unit?: string
}

export function Pagination({ state, unit }: PaginationProps) {
  if (state.total === 0) return null

  const suffix = unit === undefined || unit === '' ? '' : ` ${unit}`

  return (
    <div className="sk-pagination">
      <span className="sk-pagination__summary">
        Showing {state.start + 1}–{state.end} of {state.total}
        {suffix}
      </span>

      {state.pageCount > 1 && (
        <div className="sk-pagination__pages" role="group" aria-label="Pagination">
          <button
            type="button"
            className="sk-page__step"
            aria-label="Previous page"
            disabled={state.page === 1}
            onClick={() => state.setPage(state.page - 1)}
          >
            <ChevronIcon className="sk-page__chevron sk-page__chevron--left" />
          </button>

          {pageWindow(state.page, state.pageCount).map((item, index) =>
            item === '…' ? (
              <span key={`gap-${index}`} className="sk-pagination__gap">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={item === state.page ? 'sk-page__num sk-page__num--active' : 'sk-page__num'}
                aria-current={item === state.page ? 'page' : undefined}
                onClick={() => state.setPage(item)}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            className="sk-page__step"
            aria-label="Next page"
            disabled={state.page === state.pageCount}
            onClick={() => state.setPage(state.page + 1)}
          >
            <ChevronIcon className="sk-page__chevron" />
          </button>
        </div>
      )}
    </div>
  )
}
