import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { compact, relativeTime } from '../lib/format'

export function TopClips({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  return (
    <Section
      title="Топ-клипы"
      subtitle={`всего ${compact(stats.summary.clipViews)} просмотров`}
      icon="🎬"
      delay={delay}
    >
      {stats.clips.length ? (
        <ol className="space-y-1.5">
          {stats.clips.map((c, i) => {
            const inner = (
              <>
                <span className="w-5 shrink-0 text-center font-display text-sm font-bold text-slate-500">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm text-slate-100 group-hover:text-white">{c.title}</div>
                  <div className="truncate text-xs text-slate-500">
                    {c.game ? `${c.game} · ` : ''}клипанул {c.curator} · {relativeTime(c.createdAt)}
                  </div>
                </div>
                <span className="shrink-0 font-display text-sm font-semibold text-twitch-light">{compact(c.viewCount)}</span>
              </>
            )
            return (
              <li key={c.id}>
                {c.url ? (
                  <a
                    href={c.url} target="_blank" rel="noreferrer"
                    className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/5"
                  >
                    {inner}
                  </a>
                ) : (
                  <div className="group flex items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/5">{inner}</div>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="py-6 text-center text-sm text-slate-500">Клипов не найдено.</p>
      )}
    </Section>
  )
}
