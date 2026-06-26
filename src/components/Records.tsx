import type { ChannelStats } from '../types'
import { Section } from './ui/Card'

export function Records({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  return (
    <Section title="Рекорды и вехи" subtitle="Личные рекорды и факты" icon="🏅" delay={delay}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.records.map((r) => (
          <div key={r.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
            <div className="text-xl">{r.icon}</div>
            <div className="mt-1 truncate font-display text-base font-bold text-white" title={r.value}>
              {r.value}
            </div>
            <div className="stat-label text-slate-400">{r.label}</div>
            {r.sub && <div className="mt-0.5 truncate text-xs text-slate-500">{r.sub}</div>}
          </div>
        ))}
      </div>
    </Section>
  )
}
