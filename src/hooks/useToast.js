/**
 * @fileoverview useToast — lightweight toast notification system.
 * Uses a module-level event bus to avoid prop drilling.
 */

const listeners = new Set()

export function useToast() {
  return (message, variant = 'info') => {
    listeners.forEach((fn) => fn({ message, variant, id: Date.now() }))
  }
}

export function subscribeToToasts(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
