import type { ChannelStats } from '../types'

export function FactsMarquee({ stats }: { stats: ChannelStats }) {
  const facts = [...stats.facts, ...stats.facts] // duplicate for a seamless loop
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] py-3">
      <div className="flex w-max animate-marquee gap-10 group-hover:[animation-play-state:paused]">
        {facts.map((f, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap text-sm text-slate-300">
            <span>{f}</span>
            <span className="text-twitch-light">✦</span>
          </span>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-ink-900 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ink-900 to-transparent" />
    </div>
  )
}
