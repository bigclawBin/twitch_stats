import type { ChannelStats } from '../types'
import { compact, fmtInt } from '../lib/format'
import { CountUp } from './ui/CountUp'
import { Reveal } from './ui/Reveal'

function Tile({
  icon, label, value, format, sub, delay,
}: {
  icon: string
  label: string
  value: number
  format: (n: number) => string
  sub?: string
  delay: number
}) {
  return (
    <Reveal delay={delay}>
      <div className="glass group h-full p-4 transition-colors hover:bg-white/[0.06]">
        <div className="flex items-center gap-2 text-slate-400">
          <span className="text-base">{icon}</span>
          <span className="stat-label">{label}</span>
        </div>
        <div className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          <CountUp value={value} format={format} />
        </div>
        {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
      </div>
    </Reveal>
  )
}

export function StatTiles({ stats }: { stats: ChannelStats }) {
  const s = stats.summary
  const tiles = [
    { icon: '💜', label: 'Фолловеры', value: s.followers, format: compact, sub: 'всего' },
    { icon: '⏱️', label: 'Часов в эфире', value: s.totalHours, format: (n: number) => fmtInt(n), sub: `${s.totalStreams} стримов` },
    { icon: '👁️', label: `Ср. ${stats.metricLabel}`, value: s.avgMetric, format: compact, sub: `пик ${compact(s.peakMetric)}` },
    { icon: '📡', label: 'Зрителе-часы', value: s.hoursWatchedDelivered, format: compact, sub: 'отдано' },
    { icon: '🗓️', label: 'В неделю', value: s.streamsPerWeek, format: (n: number) => n.toFixed(1), sub: `${s.daysStreamed} активных дней` },
    { icon: '🎬', label: 'Просмотры клипов', value: s.clipViews, format: compact, sub: `${s.clipCount} топ-клипов` },
  ]
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {tiles.map((t, i) => (
        <Tile key={t.label} {...t} delay={i * 0.05} />
      ))}
    </div>
  )
}
