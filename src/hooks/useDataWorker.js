/**
 * @fileoverview useDataWorker — manages the Web Worker lifecycle.
 * Spawns the worker, handles messages, and wires results into Zustand.
 * Implements Stale-While-Revalidate with IndexedDB via idb-keyval.
 */
import { useEffect, useRef, useCallback } from 'react'
import { get as idbGet, set as idbSet } from 'idb-keyval'
import { useStore } from '../store/useStore.js'
import { useToast } from './useToast.js'

export function useDataWorker() {
  const workerRef = useRef(null)
  const toast = useToast()

  const setChampions  = useStore((s) => s.setChampions)
  const setVersion    = useStore((s) => s.setVersion)
  const setComputed   = useStore((s) => s.setComputedStats)
  const setStatus     = useStore((s) => s.setStatus)
  const setCacheMsg   = useStore((s) => s.setCacheMsg)
  const setWorkerMsg  = useStore((s) => s.setWorkerMsg)

  // ─── Request stats computation ───────────────────────────────────────────
  const computeStats = useCallback((champions, level) => {
    workerRef.current?.postMessage({
      type: 'COMPUTE_STATS',
      payload: { champions, level },
    })
  }, [])

  useEffect(() => {
    // Create worker via Vite's native worker import
    const worker = new Worker(
      new URL('../workers/dataWorker.js', import.meta.url),
      { type: 'module' }
    )
    workerRef.current = worker
    setWorkerMsg('Worker: iniciando...')

    // ─── Worker message handler ────────────────────────────────────────────
    worker.addEventListener('message', async ({ data }) => {
      const { type, payload } = data

      if (type === 'VERSION') {
        setVersion(payload)
        setStatus(`v${payload} detectado`, 'active')
        setWorkerMsg(`Worker: activo`)
      }

      if (type === 'CHAMPIONS_READY') {
        setChampions(payload)
        setStatus(`${payload.length} campeones listos`, 'active')
        // Persist to IndexedDB (async, non-blocking)
        try {
          await idbSet('lol:champions', payload)
          await idbSet('lol:version',   useStore.getState().version)
          setCacheMsg('Cache: IDB ✓')
        } catch { setCacheMsg('Cache: error IDB') }
      }

      if (type === 'STATS_COMPUTED') {
        setComputed(payload)
      }

      if (type === 'ERROR') {
        setStatus(`Error de red: ${payload}`, 'warn')
        toast(`Error al cargar. Usando caché...`, 'warn')
        // Fallback to IndexedDB cache
        try {
          const cached = await idbGet('lol:champions')
          if (cached?.length) {
            setChampions(cached)
            setCacheMsg('Cache: IDB (offline)')
            setStatus(`${cached.length} champs (offline)`, 'warn')
          }
        } catch { /* no cache available */ }
      }
    })

    worker.addEventListener('error', (e) => {
      setStatus(`Worker error: ${e.message}`, 'warn')
    })

    // ─── Stale-While-Revalidate ────────────────────────────────────────────
    async function init() {
      setStatus('Verificando caché...', 'warn')
      // 1. Try to serve from IndexedDB immediately
      try {
        const cached = await idbGet('lol:champions')
        if (cached?.length) {
          setChampions(cached)
          setCacheMsg('Cache: IDB ✓')
          setStatus(`${cached.length} champs (cache)`, 'active')
          toast('Datos cargados desde caché. Revalidando...', 'info')
        }
      } catch { /* first load */ }

      // 2. Always fetch fresh data in background (revalidate)
      setWorkerMsg('Worker: buscando...')
      worker.postMessage({ type: 'FETCH_CHAMPIONS' })
    }

    init()

    return () => worker.terminate()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { computeStats }
}
