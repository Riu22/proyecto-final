import React, { useId } from 'react'
import { useStore } from '../store/useStore.js'
import { useAnnounce } from '../hooks/useAnnounce.js'
import { ALL_TAGS, SORT_OPTIONS } from '../utils/constants.js'

const btnBase = {
  fontFamily: 'var(--font-mono)', fontSize: '0.7rem',
  padding: '3px 10px', background: 'transparent',
  border: '1px solid var(--border-dim)',
  color: 'var(--text-secondary)', cursor: 'pointer',
  borderRadius: 2, letterSpacing: '0.05em',
  transition: 'all 120ms ease', whiteSpace: 'nowrap',
}
const btnActive = {
  ...btnBase,
  background: 'color-mix(in srgb, var(--accent-gold) 15%, transparent)',
  borderColor: 'var(--accent-gold)', color: 'var(--accent-gold)',
}

export default function ControlsBar() {
  const announce     = useAnnounce()
  const currentTag   = useStore((s) => s.currentTag)
  const currentLevel = useStore((s) => s.currentLevel)
  const sortStat     = useStore((s) => s.sortStat)
  const sortDir      = useStore((s) => s.sortDir)
  const filteredCount= useStore((s) => s.filteredChampions.length)
  const setTag       = useStore((s) => s.setTag)
  const setLevel     = useStore((s) => s.setLevel)
  const setSortStat  = useStore((s) => s.setSortStat)
  const toggleSortDir= useStore((s) => s.toggleSortDir)
  const levelId      = useId()

  function handleTagClick(tag) {
    setTag(tag)
    const label = tag === 'All' ? 'Todos los campeones' : tag
    announce(`Filtro: ${label}. ${filteredCount} resultados.`)
  }

  function handleTagKeyDown(e, tag, idx) {
    const btns = document.querySelectorAll('[data-tagbtn]')
    if (e.key === 'ArrowRight') { e.preventDefault(); btns[Math.min(idx + 1, btns.length - 1)]?.focus() }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); btns[Math.max(idx - 1, 0)]?.focus() }
  }

  function handleLevelChange(e) {
    const lvl = parseInt(e.target.value, 10)
    setLevel(lvl)
    announce(`Nivel ${lvl}`)
  }

  function handleSortDir() {
    toggleSortDir()
    announce(`Orden: ${sortDir === 'asc' ? 'descendente' : 'ascendente'}`)
  }

  return (
    <section
      id="controls"
      aria-label="Filtros y controles"
      style={{
        background: 'var(--bg-deep)',
        borderBottom: '1px solid var(--border-dim)',
        padding: '0.75rem 1.5rem',
        display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap',
      }}
    >
      <div
        role="group"
        aria-label="Filtrar por clase de campeón"
        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
      >
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Clase:
        </span>
        <div role="radiogroup" style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
          {ALL_TAGS.map((tag, idx) => {
            const isActive = tag === currentTag
            return (
              <button
                key={tag}
                data-tagbtn
                role="radio"
                aria-checked={isActive}
                style={isActive ? btnActive : btnBase}
                onClick={() => handleTagClick(tag)}
                onKeyDown={(e) => handleTagKeyDown(e, tag, idx)}
              >
                {tag === 'All' ? 'Todos' : tag}
              </button>
            )
          })}
        </div>
      </div>

      <div aria-hidden="true" style={{ width: 1, height: 24, background: 'var(--border-dim)' }} />

      <div role="group" aria-label="Nivel del campeón" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <label
          htmlFor={levelId}
          style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}
        >
          Nivel:
        </label>
        <input
          id={levelId}
          type="range"
          min={1} max={18}
          value={currentLevel}
          onChange={handleLevelChange}
          style={{ width: 120 }}
          aria-valuemin={1}
          aria-valuemax={18}
          aria-valuenow={currentLevel}
          aria-valuetext={`Nivel ${currentLevel}`}
        />
        <span
          aria-live="polite"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: 'var(--accent-cyan)', minWidth: 24, textAlign: 'center' }}
        >
          {currentLevel}
        </span>
      </div>

      <div aria-hidden="true" style={{ width: 1, height: 24, background: 'var(--border-dim)' }} />

      <div role="group" aria-label="Ordenar lista de campeones" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Ordenar:
        </span>
        <select
          value={sortStat}
          onChange={(e) => setSortStat(e.target.value)}
          aria-label="Ordenar lista por estadística"
          style={{
            fontFamily: 'var(--font-mono)', fontSize: '0.75rem',
            background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
            color: 'var(--text-primary)', padding: '4px 8px',
            borderRadius: 2, cursor: 'pointer',
          }}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button
          onClick={handleSortDir}
          aria-label={`Dirección de orden: ${sortDir === 'asc' ? 'ascendente' : 'descendente'}. Hacer clic para cambiar.`}
          aria-pressed={sortDir === 'desc'}
          style={btnBase}
        >
          {sortDir === 'asc' ? '▲ ASC' : '▼ DESC'}
        </button>
      </div>
    </section>
  )
}
