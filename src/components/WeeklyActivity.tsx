import {
  Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Cell,
} from 'recharts'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { withAlpha } from '../lib/colors'
import { tooltipStyle, axisTick, gridStroke } from '../lib/chartStyle'

export function WeeklyActivity({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const accent = stats.accent
  const data = stats.weekly

  return (
    <Section
      title="Активность по неделям"
      subtitle="Часы в эфире за 12 недель"
      icon="📅"
      delay={delay}
    >
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid stroke={gridStroke} vertical={false} />
            <XAxis dataKey="label" tick={axisTick} tickLine={false} axisLine={false} />
            <YAxis tick={axisTick} width={36} tickLine={false} axisLine={false} />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              formatter={(v: number, _n, p) => [`${v} ч · ${p.payload.streams} стр.`, 'Неделя']}
            />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={34}>
              {data.map((_, i) => (
                <Cell key={i} fill={withAlpha(accent, 0.45 + 0.45 * (i / data.length))} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Section>
  )
}
