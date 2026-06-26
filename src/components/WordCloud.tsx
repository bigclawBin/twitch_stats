import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { gameColor } from '../lib/colors'

export function WordCloud({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const words = stats.vocabulary
  const max = words[0]?.weight ?? 1
  const min = words[words.length - 1]?.weight ?? 1

  return (
    <Section
      title="Фирменная лексика"
      subtitle="Слова, которые чаще всего в заголовках"
      icon="💬"
      delay={delay}
    >
      {words.length ? (
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2">
          {words.map((w) => {
            const t = max === min ? 0.6 : (w.weight - min) / (max - min)
            const size = 13 + t * 26
            return (
              <span
                key={w.text}
                className="font-display font-semibold leading-tight transition-transform hover:scale-110"
                style={{ fontSize: size, color: gameColor(w.text), opacity: 0.55 + t * 0.45 }}
                title={`${w.text} · ${w.weight}×`}
              >
                {w.text}
              </span>
            )
          })}
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-slate-500">Недостаточно заголовков для облака слов.</p>
      )}
    </Section>
  )
}
