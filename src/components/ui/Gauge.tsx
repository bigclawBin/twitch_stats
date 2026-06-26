import { withAlpha } from '../../lib/colors'

/** Compact 0–100 ring gauge. */
export function Gauge({
  value, color, size = 96, label,
}: {
  value: number
  color: string
  size?: number
  label?: string
}) {
  const stroke = 9
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(100, value))
  const offset = c * (1 - v / 100)

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)', filter: `drop-shadow(0 0 6px ${withAlpha(color, 0.6)})` }}
        />
      </svg>
      <div className="absolute grid place-items-center text-center">
        <span className="font-display text-xl font-bold text-white">{Math.round(v)}</span>
        {label && <span className="text-[0.6rem] text-slate-400">{label}</span>}
      </div>
    </div>
  )
}
