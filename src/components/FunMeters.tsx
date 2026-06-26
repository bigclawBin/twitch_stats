import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { Gauge } from './ui/Gauge'

export function FunMeters({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  return (
    <Section title="Вайб-чек" subtitle="Абсолютно научные* шкалы" icon="🎛️" delay={delay}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.funMeters.map((m) => (
          <div key={m.id} className="flex flex-col items-center gap-2 text-center">
            <Gauge value={m.value} color={m.color} size={92} />
            <div>
              <div className="flex items-center justify-center gap-1 text-sm font-semibold text-white">
                <span>{m.emoji}</span>
                <span className="text-xs">{m.label}</span>
              </div>
              <div className="mt-0.5 text-[0.7rem] text-slate-400">{m.verdict}</div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-right text-[0.65rem] text-slate-600">*на самом деле нет</p>
    </Section>
  )
}
