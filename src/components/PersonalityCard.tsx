import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { withAlpha } from '../lib/colors'

export function PersonalityCard({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const p = stats.personality
  const accent = p.accent

  return (
    <Section
      title="Психотип стримера"
      subtitle={`Тип ${p.code}`}
      icon="🧠"
      delay={delay}
      right={<span className="chip font-mono" style={{ borderColor: withAlpha(accent, 0.4) }}>{p.code}</span>}
    >
      <div className="flex items-center gap-4">
        <div
          className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl text-5xl"
          style={{ background: withAlpha(accent, 0.14), border: `1px solid ${withAlpha(accent, 0.3)}` }}
        >
          {p.animal}
        </div>
        <div>
          <div className="font-display text-xl font-bold text-white">{p.title}</div>
          <div className="text-sm text-slate-400">
            {p.animalName} · {p.tagline}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {p.axes.map((ax) => (
          <div key={ax.left}>
            <div className="mb-1 flex justify-between text-xs">
              <span className={ax.pick === 'left' ? 'font-semibold text-white' : 'text-slate-500'}>{ax.left}</span>
              <span className={ax.pick === 'right' ? 'font-semibold text-white' : 'text-slate-500'}>{ax.right}</span>
            </div>
            <div className="relative h-2 rounded-full bg-white/5">
              <div
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink-900"
                style={{ left: `${ax.value}%`, background: accent, boxShadow: `0 0 10px ${withAlpha(accent, 0.7)}` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-300/90">{p.blurb}</p>
    </Section>
  )
}
