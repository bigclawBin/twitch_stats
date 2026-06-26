import { useState } from 'react'
import type { ChannelStats } from '../types'
import { Reveal } from './ui/Reveal'
import { compact, fmtInt } from '../lib/format'

export function WrappedCard({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const w = stats.wrapped
  const p = stats.profile
  const [copied, setCopied] = useState(false)

  const summary =
    `${p.displayName} на Twitch — ${stats.score.tier} (сила ${stats.score.overall}). ` +
    `${fmtInt(w.totalHours)} ч за ${fmtInt(w.totalStreams)} стримов, главная игра: ${w.topGame}. ` +
    `Психотип: ${w.personality} ${w.animal}. ${compact(w.followers)} фолловеров. · via StreamScope`

  function copy() {
    navigator.clipboard?.writeText(summary).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  const items = [
    { label: 'Топ-игра', value: w.topGame },
    { label: 'Часов в эфире', value: fmtInt(w.totalHours) },
    { label: 'Стримов', value: fmtInt(w.totalStreams) },
    { label: 'Фолловеров', value: compact(w.followers) },
  ]

  return (
    <Reveal delay={delay}>
      <div className="relative overflow-hidden rounded-3xl p-6 text-white shadow-glow sm:p-8">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-twitch via-fuchsia-600 to-accent-cyan opacity-90" />
        <div className="absolute inset-0 -z-10 opacity-30 bg-grid-faint [background-size:30px_30px]" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">StreamScope · Итоги</div>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">@{p.login}</h2>
          </div>
          <div className="text-5xl">{w.animal}</div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {items.map((it) => (
            <div key={it.label}>
              <div className="font-display text-2xl font-bold leading-tight">{it.value}</div>
              <div className="text-xs uppercase tracking-wider text-white/70">{it.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-medium">{w.personality}</span>
          <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-medium">{w.tier}</span>
          <button
            onClick={copy}
            className="ml-auto rounded-full bg-white/90 px-4 py-1.5 text-sm font-semibold text-ink-900 transition hover:bg-white"
          >
            {copied ? '✓ Скопировано!' : 'Скопировать итоги'}
          </button>
        </div>
      </div>
    </Reveal>
  )
}
