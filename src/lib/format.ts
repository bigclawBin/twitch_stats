// Small formatting helpers (Russian locale) used across the dashboard.

export function compact(n: number, digits = 1): string {
  if (!isFinite(n)) return '0'
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  const trim = (v: number) => v.toFixed(digits).replace(/\.0+$/, '')
  if (abs >= 1e9) return sign + trim(abs / 1e9) + 'B'
  if (abs >= 1e6) return sign + trim(abs / 1e6) + 'M'
  if (abs >= 1e3) return sign + trim(abs / 1e3) + 'K'
  return sign + String(Math.round(abs))
}

export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString('ru-RU')
}

export function pct(x: number, digits = 0): string {
  return `${(x * 100).toFixed(digits)}%`
}

/** Russian plural picker: ruPlural(n, 'час', 'часа', 'часов'). */
export function ruPlural(n: number, one: string, few: string, many: string): string {
  const a = Math.abs(Math.round(n)) % 100
  const b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}

export function plural(n: number, one: string, few: string, many: string): string {
  return `${fmtInt(n)} ${ruPlural(n, one, few, many)}`
}

export function hoursToText(h: number): string {
  return `${fmtInt(h)} ч`
}

export function humanHours(h: number): string {
  if (h < 1) return `${Math.round(h * 60)}м`
  const whole = Math.floor(h)
  const mins = Math.round((h - whole) * 60)
  return mins ? `${whole}ч ${mins}м` : `${whole}ч`
}

export function humanDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  if (h <= 0) return `${m}м`
  return m ? `${h}ч ${m}м` : `${h}ч`
}

const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек']

export function formatDate(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return '—'
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function relativeTime(iso: string, now = Date.now()): string {
  const t = new Date(iso).getTime()
  if (isNaN(t)) return '—'
  const diff = Math.max(0, now - t)
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'только что'
  if (mins < 60) return `${mins} мин назад`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} ч назад`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} дн назад`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} мес назад`
  return `${Math.floor(months / 12)} г назад`
}

/** Account age like "3 года, 2 месяца". */
export function ageText(days: number): string {
  const years = Math.floor(days / 365)
  const rem = days - years * 365
  const months = Math.floor(rem / 30)
  const parts: string[] = []
  if (years) parts.push(plural(years, 'год', 'года', 'лет'))
  if (months) parts.push(plural(months, 'месяц', 'месяца', 'месяцев'))
  if (!years && !months) parts.push(plural(days, 'день', 'дня', 'дней'))
  return parts.join(', ')
}
