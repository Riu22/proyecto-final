import React, { useState, useEffect, useCallback, useRef } from 'react'
import SiteHeader   from './components/SiteHeader.jsx'
import ControlsBar  from './components/ControlsBar.jsx'
import SelectionBar from './components/SelectionBar.jsx'
import ChampionList from './components/ChampionList.jsx'
import StatsTable   from './components/StatsTable.jsx'
import SearchModal  from './components/SearchModal.jsx'
import StatusBar    from './components/StatusBar.jsx'
import ToastRegion  from './components/ToastRegion.jsx'
import { useDataWorker } from './hooks/useDataWorker.js'
import { useStore } from './store/useStore.js'

const MOBILE_BREAKPOINT = 768

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(window.innerWidth <= MOBILE_BREAKPOINT)
  const { computeStats } = useDataWorker()

  const selectedIds  = useStore((s) => s.selectedIds)
  const allChampions = useStore((s) => s.allChampions)
  const currentLevel = useStore((s) => s.currentLevel)
  const setComputed  = useStore((s) => s.setComputedStats)

  const debounceRef = useRef(null)

  const handleComputeStats = useCallback((championsToCompute) => {
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (championsToCompute.length === 0) { setComputed([]); return }
      computeStats(championsToCompute, currentLevel)
    }, 80)
  }, [computeStats, currentLevel, setComputed])

  useEffect(() => {
    if (selectedIds.size > 0) {
      const selected = allChampions.filter((c) => selectedIds.has(c.id))
      handleComputeStats(selected)
    }
  }, [currentLevel])

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true) }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setIsMobile(entry.contentRect.width <= MOBILE_BREAKPOINT)
    })
    observer.observe(document.documentElement)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <div className="scan-lines" aria-hidden="true" />
      <div id="live-region"  aria-live="polite"   aria-atomic="true" className="sr-only" role="status" />
      <div id="alert-region" aria-live="assertive" aria-atomic="true" className="sr-only" role="alert" />

      <div style={{ display: 'grid', gridTemplateRows: 'auto auto auto 1fr auto', height: '100dvh', overflow: 'hidden' }}>
        <SiteHeader onOpenSearch={() => setSearchOpen(true)} />
        <ControlsBar />
        <SelectionBar onComputeStats={handleComputeStats} />

        <main
          role="main"
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '260px 1fr',
            gridTemplateRows: isMobile ? '200px 1fr' : '1fr',
            overflow: 'hidden',
            minHeight: 0,
          }}
        >
          <ChampionList onComputeStats={handleComputeStats} isMobile={isMobile} />
          <section
            id="stats-area"
            aria-label="Tabla comparativa de estadísticas"
            style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          >
            <StatsTable />
          </section>
        </main>

        <StatusBar />
      </div>

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} onComputeStats={handleComputeStats} />
      <ToastRegion />
    </>
  )
}