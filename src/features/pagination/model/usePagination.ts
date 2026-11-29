import { useCallback, useEffect, useState } from 'react'

export interface Pagination {
  page: number
  pageCount: number
  start: number
  end: number
  total: number
  setPage: (page: number) => void
}

/**
 * 纯前端分页：数据已在索引里，分页只控制渲染条数。
 * resetKey 变化（搜索/分类/排序/切仓库）时回到第 1 页。
 */
export function usePagination(total: number, pageSize: number, resetKey?: unknown): Pagination {
  const [requested, setRequested] = useState(1)
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(requested, pageCount)

  useEffect(() => {
    setRequested(1)
  }, [resetKey])

  useEffect(() => {
    if (requested > pageCount) setRequested(pageCount)
  }, [requested, pageCount])

  const setPage = useCallback(
    (next: number) => setRequested(Math.min(Math.max(1, next), pageCount)),
    [pageCount]
  )

  const start = (page - 1) * pageSize
  const end = Math.min(start + pageSize, total)

  return { page, pageCount, start, end, total, setPage }
}

/** 页码窗口：首尾 + 当前页附近，其余用 '…' 折叠。 */
export function pageWindow(page: number, pageCount: number): Array<number | '…'> {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  const pages = new Set([1, pageCount])

  if (page <= 3) {
    for (let value = 2; value <= 4 && value <= pageCount; value += 1) pages.add(value)
  } else if (page >= pageCount - 2) {
    for (let value = pageCount - 3; value < pageCount; value += 1) {
      if (value >= 1) pages.add(value)
    }
  } else {
    pages.add(page - 1)
    pages.add(page)
    pages.add(page + 1)
  }

  const sorted = [...pages].filter((value) => value >= 1 && value <= pageCount).sort((a, b) => a - b)

  const result: Array<number | '…'> = []
  for (let index = 0; index < sorted.length; index += 1) {
    const value = sorted[index]!
    if (index > 0 && value - sorted[index - 1]! > 1) result.push('…')
    result.push(value)
  }
  return result
}
