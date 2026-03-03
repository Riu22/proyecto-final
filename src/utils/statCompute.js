/**
 * @fileoverview Pure stat computation functions.
 * These run INSIDE the Web Worker — no DOM, no imports from React.
 */

/**
 * Official LoL growth scalar for a given level.
 * Formula: (level - 1) × (0.7025 + 0.0175 × (level - 1))
 * @param {number} level - 1–18
 * @returns {number}
 */
export function growthScalar(level) {
  if (level <= 1) return 0
  return (level - 1) * (0.7025 + 0.0175 * (level - 1))
}

/**
 * Compute all scaled stats for a champion at a given level.
 * @param {object} stats  - Raw stats object from Data Dragon
 * @param {number} level  - Target level (1–18)
 * @returns {object} Scaled stats keyed by stat name
 */
export function computeScaledStats(stats, level) {
  const g = growthScalar(level)
  const s = stats

  // Attack speed uses a different formula
  const asBase   = s.attackspeed ?? 0
  const asOffset = s.attackspeedoffset ?? 0
  const asPer    = (s.attackspeedperlevel ?? 0) / 100
  // If attackspeedoffset exists and ≠ 0 use ratio formula, else simple additive
  const attackspeed = asOffset !== 0
    ? +(asBase * (1 + asPer * (level - 1))).toFixed(4)
    : +(asBase + asPer * (level - 1)).toFixed(4)

  return {
    hp:           +(s.hp          + (s.hpperlevel          ?? 0) * g).toFixed(2),
    hpregen:      +(s.hpregen     + (s.hpregenperlevel      ?? 0) * g).toFixed(3),
    mp:           +(s.mp          + (s.mpperlevel           ?? 0) * g).toFixed(2),
    mpregen:      +(s.mpregen     + (s.mpregenperlevel      ?? 0) * g).toFixed(3),
    armor:        +(s.armor       + (s.armorperlevel         ?? 0) * g).toFixed(2),
    spellblock:   +(s.spellblock  + (s.spellblockperlevel   ?? 0) * g).toFixed(2),
    attackdamage: +(s.attackdamage + (s.attackdamageperlevel ?? 0) * g).toFixed(2),
    attackspeed,
    movespeed:    s.movespeed  ?? 0,
    attackrange:  s.attackrange ?? 0,
    crit:         +(s.crit + (s.critperlevel ?? 0) * (level - 1)).toFixed(1),
  }
}

/**
 * Format a stat value for display.
 * @param {string} key  - Stat key
 * @param {number} val  - Numeric value
 * @returns {string}
 */
export function formatStatValue(key, val) {
  if (key === 'attackspeed') return val.toFixed(3)
  if (key === 'hpregen' || key === 'mpregen') return val.toFixed(2)
  if (Number.isInteger(val)) return String(val)
  return (Math.round(val * 100) / 100).toFixed(2)
}

/**
 * Determine coloring class for a stat cell based on min/max.
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @param {number} champCount
 * @returns {'val-best'|'val-worst'|'val-num'}
 */
export function statColorClass(val, min, max, champCount) {
  if (champCount <= 1 || min === max) return 'val-num'
  if (val === max) return 'val-best'
  if (val === min) return 'val-worst'
  return 'val-num'
}
