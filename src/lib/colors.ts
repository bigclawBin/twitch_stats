import { hashString } from '../data/seededRandom'

// A vivid, well-spaced palette that reads well on the dark theme.
export const PALETTE = [
  '#9146FF', // twitch purple
  '#22d3ee', // cyan
  '#ff4fd8', // pink
  '#a3e635', // lime
  '#fbbf24', // amber
  '#fb7185', // rose
  '#60a5fa', // blue
  '#34d399', // emerald
  '#c084fc', // violet
  '#f59e0b', // orange
  '#2dd4bf', // teal
  '#f472b6', // fuchsia
  '#818cf8', // indigo
  '#4ade80', // green
]

/** Deterministic color for a game/category name. */
export function gameColor(name: string): string {
  if (!name) return PALETTE[0]
  return PALETTE[hashString(name.toLowerCase()) % PALETTE.length]
}

export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function tierColor(tier: string): string {
  switch (tier) {
    case 'Мифический':
      return '#ff4fd8'
    case 'Элита':
      return '#a855f7'
    case 'Признанный':
      return '#22d3ee'
    case 'Восходящая звезда':
      return '#a3e635'
    case 'Талант':
      return '#fbbf24'
    default:
      return '#9146FF'
  }
}

export const achTierColor: Record<string, string> = {
  bronze: '#cd7f32',
  silver: '#cbd5e1',
  gold: '#fbbf24',
  legendary: '#ff4fd8',
}
