import React, { useEffect, useState } from 'react'
import { subscribeToToasts } from '../hooks/useToast.js'

export default function ToastRegion() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    const unsub = subscribeToToasts(({ message, variant, id }) => {
      setToasts((prev) => [...prev, { message, variant, id }])
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 3000)
    })
    return unsub
  }, [])

  if (toasts.length === 0) return null

  return (
    <div
      aria-live="polite"
      aria-label="Notificaciones"
      style={{
        position: 'fixed', top: 70, right: '1.5rem',
        zIndex: 300, display: 'flex', flexDirection: 'column', gap: '0.5rem',
        pointerEvents: 'none',
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          style={{
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-dim)',
            borderLeft: `3px solid ${t.variant === 'warn' ? 'var(--accent-gold)' : 'var(--accent-cyan)'}`,
            padding: '0.6rem 1rem',
            fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
            color: 'var(--text-secondary)', borderRadius: 2,
            maxWidth: 280,
            animation: 'slideInRight 300ms ease',
          }}
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}
