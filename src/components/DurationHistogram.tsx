import {
  Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell,
} from 'recharts'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { humanHours } from '../lib/format'
import { PALETTE } from '../lib/colors'
import { tooltipStyle, axisTick, gridStroke } from '../lib/chartStyle'

export function DurationHistogram({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const data = stats.durations

  return (
    <Section
      title="Длительность стримов"
      subtitle={`Сред. ${humanHours(stats.summary.avgStreamHours)} · макс ${humanHours(stats.summary.longestStreamHours)}`}
      icon="⏳"
      delay={delay}
    >
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid stroke={gridStroke} vertical={false} />
            <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} />
            <YAxis tick={axisTick} width={32} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              formatter={(v: number) => [`${v} стримов`, 'Кол-во']}
            />
            <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[(i + 1) % PALETTE.length]} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Section>
  )
}
