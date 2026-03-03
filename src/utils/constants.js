export const MAX_SELECTED = 6

export const ALL_TAGS = ['All', 'Fighter', 'Tank', 'Mage', 'Assassin', 'Support', 'Marksman']

export const STATS_DEF = [
  { key: 'hp',           label: 'HP',                   unit: '',   growthKey: 'hpperlevel' },
  { key: 'hpregen',      label: 'Regen HP / 5s',        unit: '',   growthKey: 'hpregenperlevel' },
  { key: 'mp',           label: 'Mana',                 unit: '',   growthKey: 'mpperlevel' },
  { key: 'mpregen',      label: 'Regen Mana / 5s',      unit: '',   growthKey: 'mpregenperlevel' },
  { key: 'armor',        label: 'Armadura',             unit: '',   growthKey: 'armorperlevel' },
  { key: 'spellblock',   label: 'Resistencia Mágica',   unit: '',   growthKey: 'spellblockperlevel' },
  { key: 'attackdamage', label: 'Daño de Ataque',       unit: '',   growthKey: 'attackdamageperlevel' },
  { key: 'attackspeed',  label: 'Vel. de Ataque',       unit: '',   growthKey: 'attackspeedperlevel' },
  { key: 'movespeed',    label: 'Vel. de Movimiento',   unit: '',   growthKey: null },
  { key: 'attackrange',  label: 'Rango de Ataque',      unit: '',   growthKey: null },
  { key: 'crit',         label: 'Prob. Crítico',        unit: '%',  growthKey: 'critperlevel' },
]

export const SORT_OPTIONS = [
  { value: 'name',        label: 'Nombre' },
  { value: 'hp',          label: 'HP' },
  { value: 'mp',          label: 'Mana' },
  { value: 'armor',       label: 'Armadura' },
  { value: 'spellblock',  label: 'Res. Mágica' },
  { value: 'attackdamage', label: 'Daño Ataque' },
  { value: 'attackspeed', label: 'Vel. Ataque' },
  { value: 'movespeed',   label: 'Vel. Movimiento' },
  { value: 'hpregen',     label: 'Regen HP' },
]

export const DDRAGON_BASE = 'https://ddragon.leagueoflegends.com'
