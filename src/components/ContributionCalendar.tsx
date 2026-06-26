import type { ChannelStats, CalendarDay } from '../types'
import { Section } from './ui/Card'
import { withAlpha } from '../lib/colors'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function level(hours: number): number {
  if (hours <= 0) return 0
  if (hours < 2) return 1
  if (hours < 4) return 2
  if (hours < 7) return 3
  return 4
}

export function ContributionCalendar({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const accent = stats.accent
  const days = stats.calendar
  const first = new Date(days[0].date)
  const firstWeekday = (first.getDay() + 6) % 7 // Mon=0

  // bucket into week columns
  const weeks: (CalendarDay | null)[][] = []
  days.forEach((day, i) => {
    const gi = firstWeekday + i
    const col = Math.floor(gi / 7)
    const row = gi % 7
    if (!weeks[col]) weeks[col] = Array(7).fill(null)
    weeks[col][row] = day
  })

  const opacity = [0, 0.25, 0.5, 0.75, 1]
  const activeDays = days.filter((d) => d.sessions > 0).length

  // month labels: mark column where a new month starts
  const monthMarks: { col: number; label: string }[] = []
  let lastMonth = -1
  weeks.forEach((w, col) => {
    const firstReal = w.find((d) => d)
    if (firstReal) {
      const mo = new Date(firstReal.date).getMonth()
      if (mo !== lastMonth) {
        monthMarks.push({ col, label: MONTHS[mo] })
        lastMonth = mo
      }
    }
  })

  return (
    <Section
      title="Streaming calendar"
      subtitle={`${activeDays} active days in the last year`}
      icon="🟪"
      delay={delay}
    >
      <div className="overflow-x-auto pb-1">
        <div className="min-w-[680px]">
          <div className="mb-1 flex pl-1 text-[0.6rem] text-slate-500">
            {weeks.map((_, col) => {
              const mark = monthMarks.find((m) => m.col === col)
              return (
                <div key={col} className="w-[13px] text-left">
                  {mark ? mark.label : ''}
                </div>
              )
            })}
          </div>
          <div className="flex gap-[3px]">
            {weeks.map((week, col) => (
              <div key={col} className="flex flex-col gap-[3px]">
                {week.map((day, row) => {
                  const lv = day ? level(day.hours) : 0
                  return (
                    <div
                      key={row}
                      title={day ? `${day.date} — ${day.hours}h${day.sessions ? ` · ${day.sessions} stream(s)` : ''}` : ''}
                      className="h-[11px] w-[11px] rounded-[2px]"
                      style={{ background: lv ? withAlpha(accent, opacity[lv]) : 'rgba(255,255,255,0.04)' }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-[0.65rem] text-slate-500">
        <span>less</span>
        {opacity.slice(1).map((o) => (
          <span key={o} className="h-[11px] w-[11px] rounded-[2px]" style={{ background: withAlpha(accent, o) }} />
        ))}
        <span>more</span>
      </div>
    </Section>
  )
}
