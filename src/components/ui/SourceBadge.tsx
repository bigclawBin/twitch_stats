import type { DataSource } from '../../types'

export function SourceBadge({ source }: { source: DataSource }) {
  const live = source === 'live'
  return (
    <span
      className={`chip ${live ? 'border-emerald-400/30 text-emerald-300' : 'border-amber-400/30 text-amber-300'}`}
      title={live ? 'Реальные данные с Twitch, загружены прямо в браузере' : 'Детерминированные демо-данные, сгенерированы по нику'}
    >
      <span className={`h-2 w-2 rounded-full ${live ? 'bg-emerald-400' : 'bg-amber-400'} ${live ? 'animate-pulse' : ''}`} />
      {live ? 'Данные Twitch' : 'Демо-данные'}
    </span>
  )
}
