import { useCallback } from 'react'

export function useAnnounce() {
  const announce = useCallback((message, assertive = false) => {
    const id = assertive ? 'alert-region' : 'live-region'
    const el = document.getElementById(id)
    if (!el) return
    el.textContent = ''
    requestAnimationFrame(() => { el.textContent = message })
  }, [])

  return announce
}
