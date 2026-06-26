import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { achTierColor } from '../lib/colors'

export function AchievementsGrid({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const unlocked = stats.achievements.filter((a) => a.unlocked)

  useEffect(() => {
    if (!unlocked.length) return
    const t = setTimeout(() => {
      confetti({
        particleCount: Math.min(120, unlocked.length * 14),
        spread: 75,
        origin: { y: 0.7 },
        colors: ['#9146FF', '#22d3ee', '#ff4fd8', '#a3e635', '#fbbf24'],
        disableForReducedMotion: true,
      })
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats.profile.login])

  return (
    <Section
      title="Ачивки"
      subtitle={`${unlocked.length} из ${stats.achievements.length} открыто`}
      icon="🏆"
      delay={delay}
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {stats.achievements.map((a) => {
          const color = achTierColor[a.tier]
          return (
            <div
              key={a.id}
              title={a.desc}
              className={`rounded-2xl border p-3 transition ${a.unlocked ? 'bg-white/[0.05]' : 'bg-white/[0.02] opacity-60'}`}
              style={{ borderColor: a.unlocked ? `${color}66` : 'rgba(255,255,255,0.08)' }}
            >
              <div className="flex items-center gap-2">
                <span className={`text-xl ${a.unlocked ? '' : 'grayscale'}`}>{a.icon}</span>
                <span className="text-sm font-semibold text-white">{a.name}</span>
              </div>
              <div className="mt-1 text-[0.7rem] leading-tight text-slate-400">{a.desc}</div>
              {!a.unlocked && (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/5">
                  <div className="h-full rounded-full" style={{ width: `${a.progress * 100}%`, background: color }} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
