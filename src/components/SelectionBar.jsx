import React from 'react'
import { useStore } from '../store/useStore.js'
import { useAnnounce } from '../hooks/useAnnounce.js'

export default function SelectionBar({ onComputeStats }) {
  const selectedIds   = useStore((s) => s.selectedIds)
  const clearSelection= useStore((s) => s.clearSelection)
  const announce      = useAnnounce()

  if (selectedIds.size === 0) return null

  const count = selectedIds.size

  function handleClear() {
    clearSelection()
    announce('Selección limpiada. Ningún campeón seleccionado.')
  }

  return (
    <div
      aria-live="polite"
      style={{
        background: 'color-mix(in srgb, var(--accent-gold) 5%, var(--bg-deep))',
        borderBottom: '1px solid var(--accent-gold-dim)',
        padding: '0.4rem 1.5rem',
        fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
        color: 'var(--accent-gold)',
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        flexShrink: 0,
      }}
    >
      <span>
        {count} campeón{count !== 1 ? 'es' : ''} seleccionado{count !== 1 ? 's' : ''} para comparación
      </span>
      <button
        onClick={handleClear}
        aria-label="Limpiar selección de campeones"
        style={{
          background: 'transparent',
          border: '1px solid var(--accent-gold-dim)',
          color: 'var(--accent-gold-dim)',
          fontFamily: 'var(--font-mono)', fontSize: '0.65rem',
          padding: '2px 8px', borderRadius: 2, cursor: 'pointer',
          marginLeft: 'auto',
          transition: 'all 120ms ease',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent-gold)'; e.currentTarget.style.color = 'var(--accent-gold)' }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--accent-gold-dim)'; e.currentTarget.style.color = 'var(--accent-gold-dim)' }}
      >
        × Limpiar
      </button>
    </div>
  )
}
