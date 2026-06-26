import type { ChannelStats, Insight } from '../types'
import { Section } from './ui/Card'

const TONE: Record<Insight['tone'], string> = {
  up: 'text-emerald-300',
  down: 'text-rose-300',
  neutral: 'text-sky-300',
  info: 'text-twitch-light',
}

export function SmartInsights({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  return (
    <Section title="Умные инсайты" subtitle="Что тихо говорят цифры" icon="🔍" delay={delay}>
      <div className="grid gap-3 sm:grid-cols-2">
        {stats.insights.map((i) => (
          <div key={i.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center gap-2">
              <span className="text-lg">{i.icon}</span>
              <span className="stat-label text-slate-400">{i.title}</span>
            </div>
            <div className={`mt-1 font-display text-lg font-bold ${TONE[i.tone]}`}>{i.value}</div>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">{i.detail}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}
