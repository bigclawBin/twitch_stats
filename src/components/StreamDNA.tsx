import type { ChannelStats } from '../types'
import { Section } from './ui/Card'

export function StreamDNA({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  return (
    <Section
      title="ДНК стримов"
      subtitle="Каждый столбик — стрим · высота = длина · цвет = игра"
      icon="🧬"
      delay={delay}
    >
      <div className="flex h-28 items-end gap-[2px] overflow-x-auto rounded-xl bg-black/20 p-2">
        {stats.dna.map((s, i) => (
          <div
            key={i}
            title={`${s.game} · ${s.date}`}
            className="min-w-[3px] flex-1 rounded-t-[2px] transition-all hover:brightness-150"
            style={{ height: `${s.height * 100}%`, background: s.color }}
          />
        ))}
      </div>
    </Section>
  )
}
