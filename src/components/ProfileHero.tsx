import type { ChannelStats } from '../types'
import { compact, formatDate } from '../lib/format'
import { withAlpha } from '../lib/colors'
import { CountUp } from './ui/CountUp'
import { Gauge } from './ui/Gauge'
import { SourceBadge } from './ui/SourceBadge'
import { TiltCard } from './ui/TiltCard'

function uptime(min: number): string {
  const h = Math.floor(min / 60)
  const m = Math.round(min % 60)
  return h ? `${h}h ${m}m` : `${m}m`
}

export function ProfileHero({ stats }: { stats: ChannelStats }) {
  const p = stats.profile
  const live = stats.live
  const accent = stats.accent

  return (
    <TiltCard max={4}>
      <div
        className="glass-strong relative overflow-hidden p-6 sm:p-8"
        style={{ boxShadow: `0 0 80px -30px ${withAlpha(accent, 0.7)}` }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full opacity-30 blur-3xl"
          style={{ background: accent }}
        />

        <div className="absolute right-5 top-5">
          <SourceBadge source={stats.source} />
        </div>

        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          {/* avatar */}
          <div className="relative shrink-0">
            <div
              className={`rounded-3xl p-[3px] ${live ? 'animate-pulse' : ''}`}
              style={{ background: live ? 'linear-gradient(135deg,#fb7185,#ff4fd8)' : `linear-gradient(135deg, ${accent}, #22d3ee)` }}
            >
              <img
                src={p.avatarUrl}
                alt={p.displayName}
                className="h-28 w-28 rounded-3xl object-cover sm:h-32 sm:w-32"
                referrerPolicy="no-referrer"
              />
            </div>
            {live && (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-red-500 px-3 py-0.5 text-xs font-bold text-white shadow-lg">
                ● LIVE
              </span>
            )}
          </div>

          {/* identity */}
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-3xl font-bold leading-tight gradient-text-animated sm:text-4xl">
              {p.displayName}
            </h1>
            <div className="mt-1 text-sm text-slate-400">@{p.login}</div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className="chip font-semibold"
                style={{ borderColor: withAlpha(accent, 0.4), color: '#fff' }}
              >
                {p.badge === 'Partner' ? '✔ Партнёр' : p.badge === 'Affiliate' ? '★ Аффилейт' : '● Стример'}
              </span>
              <span className="chip">💜 {compact(p.followers)} фолловеров</span>
              <span className="chip">🎂 {p.accountAgeText} на Twitch</span>
              <span className="chip">📅 с {new Date(p.createdAt).getFullYear()}</span>
            </div>

            {live && (
              <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-2xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                <span className="font-semibold text-red-300">🔴 В эфире</span>
                <span className="opacity-70">·</span>
                <span>{live.game}</span>
                <span className="opacity-70">·</span>
                <span>{compact(live.viewerCount)} смотрят</span>
                <span className="opacity-70">·</span>
                <span>аптайм {uptime(live.uptimeMinutes)}</span>
              </div>
            )}

            {p.description && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300/90 line-clamp-2">
                {p.description}
              </p>
            )}
          </div>

          {/* power score */}
          <div className="flex shrink-0 flex-col items-center gap-2 md:pl-4">
            <Gauge value={stats.score.overall} color={stats.score.tierColor} size={128} />
            <div className="text-center">
              <div className="stat-label text-slate-400">Сила канала</div>
              <div className="mt-1 font-display text-sm font-bold" style={{ color: stats.score.tierColor }}>
                {stats.score.tier}
              </div>
            </div>
          </div>
        </div>
      </div>
    </TiltCard>
  )
}
