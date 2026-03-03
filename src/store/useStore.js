import { create } from 'zustand'
import { MAX_SELECTED } from '../utils/constants.js'

export const useStore = create((set, get) => ({
  allChampions:      [],
  filteredChampions: [],
  displayChampions:  [],
  computedStats:     [],
  selectedIds: new Set(),
  currentTag:   'All',
  currentLevel: 1,
  sortStat:     'name',
  sortDir:      'asc',
  loading:       true,
  version:       null,
  statusMsg:     'Iniciando...',
  statusType:    'idle',
  cacheMsg:      'Cache: —',
  workerMsg:     'Worker: —',

  setChampions(champions) {
    const filtered = filterByTag(champions, get().currentTag)
    const display  = sortChampions(filtered, get().sortStat, get().sortDir)
    set({ allChampions: champions, filteredChampions: filtered, displayChampions: display, loading: false })
  },

  setVersion(v) { set({ version: v }) },

  setComputedStats(stats) { set({ computedStats: stats }) },

  setStatus(msg, type = 'idle') { set({ statusMsg: msg, statusType: type }) },
  setCacheMsg(msg)  { set({ cacheMsg: msg }) },
  setWorkerMsg(msg) { set({ workerMsg: msg }) },

  toggleChampion(id, onMaxExceeded) {
    const { selectedIds } = get()
    const next = new Set(selectedIds)
    if (next.has(id)) {
      next.delete(id)
    } else {
      if (next.size >= MAX_SELECTED) {
        onMaxExceeded?.()
        return false
      }
      next.add(id)
    }
    set({ selectedIds: next })
    return true
  },

  clearSelection() { set({ selectedIds: new Set(), computedStats: [] }) },

  setTag(tag) {
    const { allChampions, sortStat, sortDir } = get()
    const filtered = filterByTag(allChampions, tag)
    const display  = sortChampions(filtered, sortStat, sortDir)
    set({ currentTag: tag, filteredChampions: filtered, displayChampions: display })
  },

  setLevel(level) { set({ currentLevel: level }) },

  setSortStat(stat) {
    const { filteredChampions, sortDir } = get()
    const display = sortChampions(filteredChampions, stat, sortDir)
    set({ sortStat: stat, displayChampions: display })
  },

  toggleSortDir() {
    const { filteredChampions, sortStat, sortDir } = get()
    const next = sortDir === 'asc' ? 'desc' : 'asc'
    const display = sortChampions(filteredChampions, sortStat, next)
    set({ sortDir: next, displayChampions: display })
  },
}))

function filterByTag(champions, tag) {
  if (tag === 'All') return champions
  return champions.filter((c) => c.tags.includes(tag))
}

function sortChampions(champions, stat, dir) {
  const d = dir === 'asc' ? 1 : -1
  return [...champions].sort((a, b) => {
    if (stat === 'name') return d * a.name.localeCompare(b.name)
    return d * ((a.stats[stat] ?? 0) - (b.stats[stat] ?? 0))
  })
}
