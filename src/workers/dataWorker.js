'use strict'

import { computeScaledStats } from '../utils/statCompute.js'

self.addEventListener('message', async ({ data }) => {
  const { type, payload } = data 

  if (type === 'FETCH_CHAMPIONS') {
    try {
      const vRes = await fetch('https://ddragon.leagueoflegends.com/api/versions.json')
      const versions = await vRes.json()
      const version = versions[0]

      const url = `https://ddragon.leagueoflegends.com/cdn/${version}/data/es_ES/champion.json`
      const res = await fetch(url)
      const raw = await res.json()

      const champions = Array.from(Object.values(raw.data ?? {})).map(c => ({
        id: c.id,
        name: c.name,
        title: c.title,
        tags: c.tags,
        stats: c.stats,
        initial: c.name.slice(0, 2).toUpperCase(),
      }))

      self.postMessage({ type: 'VERSION', payload: version })
      self.postMessage({ type: 'CHAMPIONS_READY', payload: champions })
    } catch (err) {
      self.postMessage({ type: 'ERROR', payload: err.message })
    }
  }

  if (type === 'COMPUTE_STATS') {
    const { champions, level } = payload
    const result = champions.map(c => ({
      id:     c.id,
      name:   c.name,
      scaled: computeScaledStats(c.stats, level),
    }))
    self.postMessage({ type: 'STATS_COMPUTED', payload: result })
  }
})