import React from 'react'
import { useStore } from '../store/useStore.js'

export default function StatusBar() {
  const statusMsg  = useStore((s) => s.statusMsg)
  const statusType = useStore((s) => s.statusType)
  const cacheMsg   = useStore((s) => s.cacheMsg)
  const workerMsg  = useStore((s) => s.workerMsg)
  const version    = useStore((s) => s.version)

  const dotColor = statusType === 'active' ? 'var(--accent-green)' : statusType === 'warn' ? 'var(--accent-gold)' : 'var(--text-muted)'

  return (
    <footer
      role="contentinfo"
      aria-label="Estado de la aplicación"
      style={{
        background: 'var(--bg-deep)',
        borderTop: '1px solid var(--border-dim)',
        padding: '0.25rem 1.5rem',
        display: 'flex', alignItems: 'center', gap: '1.5rem',
        height: 28, flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
        <div
          aria-hidden="true"
          style={{
            width: 6, height: 6, borderRadius: '50%',
            background: dotColor,
            animation: statusType === 'active' ? 'statusPulse 2s infinite' : 'none',
          }}
        />
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          {statusMsg}
        </span>
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)' }}>{cacheMsg}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)' }}>{workerMsg}</span>
      {version && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
          DDragon v{version}
        </span>
      )}
    </footer>
  )
}
