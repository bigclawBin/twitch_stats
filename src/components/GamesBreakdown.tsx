import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { compact, fmtInt } from '../lib/format'
import { withAlpha } from '../lib/colors'
import { tooltipStyle } from '../lib/chartStyle'

export function GamesBreakdown({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const top = stats.games.slice(0, 6)
  const otherHours = stats.games.slice(6).reduce((s, g) => s + g.hours, 0)
  const pieData = [
    ...top.map((g) => ({ name: g.name, value: +g.hours.toFixed(1), color: g.color })),
    ...(otherHours > 0.5 ? [{ name: 'Other', value: +otherHours.toFixed(1), color: '#475569' }] : []),
  ]
  const tableGames = stats.games.slice(0, 8)

  return (
    <Section
      title="Игры и категории"
      subtitle={`${stats.summary.uniqueGames} игр · топ: ${stats.games[0]?.name ?? '—'}`}
      icon="🎮"
      delay={delay}
    >
      <div className="grid items-center gap-4 md:grid-cols-2">
        <div className="relative h-[230px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%"
                innerRadius="58%" outerRadius="86%" paddingAngle={2} stroke="none"
              >
                {pieData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number, n) => [`${v} ч`, n as string]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <div className="text-center">
              <div className="font-display text-2xl font-bold text-white">{stats.summary.uniqueGames}</div>
              <div className="text-[0.65rem] uppercase tracking-wider text-slate-400">игр</div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {tableGames.map((g) => (
            <div key={g.name} className="flex items-center gap-3">
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: g.color }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm text-slate-200">{g.name}</span>
                  <span className="shrink-0 text-xs text-slate-400">{Math.round(g.hours)}h</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${Math.max(4, g.share * 100)}%`, background: g.color }} />
                </div>
              </div>
              <span className="w-14 shrink-0 text-right text-xs text-slate-500">
                {compact(g.avgMetric)} ср.
              </span>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
