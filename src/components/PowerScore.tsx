import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'

export function PowerScore({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const b = stats.score.breakdown
  const data = [
    { axis: 'Постоянство', v: b.consistency },
    { axis: 'Рост', v: b.growth },
    { axis: 'Вовлечённость', v: b.engagement },
    { axis: 'Охват', v: b.reach },
    { axis: 'Разнообразие', v: b.variety },
    { axis: 'Пик', v: b.peak },
  ]
  const color = stats.score.tierColor

  return (
    <Section
      title="Разбор силы канала"
      subtitle="Шесть осей, шкала 0–100"
      icon="🏅"
      delay={delay}
      right={
        <div className="text-right">
          <div className="font-display text-3xl font-bold" style={{ color }}>
            {stats.score.overall}
          </div>
          <div className="text-xs font-semibold" style={{ color }}>
            {stats.score.tier}
          </div>
        </div>
      }
    >
      <div className="h-[260px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="rgba(255,255,255,0.1)" />
            <PolarAngleAxis dataKey="axis" tick={{ fill: '#cbd5e1', fontSize: 11 }} />
            <Radar dataKey="v" stroke={color} fill={color} fillOpacity={0.35} strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </Section>
  )
}
