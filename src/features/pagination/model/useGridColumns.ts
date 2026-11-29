import { useLayoutEffect, useState, type RefObject } from 'react'

/**
 * 读取网格实际列数（直接解析 grid-template-columns），
 * 让分页每页条数与当前断点下的列数保持一致。
 */
export function useGridColumns(
  ref: RefObject<HTMLElement | null>,
  fallback = 4,
  active = true
): number {
  const [columns, setColumns] = useState(fallback)

  useLayoutEffect(() => {
    if (!active) return
    const element = ref.current
    if (element === null) return

    const read = () => {
      const value = getComputedStyle(element).gridTemplateColumns
      const count = value.split(' ').filter((part) => part !== '').length
      if (count > 0) setColumns(count)
    }

    read()
    const observer = new ResizeObserver(read)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, active])

  return columns
}
