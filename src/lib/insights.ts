import type { Insight } from '../types'
import type { Metrics } from './metricsTypes'
import { compact, fmtInt } from './format'

// ---------------------------------------------------------------------------
//  Pure statistics
// ---------------------------------------------------------------------------

export function mean(xs: number[]): number {
  if (!xs.length) return 0
  return xs.reduce((s, x) => s + x, 0) / xs.length
}

export function median(xs: number[]): number {
  if (!xs.length) return 0
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2
}

export function std(xs: number[]): number {
  if (xs.length < 2) return 0
  const m = mean(xs)
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)))
}

export function linregSlope(ys: number[]): number {
  const n = ys.length
  if (n < 2) return 0
  const xm = (n - 1) / 2
  const ym = mean(ys)
  let num = 0
  let den = 0
  for (let i = 0; i < n; i++) {
    num += (i - xm) * (ys[i] - ym)
    den += (i - xm) ** 2
  }
  return den === 0 ? 0 : num / den
}

export function pearson(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length)
  if (n < 3) return 0
  const mx = mean(xs)
  const my = mean(ys)
  let num = 0
  let dx = 0
  let dy = 0
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx
    const b = ys[i] - my
    num += a * b
    dx += a * a
    dy += b * b
  }
  const d = Math.sqrt(dx * dy)
  return d === 0 ? 0 : num / d
}

/** Herfindahl–Hirschman concentration index, 0..1 (1 = everything in one bucket). */
export function herfindahl(shares: number[]): number {
  const total = shares.reduce((s, x) => s + x, 0)
  if (total <= 0) return 0
  return shares.reduce((s, x) => s + (x / total) ** 2, 0)
}

/** Shannon entropy of a distribution, normalized 0..1. */
export function normEntropy(counts: number[]): number {
  const total = counts.reduce((s, x) => s + x, 0)
  if (total <= 0) return 0
  const nonzero = counts.filter((c) => c > 0)
  if (nonzero.length <= 1) return 0
  let h = 0
  for (const c of nonzero) {
    const p = c / total
    h -= p * Math.log2(p)
  }
  return h / Math.log2(nonzero.length)
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

export function logScore(value: number, midpoint: number): number {
  if (value <= 0) return 0
  const r = Math.log10(value + 1) / Math.log10(midpoint + 1)
  return clamp(r * 60, 0, 100)
}

const DAYNAMES = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье']

export function hourLabel(h: number): string {
  return `${h}:00`
}

export function primeTimeText(day: number, hour: number): string {
  return `${DAYNAMES[day]} ~${hour}:00`
}

// ---------------------------------------------------------------------------
//  Insight cards
// ---------------------------------------------------------------------------

export function buildInsights(m: Metrics): Insight[] {
  const out: Insight[] = []
  const ml = m.metricLabel

  // Momentum
  const g = m.growthPct
  if (g > 8) {
    out.push({
      id: 'momentum', icon: '📈', title: 'Моментум', value: `+${Math.round(g)}%`,
      detail: `Динамика ${ml} идёт вверх от стрима к стриму. Канал на подъёме.`, tone: 'up',
    })
  } else if (g < -8) {
    out.push({
      id: 'momentum', icon: '📉', title: 'Моментум', value: `${Math.round(g)}%`,
      detail: `Динамика ${ml} проседает — пора освежить формат?`, tone: 'down',
    })
  } else {
    out.push({
      id: 'momentum', icon: '➡️', title: 'Моментум', value: 'Стабильно',
      detail: `Динамика ${ml} ровная — надёжный, стабильный канал.`, tone: 'neutral',
    })
  }

  // Golden hour
  out.push({
    id: 'golden', icon: '⭐', title: 'Золотой час', value: primeTimeText(m.primeDay, m.primeHour),
    detail: 'Слот, где канал активнее всего и собирает больше всего народу.', tone: 'info',
  })

  // Game loyalty
  const hhi = m.gameHHI
  if (hhi > 0.55) {
    out.push({
      id: 'loyalty', icon: '🎯', title: 'Верность игре', value: 'Моноигрок',
      detail: `${Math.round(m.topGameShare * 100)}% времени уходит в ${m.topGame}. Настоящий специалист.`, tone: 'info',
    })
  } else if (hhi < 0.25) {
    out.push({
      id: 'loyalty', icon: '🎲', title: 'Верность игре', value: 'Гремлин разнообразия',
      detail: `Размазан по ${m.uniqueGames} играм — двух одинаковых стримов не бывает.`, tone: 'info',
    })
  } else {
    out.push({
      id: 'loyalty', icon: '🎮', title: 'Верность игре', value: 'Баланс',
      detail: `Любимая игра (${m.topGame}) и здоровое разнообразие вокруг.`, tone: 'info',
    })
  }

  // Length ↔ viewers correlation
  const c = m.lengthViewerCorr
  if (Math.abs(c) > 0.2) {
    out.push({
      id: 'corr', icon: c > 0 ? '⏱️' : '⌛', title: 'Длина vs аудитория',
      value: c > 0 ? 'Дольше = больше' : 'Короче = больше',
      detail: c > 0
        ? `Длинные стримы собирают больше ${ml} (r=${c.toFixed(2)}).`
        : `На марафонах аудитория тает (r=${c.toFixed(2)}). Короче — выгоднее.`,
      tone: 'info',
    })
  }

  // Next stream prediction
  const cadence = m.streamsPerWeek
  if (cadence > 0.5 && m.currentGapDays < 14) {
    const avgGap = 7 / Math.max(cadence, 0.1)
    const due = Math.max(0, avgGap - m.currentGapDays)
    const when = due < 0.6 ? 'скорее всего сегодня' : due < 1.6 ? 'вероятно завтра' : `примерно через ${Math.round(due)} дн.`
    out.push({
      id: 'predict', icon: '🔮', title: 'Следующий стрим', value: when,
      detail: `Исходя из ритма ~${cadence.toFixed(1)} стр./нед.`, tone: 'info',
    })
  }

  // Schedule predictability
  out.push({
    id: 'predictable', icon: '🗓️', title: 'Расписание', value: `предсказуемо на ${Math.round(m.consistencyScore)}%`,
    detail: m.consistencyScore > 65
      ? 'По нему можно сверять часы.'
      : m.consistencyScore > 40
        ? 'Слегка регулярное — гибко, но предсказуемо.'
        : 'Великолепно непредсказуемо. Включай уведомления!',
    tone: 'info',
  })

  // Reach / delivered
  out.push({
    id: 'delivered', icon: '📡', title: 'Отдано контента', value: `${compact(m.hoursWatchedDelivered)} ч`,
    detail: `Всего зрителе-часов — это ~${fmtInt(Math.round(m.hoursWatchedDelivered / 8760))}+ лет внимания.`,
    tone: 'up',
  })

  return out
}
