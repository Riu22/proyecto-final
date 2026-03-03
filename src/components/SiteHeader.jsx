import React from 'react'
import { useStore } from '../store/useStore.js'

export default function SiteHeader({ onOpenSearch }) {
  const allCount = useStore((s) => s.allChampions.length)
  const loading  = useStore((s) => s.loading)

  return (
    <header
      id="site-header"
      role="banner"
      style={{
        background: 'var(--bg-deep)',
        borderBottom: '1px solid var(--border-dim)',
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '56px',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div
          aria-hidden="true"
          style={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-gold-dim) 100%)',
            clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
            display: 'grid', placeItems: 'center',
            fontFamily: 'var(--font-mono)', fontSize: 10,
            color: 'var(--bg-void)', fontWeight: 700,
          }}
        >SF</div>
        <div>
          <div style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--accent-gold)', textTransform: 'uppercase' }}>
            StatForge
          </div>
          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.15em' }}>
            League of Legends v14 · Base Stats Analyzer
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span
          aria-label={loading ? 'Cargando campeones' : `${allCount} campeones cargados`}
          aria-live="polite"
          style={{
            fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
            color: 'var(--accent-cyan)',
            background: 'color-mix(in srgb, var(--accent-cyan) 10%, transparent)',
            padding: '3px 10px',
            border: '1px solid var(--accent-cyan-dim)',
            borderRadius: 2,
          }}
        >
          {loading ? '— champs' : `${allCount} champs`}
        </span>

        <button
          onClick={onOpenSearch}
          aria-label="Abrir búsqueda global (Ctrl+K)"
          title="Ctrl+K"
          style={{
            fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
            color: 'var(--text-muted)', background: 'transparent',
            border: '1px solid var(--border-dim)',
            padding: '2px 10px', borderRadius: 3, cursor: 'pointer',
            transition: 'color 120ms, border-color 120ms',
          }}
          onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-bright)' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-dim)' }}
        >
          ⌘ Ctrl+K
        </button>
      </div>
    </header>
  )
}
