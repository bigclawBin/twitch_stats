import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { withAlpha } from '../lib/colors'

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function ScheduleHeatmap({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const accent = stats.accent
  const max = Math.max(1, ...stats.heatmap.map((c) => c.sessions))

  return (
    <Section
      title="Когда стримит"
      subtitle={`Прайм-тайм: ${stats.primeTime}`}
      icon="🗓️"
      delay={delay}
    >
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[560px]">
          {/* hour axis */}
          <div className="mb-1 flex pl-9 text-[0.6rem] text-slate-500">
            {Array.from({ length: 24 }).map((_, h) => (
              <div key={h} className="flex-1 text-center">
                {h % 6 === 0 ? `${h}` : ''}
              </div>
            ))}
          </div>
          {DAYS.map((day, d) => (
            <div key={day} className="mb-[3px] flex items-center">
              <div className="w-9 shrink-0 text-[0.65rem] text-slate-500">{day}</div>
              <div className="flex flex-1 gap-[3px]">
                {Array.from({ length: 24 }).map((_, h) => {
                  const cell = stats.heatmap[d * 24 + h]
                  const s = cell?.sessions ?? 0
                  return (
                    <div
                      key={h}
                      title={`${day} ${h}:00 — стримов: ${s}`}
                      className="aspect-square flex-1 rounded-[3px] transition-transform hover:scale-125"
                      style={{
                        background: s ? withAlpha(accent, 0.18 + 0.82 * (s / max)) : 'rgba(255,255,255,0.03)',
                      }}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[0.65rem] text-slate-500">
        <span>реже</span>
        {[0.15, 0.4, 0.65, 0.9].map((o) => (
          <span key={o} className="h-3 w-3 rounded-[3px]" style={{ background: withAlpha(accent, o) }} />
        ))}
        <span>чаще</span>
      </div>
    </Section>
  )
}
