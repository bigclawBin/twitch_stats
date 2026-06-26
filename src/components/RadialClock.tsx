import type { ChannelStats } from '../types'
import { Section } from './ui/Card'
import { withAlpha } from '../lib/colors'
import { hourLabel } from '../lib/insights'

export function RadialClock({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const accent = stats.accent
  const radial = stats.radial
  const max = Math.max(1, ...radial.map((r) => r.sessions))
  const size = 240
  const cx = size / 2
  const cy = size / 2
  const r0 = 46
  const rMax = 108

  const primeHour = radial.reduce((a, b) => (b.sessions > a.sessions ? b : a), radial[0])

  return (
    <Section title="Часы активности (24ч)" subtitle="Активность по часам суток" icon="🕛" delay={delay}>
      <div className="grid place-items-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={cx} cy={cy} r={rMax} fill="none" stroke="rgba(255,255,255,0.06)" />
          <circle cx={cx} cy={cy} r={r0} fill="none" stroke="rgba(255,255,255,0.06)" />
          {radial.map((slot) => {
            const angle = (slot.hour / 24) * Math.PI * 2 - Math.PI / 2
            const len = r0 + (slot.sessions / max) * (rMax - r0)
            const x1 = cx + r0 * Math.cos(angle)
            const y1 = cy + r0 * Math.sin(angle)
            const x2 = cx + len * Math.cos(angle)
            const y2 = cy + len * Math.sin(angle)
            return (
              <line
                key={slot.hour} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={withAlpha(accent, slot.sessions ? 0.55 + 0.45 * (slot.sessions / max) : 0.12)}
                strokeWidth={6} strokeLinecap="round"
              >
                <title>{`${slot.hour}:00 — стримов: ${slot.sessions}`}</title>
              </line>
            )
          })}
          {[0, 6, 12, 18].map((h) => {
            const angle = (h / 24) * Math.PI * 2 - Math.PI / 2
            const x = cx + (rMax + 14) * Math.cos(angle)
            const y = cy + (rMax + 14) * Math.sin(angle)
            return (
              <text key={h} x={x} y={y} fill="#94a3b8" fontSize={11} textAnchor="middle" dominantBaseline="middle">
                {h === 0 ? '00' : h}
              </text>
            )
          })}
          <text x={cx} y={cy - 6} fill="#fff" fontSize={13} fontWeight={700} textAnchor="middle">
            {hourLabel(primeHour.hour)}
          </text>
          <text x={cx} y={cy + 12} fill="#94a3b8" fontSize={9} textAnchor="middle">
            пик
          </text>
        </svg>
      </div>
    </Section>
  )
}
