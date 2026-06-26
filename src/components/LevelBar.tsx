import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { fmtInt } from '../lib/format'
import { CountUp } from './ui/CountUp'

export function LevelBar({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const l = stats.level
  return (
    <Section title="Уровень канала" subtitle={l.title} icon="⭐" delay={delay}>
      <div className="flex items-center gap-4">
        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-twitch to-twitch-dark shadow-glow">
          <CountUp value={l.level} className="font-display text-2xl font-bold text-white" />
        </div>
        <div className="flex-1">
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>Ур. {l.level}</span>
            <span>Ур. {l.level + 1}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-twitch-light to-accent-cyan transition-all duration-1000"
              style={{ width: `${l.progress * 100}%` }}
            />
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {fmtInt(l.xpInLevel)} / {fmtInt(l.xpForNext)} XP · всего {fmtInt(l.xp)}
          </div>
        </div>
      </div>
    </Section>
  )
}
