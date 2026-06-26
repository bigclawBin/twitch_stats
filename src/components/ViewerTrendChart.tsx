import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { compact, fmtInt, formatDate } from '../lib/format'
import { tooltipStyle, axisTick, gridStroke } from '../lib/chartStyle'

export function ViewerTrendChart({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const accent = stats.accent
  const data = stats.trend.map((t) => ({
    ts: t.ts,
    label: `${new Date(t.ts).getMonth() + 1}/${new Date(t.ts).getDate()}`,
    metric: t.metric,
    game: t.game,
    full: formatDate(t.date),
  }))

  return (
    <Section
      title={`${stats.metricTitle} по времени`}
      subtitle={`${stats.metricLabel} по стримам · всего ${stats.trend.length}`}
      icon="📈"
      delay={delay}
    >
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -8 }}>
            <defs>
              <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.55} />
                <stop offset="100%" stopColor={accent} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={gridStroke} vertical={false} />
            <XAxis dataKey="label" tick={axisTick} minTickGap={42} tickLine={false} axisLine={false} />
            <YAxis tick={axisTick} tickFormatter={(v) => compact(v)} width={44} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ stroke: accent, strokeOpacity: 0.3 }}
              formatter={(v: number) => [fmtInt(v), stats.metricLabel]}
              labelFormatter={(_, pl) => {
                const p = pl?.[0]?.payload
                return p ? `${p.full} · ${p.game}` : ''
              }}
            />
            <Area
              type="monotone" dataKey="metric" stroke={accent} strokeWidth={2}
              fill="url(#trendFill)" dot={false} activeDot={{ r: 4, fill: accent }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Section>
  )
}
