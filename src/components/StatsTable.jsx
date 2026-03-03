import React, { useRef } from 'react'
import { useStore } from '../store/useStore.js'
import { useGridNav } from '../hooks/useKeyboardNav.js'
import { STATS_DEF } from '../utils/constants.js'
import { formatStatValue, statColorClass } from '../utils/statCompute.js'

function EmptyState() {
  return (
    <div
      role="status"
      aria-label="Sin campeones seleccionados"
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '100%', gap: '1rem',
        color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
      }}
    >
      <div aria-hidden="true" style={{ fontSize: '3rem', opacity: 0.25 }}>◈</div>
      <div style={{ fontSize: '0.8rem', letterSpacing: '0.1em' }}>SELECCIONA CAMPEONES PARA COMPARAR</div>
      <div style={{ fontSize: '0.65rem', opacity: 0.5 }}>
        Haz clic en la lista izquierda · Máximo 6 campeones
      </div>
    </div>
  )
}

function SkeletonTable() {
  return (
    <table className="stats-table" aria-hidden="true">
      <thead>
        <tr>
          {['Estadística', 'Cargando...', '...'].map((h) => (
            <th key={h} scope="col" className={h === 'Estadística' ? 'col-sticky' : ''}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {STATS_DEF.map((s) => (
          <tr key={s.key} className="skeleton-row">
            <td className="cell-sticky">
              <div className="skeleton" style={{ width: 120, height: 10 }} />
            </td>
            <td><div className="skeleton" style={{ width: 60, height: 10 }} /></td>
            <td><div className="skeleton" style={{ width: 60, height: 10 }} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function StatsTable() {
  const scrollRef    = useRef(null)
  const computedStats = useStore((s) => s.computedStats)
  const selectedIds   = useStore((s) => s.selectedIds)
  const handleGridNav = useGridNav(computedStats.length + 1)
  const hasSelection = selectedIds.size > 0
  const hasData      = computedStats.length > 0
  const minMax = React.useMemo(() => {
    if (!hasData) return {}
    return Object.fromEntries(
      STATS_DEF.map(({ key }) => {
        const vals = computedStats.map((c) => c.scaled[key] ?? 0)
        return [key, { min: Math.min(...vals), max: Math.max(...vals) }]
      })
    )
  }, [computedStats])

  if (!hasSelection) return <EmptyState />
  if (!hasData)      return <div style={{ padding: '2rem' }}><SkeletonTable /></div>

  return (
    <div
      ref={scrollRef}
      style={{ height: '100%', overflow: 'auto' }}
      onKeyDown={handleGridNav}
      role="region"
      aria-label="Tabla comparativa de estadísticas base"
    >
      <table
        className="stats-table"
        role="grid"
        aria-label={`Comparación de estadísticas base — Nivel ${useStore.getState().currentLevel}`}
        aria-rowcount={STATS_DEF.length + 1}
        aria-colcount={computedStats.length + 1}
      >
        <thead>
          <tr role="row">
            <th
              scope="col"
              className="col-sticky"
              style={{ width: 200, minWidth: 160 }}
              aria-sort="none"
              tabIndex={0}
            >
              Estadística
            </th>
            {computedStats.map((champ) => (
              <th
                key={champ.id}
                scope="col"
                style={{ width: 160, minWidth: 130 }}
                tabIndex={0}
                aria-label={`Estadísticas de ${champ.name}`}
              >
                {champ.name}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {STATS_DEF.map(({ key, label, unit }, rowIdx) => {
            const mm = minMax[key] ?? { min: 0, max: 0 }
            const range = mm.max - mm.min

            return (
              <tr key={key} role="row" aria-rowindex={rowIdx + 2}>
                <td
                  className="cell-sticky"
                  role="rowheader"
                  scope="row"
                  aria-label={label}
                >
                  <strong>{label}</strong>
                  {unit && <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginLeft: 2 }}>{unit}</span>}
                </td>

                {computedStats.map((champ, colIdx) => {
                  const val      = champ.scaled[key] ?? 0
                  const display  = formatStatValue(key, val)
                  const colorCls = statColorClass(val, mm.min, mm.max, computedStats.length)
                  const pct      = range > 0 ? ((val - mm.min) / range) * 100 : 50

                  const barColor = colorCls === 'val-best'
                    ? 'var(--accent-green)'
                    : colorCls === 'val-worst'
                    ? 'var(--accent-red)'
                    : 'var(--accent-cyan)'

                  return (
                    <td
                      key={champ.id}
                      role="gridcell"
                      className={colorCls}
                      tabIndex={rowIdx === 0 && colIdx === 0 ? 0 : -1}
                      aria-colindex={colIdx + 2}
                      aria-label={`${champ.name} — ${label}: ${display}${unit}`}
                    >
                      <div>{display}{unit && <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginLeft: 2 }}>{unit}</span>}</div>
                      <div
                        className="stat-bar"
                        role="presentation"
                        aria-hidden="true"
                      >
                        <div
                          className="stat-bar-fill"
                          style={{ width: `${pct.toFixed(1)}%`, background: barColor }}
                        />
                      </div>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
