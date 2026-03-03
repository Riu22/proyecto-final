/**
 * @fileoverview useKeyboardNav — arrow-key grid navigation for tables.
 */
import { useCallback } from 'react'

/**
 * Returns a keydown handler for a grid with `cols` columns.
 * Attach to the scrollable container wrapping the table.
 */
export function useGridNav(cols) {
  return useCallback((e) => {
    const grid = e.currentTarget
    const cells = [...grid.querySelectorAll('td[tabindex="0"], td:focus')]
    const all   = [...grid.querySelectorAll('td')]
    const idx   = all.indexOf(document.activeElement)
    if (idx < 0) return

    let next = -1
    if (e.key === 'ArrowRight') next = idx + 1
    if (e.key === 'ArrowLeft')  next = idx - 1
    if (e.key === 'ArrowDown')  next = idx + cols
    if (e.key === 'ArrowUp')    next = idx - cols
    if (e.key === 'Home')       next = 0
    if (e.key === 'End')        next = all.length - 1

    if (next >= 0 && next < all.length) {
      e.preventDefault()
      all.forEach((c) => c.removeAttribute('tabindex'))
      all[next].setAttribute('tabindex', '0')
      all[next].focus()
    }
  }, [cols])
}

/**
 * Returns a keydown handler for vertical list navigation.
 * @param {Function} getItems - () => HTMLElement[]
 */
export function useListNav(getItems) {
  return useCallback((e) => {
    const items = getItems()
    const idx   = items.indexOf(e.currentTarget)
    let next = -1
    if (e.key === 'ArrowDown') next = Math.min(idx + 1, items.length - 1)
    if (e.key === 'ArrowUp')   next = Math.max(idx - 1, 0)
    if (e.key === 'Home')      next = 0
    if (e.key === 'End')       next = items.length - 1
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.currentTarget.click(); return }
    if (next >= 0) {
      e.preventDefault()
      items.forEach((it, i) => it.setAttribute('tabindex', i === next ? '0' : '-1'))
      items[next].focus()
    }
  }, [getItems])
}
