import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useStore } from '../store/useStore.js'
import { useAnnounce } from '../hooks/useAnnounce.js'
import { useToast } from '../hooks/useToast.js'
import { MAX_SELECTED } from '../utils/constants.js'

function highlight(text, query) {
  if (!query.trim()) return text
  const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(re)
  return parts.map((part, i) =>
    re.test(part) ? <mark key={i}>{part}</mark> : part
  )
}

export default function SearchModal({ isOpen, onClose, onComputeStats }) {
  const inputRef  = useRef(null)
  const listRef   = useRef(null)
  const announce  = useAnnounce()
  const toast     = useToast()

  const [query,    setQuery]    = useState('')
  const [focusIdx, setFocusIdx] = useState(-1)

  const allChampions   = useStore((s) => s.allChampions)
  const selectedIds    = useStore((s) => s.selectedIds)
  const toggleChampion = useStore((s) => s.toggleChampion)

  const results = React.useMemo(() => {
    if (!query.trim()) return allChampions.slice(0, 20)
    const q = query.toLowerCase()
    return allChampions
      .filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 15)
  }, [allChampions, query])

  useEffect(() => {
    if (isOpen) {
      setQuery('')
      setFocusIdx(-1)
      setTimeout(() => inputRef.current?.focus(), 50)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    function handleFocusTrap(e) {
      const modal = document.getElementById('search-modal')
      if (!modal?.contains(e.target)) inputRef.current?.focus()
    }
    document.addEventListener('focusin', handleFocusTrap)
    return () => document.removeEventListener('focusin', handleFocusTrap)
  }, [isOpen])

  const handleSelect = useCallback((champ) => {
    const wasSelected = selectedIds.has(champ.id)
    const ok = toggleChampion(champ.id, () => {
      toast(`Máximo ${MAX_SELECTED} campeones para comparar`, 'warn')
    })
    if (ok) {
      const sel = useStore.getState().selectedIds
      const selectedChamps = useStore.getState().allChampions.filter((c) => sel.has(c.id))
      onComputeStats(selectedChamps)
      announce(wasSelected ? `${champ.name} eliminado.` : `${champ.name} añadido. ${sel.size} seleccionados.`)
    }
    onClose()
  }, [selectedIds, toggleChampion, toast, announce, onClose, onComputeStats])

  function handleKeyDown(e) {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusIdx((i) => Math.min(i + 1, results.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setFocusIdx((i) => Math.max(i - 1, -1)) }
    if (e.key === 'Enter' && focusIdx >= 0) { e.preventDefault(); handleSelect(results[focusIdx]) }
  }

  useEffect(() => {
    if (!listRef.current) return
    const items = listRef.current.querySelectorAll('[role="option"]')
    items.forEach((it, i) => {
      it.setAttribute('aria-selected', i === focusIdx ? 'true' : 'false')
      it.style.background = i === focusIdx ? 'var(--bg-hover)' : ''
    })
    if (focusIdx >= 0) {
      items[focusIdx]?.scrollIntoView({ block: 'nearest' })
      inputRef.current?.setAttribute('aria-activedescendant', `sr-${focusIdx}`)
    } else {
      inputRef.current?.removeAttribute('aria-activedescendant')
    }
  }, [focusIdx, results])

  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(2,4,8,0.85)',
        backdropFilter: 'blur(4px)',
        zIndex: 200,
        display: 'grid', placeItems: 'start center',
        paddingTop: '15vh',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
      role="presentation"
    >
      <div
        id="search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Búsqueda global de campeones"
        style={{
          background: 'var(--bg-panel)',
          border: '1px solid var(--border-dim)',
          borderRadius: 4,
          width: 'min(600px, 90vw)',
          boxShadow: '0 24px 80px rgba(0,0,0,0.8)',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-dim)' }}>
          <span aria-hidden="true" style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>⌕</span>
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setFocusIdx(-1) }}
            onKeyDown={handleKeyDown}
            placeholder="Buscar campeón..."
            autoComplete="off"
            aria-label="Buscar campeón"
            role="combobox"
            aria-expanded="true"
            aria-controls="search-results-list"
            aria-autocomplete="list"
            style={{
              flex: 1, background: 'transparent', border: 'none',
              color: 'var(--text-primary)', fontFamily: 'var(--font-mono)',
              fontSize: '1rem', outline: 'none', letterSpacing: '0.05em',
            }}
          />
          <button
            onClick={onClose}
            aria-label="Cerrar búsqueda"
            style={{
              fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
              color: 'var(--text-muted)', background: 'transparent',
              border: '1px solid var(--border-dim)', padding: '2px 6px',
              borderRadius: 2, cursor: 'pointer',
            }}
          >
            ESC
          </button>
        </div>

        <ul
          ref={listRef}
          id="search-results-list"
          role="listbox"
          aria-label="Resultados de búsqueda"
          aria-live="polite"
          style={{ listStyle: 'none', maxHeight: 340, overflowY: 'auto', padding: '0.5rem 0' }}
        >
          {results.length === 0 ? (
            <li role="option" aria-selected="false" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
              No se encontraron campeones para "{query}"
            </li>
          ) : results.map((champ, idx) => {
            const isSelected = selectedIds.has(champ.id)
            return (
              <li
                key={champ.id}
                id={`sr-${idx}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(champ)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.6rem 1.25rem', cursor: 'pointer',
                  transition: 'background 120ms ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--bg-hover)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = idx === focusIdx ? 'var(--bg-hover)' : '' }}
              >
                <div style={{
                  width: 32, height: 32, flexShrink: 0,
                  borderWidth: 1, borderStyle: 'solid',
                  borderColor: isSelected ? 'var(--accent-gold)' : 'var(--border-dim)',
                  background: 'var(--bg-surface)',
                  borderRadius: 2, display: 'grid', placeItems: 'center',
                  fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
                  color: isSelected ? 'var(--accent-gold)' : 'var(--text-muted)',
                }}>
                  {champ.initial}
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {highlight(champ.name, query)}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    {champ.tags.join(' · ')}{isSelected ? ' · ✓ seleccionado' : ''}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>

        <div
          aria-hidden="true"
          style={{
            padding: '0.5rem 1.25rem', borderTop: '1px solid var(--border-dim)',
            display: 'flex', gap: '1rem',
            fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)',
          }}
        >
          {[['↵','seleccionar'], ['↑↓','navegar'], ['ESC','cerrar']].map(([k, v]) => (
            <span key={k}><span style={{ color: 'var(--text-secondary)' }}>{k}</span> {v}</span>
          ))}
        </div>
      </div>
    </div>
  )
}