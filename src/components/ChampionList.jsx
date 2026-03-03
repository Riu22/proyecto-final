import React, { useRef, useCallback } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useStore } from '../store/useStore.js'
import { useAnnounce } from '../hooks/useAnnounce.js'
import { MAX_SELECTED } from '../utils/constants.js'
import { useToast } from '../hooks/useToast.js'

function SkeletonItem({ opacity }) {
  return (
    <div
      aria-hidden="true"
      style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 1rem', opacity }}
    >
      <div style={{ width: 28, height: 28, background: 'var(--bg-surface)', border: '1px solid var(--border-dim)', borderRadius: 2, flexShrink: 0 }} />
      <div>
        <div className="skeleton" style={{ width: 80, height: 10, marginBottom: 4 }} />
        <div className="skeleton" style={{ width: 50, height: 8 }} />
      </div>
    </div>
  )
}

export default function ChampionList({ onComputeStats }) {
  const parentRef     = useRef(null)
  const announce      = useAnnounce()
  const toast         = useToast()
  const displayChampions = useStore((s) => s.displayChampions)
  const filteredCount    = useStore((s) => s.filteredChampions.length)
  const selectedIds      = useStore((s) => s.selectedIds)
  const loading          = useStore((s) => s.loading)
  const toggleChampion   = useStore((s) => s.toggleChampion)
  const allChampions     = useStore((s) => s.allChampions)

  const virtualizer = useVirtualizer({
    count:           displayChampions.length,
    getScrollElement: () => parentRef.current,
    estimateSize:    () => 48,
    overscan:        5,
  })

  const handleToggle = useCallback((champId, champName) => {
    const wasSelected = selectedIds.has(champId)
    const ok = toggleChampion(champId, () => {
      toast(`Máximo ${MAX_SELECTED} campeones para comparar`, 'warn')
      announce(`Límite: máximo ${MAX_SELECTED} campeones seleccionados.`, true)
    })
    if (ok) {
      const selected = useStore.getState().selectedIds
      const selectedChamps = allChampions.filter((c) => selected.has(c.id))
      onComputeStats(selectedChamps)
      announce(wasSelected
        ? `${champName} eliminado. ${selected.size} seleccionados.`
        : `${champName} añadido. ${selected.size} seleccionados.`
      )
    }
  }, [selectedIds, toggleChampion, allChampions, onComputeStats, toast, announce])

  const handleKeyDown = useCallback((e, champId, champName, idx) => {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleToggle(champId, champName); return }
    const items = parentRef.current?.querySelectorAll('[role="option"]') ?? []
    let next = -1
    if (e.key === 'ArrowDown') next = Math.min(idx + 1, items.length - 1)
    if (e.key === 'ArrowUp')   next = Math.max(idx - 1, 0)
    if (e.key === 'Home')      next = 0
    if (e.key === 'End')       next = items.length - 1
    if (next >= 0) {
      e.preventDefault()
      Array.from(items).forEach((it, i) => it.setAttribute('tabindex', i === next ? '0' : '-1'))
      items[next]?.focus()
    }
  }, [handleToggle])

  return (
    <nav
      id="champion-panel"
      aria-label="Lista de campeones"
      style={{
        background: 'var(--bg-deep)',
        borderRight: '1px solid var(--border-dim)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
      }}
    >
      <div
        style={{
          padding: '0.75rem 1rem',
          borderBottom: '1px solid var(--border-dim)',
          fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
          color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase',
          flexShrink: 0,
        }}
      >
        Campeones —{' '}
        <span aria-live="polite" aria-atomic="true">
          {loading ? '—' : filteredCount} resultados
        </span>
      </div>

      <div
        ref={parentRef}
        style={{ flex: 1, overflowY: 'auto' }}
        tabIndex={0}
        aria-label="Lista de campeones. Usa las flechas de dirección para navegar."
      >
        {loading ? (
          <>
            <SkeletonItem opacity={0.6} />
            <SkeletonItem opacity={0.45} />
            <SkeletonItem opacity={0.3} />
            <SkeletonItem opacity={0.15} />
          </>
        ) : (
          <ul
            role="listbox"
            aria-multiselectable="true"
            aria-label="Seleccionar campeones para comparar"
            style={{ height: virtualizer.getTotalSize(), position: 'relative', listStyle: 'none' }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const champ    = displayChampions[virtualRow.index]
              const selected = selectedIds.has(champ.id)

              return (
                <li
                  key={champ.id}
                  role="option"
                  aria-selected={selected}
                  tabIndex={virtualRow.index === 0 ? 0 : -1}
                  onClick={() => handleToggle(champ.id, champ.name)}
                  onKeyDown={(e) => handleKeyDown(e, champ.id, champ.name, virtualRow.index)}
                  data-index={virtualRow.index}
                  style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0,
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                    display: 'flex', alignItems: 'center', gap: '0.6rem',
                    padding: '0.5rem 1rem',
                    cursor: 'pointer',
                    borderLeft: selected ? '3px solid var(--accent-gold)' : '3px solid transparent',
                    background: selected
                      ? 'color-mix(in srgb, var(--accent-gold) 8%, transparent)'
                      : 'transparent',
                    transition: 'background 120ms ease',
                  }}
                  onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = 'var(--bg-hover)' }}
                  onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = 'transparent' }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: 28, height: 28, flexShrink: 0,
                      background: 'var(--bg-surface)',
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: selected ? 'var(--accent-gold)' : 'var(--border-dim)',
                      borderRadius: 2,
                      display: 'grid', placeItems: 'center',
                      fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
                      color: selected ? 'var(--accent-gold)' : 'var(--text-muted)',
                      transition: 'border-color 120ms, color 120ms',
                    }}
                  >
                    {champ.initial}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {champ.name}
                    </div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.6rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {champ.tags.join(' · ')}
                    </div>
                  </div>

                  {/* Check */}
                  <div
                    aria-hidden="true"
                    style={{
                      width: 16, height: 16, flexShrink: 0,
                      border: `1px solid ${selected ? 'var(--accent-gold)' : 'var(--border-dim)'}`,
                      borderRadius: 2,
                      background: selected ? 'var(--accent-gold)' : 'transparent',
                      display: 'grid', placeItems: 'center',
                      fontSize: '0.6rem', color: selected ? 'var(--bg-void)' : 'transparent',
                      transition: 'all 120ms ease',
                    }}
                  >
                    ✓
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </nav>
  )
}
