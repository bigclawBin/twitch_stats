import type {
  RawChannel, ChannelStats, GameStat, HeatCell, TrendPoint, WeekPoint,
  DurationBucket, CalendarDay, RadialSlot, DnaStripe, RecordItem, ClipView,
  FunMeter, PowerScore, Summary, TitleStats,
} from '../types'
import type { Metrics } from './metricsTypes'
import {
  mean, median, std, linregSlope, pearson, herfindahl, clamp, logScore, primeTimeText,
} from './insights'
import { buildInsights } from './insights'
import { buildPersonality } from './personality'
import { buildAchievements } from './achievements'
import { buildRoasts } from './roasts'
import { buildVocabulary } from './vocabulary'
import { gameColor, tierColor } from './colors'
import { ageText, compact, fmtInt, humanHours } from './format'

const DAY = 86_400_000
const TAU = Math.PI * 2
const DAYNAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0)
const maxOf = (xs: number[], d = 0) => (xs.length ? Math.max(...xs) : d)
const minOf = (xs: number[], d = 0) => (xs.length ? Math.min(...xs) : d)
const round = (x: number) => Math.round(x)

const EMOJI = /\p{Extended_Pictographic}/u

function shortDate(ts: number): string {
  const d = new Date(ts)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function dayNum(d: Date): number {
  return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY)
}

function tier(overall: number): string {
  if (overall >= 85) return 'Мифический'
  if (overall >= 70) return 'Элита'
  if (overall >= 55) return 'Признанный'
  if (overall >= 40) return 'Восходящая звезда'
  if (overall >= 25) return 'Талант'
  return 'Новичок'
}

function levelTitle(level: number): string {
  if (level >= 60) return 'Легенда'
  if (level >= 35) return 'Элитный вещатель'
  if (level >= 20) return 'Про-стример'
  if (level >= 10) return 'Ветеран'
  if (level >= 5) return 'Завсегдатай'
  return 'Новобранец'
}

export function computeStats(raw: RawChannel): ChannelStats {
  const now = Date.now()
  const source = raw.source
  const metricLabel = source === 'demo' ? 'зрителей' : 'просмотров VOD'
  const metricTitle = source === 'demo' ? 'Зрители' : 'Просмотры VOD'

  const streams = [...raw.streams].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
  const n = streams.length

  const per = streams.map((s) => {
    const d = new Date(s.createdAt)
    const durationHours = s.durationSeconds / 3600
    const metric = source === 'demo' ? (s.avgViewers ?? s.viewCount) : s.viewCount
    const peak = source === 'demo' ? (s.peakViewers ?? metric) : s.viewCount
    return {
      ...s, date: d, ts: d.getTime(), durationHours, metric, peak,
      day: (d.getDay() + 6) % 7, hour: d.getHours(),
    }
  })

  const durations = per.map((p) => p.durationHours)
  const metrics = per.map((p) => p.metric)
  const peaks = per.map((p) => p.peak)

  const totalHours = sum(durations)
  const totalStreams = n
  const avgStreamHours = n ? totalHours / n : 0
  const medianStreamHours = median(durations)
  const longestStreamHours = maxOf(durations)
  const shortestStreamHours = minOf(durations)
  const avgMetric = mean(metrics)
  const peakMetric = Math.max(maxOf(peaks), raw.live?.viewerCount ?? 0)
  const medianMetric = median(metrics)
  const hoursWatchedDelivered = sum(per.map((p) => p.metric * p.durationHours))

  const firstTs = n ? per[0].ts : now
  const lastTs = n ? per[n - 1].ts : now
  const spanDays = Math.max(1, (lastTs - firstTs) / DAY)
  const weeksSpan = Math.max(1, spanDays / 7)
  const streamsPerWeek = n / weeksSpan
  const hoursPerWeek = totalHours / weeksSpan

  // ---- games ----
  const gmap = new Map<string, { streams: number; hours: number; mSum: number; peak: number }>()
  for (const p of per) {
    const g = gmap.get(p.game) ?? { streams: 0, hours: 0, mSum: 0, peak: 0 }
    g.streams += 1
    g.hours += p.durationHours
    g.mSum += p.metric
    g.peak = Math.max(g.peak, p.peak)
    gmap.set(p.game, g)
  }
  const games: GameStat[] = [...gmap.entries()]
    .map(([name, g]) => ({
      name, streams: g.streams, hours: g.hours,
      avgMetric: g.mSum / g.streams, peakMetric: g.peak,
      share: totalHours ? g.hours / totalHours : 0, color: gameColor(name),
    }))
    .sort((a, b) => b.hours - a.hours)
  const uniqueGames = games.length
  const topGame = games[0]?.name ?? '—'
  const topGameShare = games[0]?.share ?? 0
  const gameHHI = herfindahl(games.map((g) => g.hours))

  // ---- trend ----
  const trend: TrendPoint[] = per.map((p) => ({
    date: p.date.toISOString(), ts: p.ts, metric: round(p.metric),
    game: p.game, durationHours: +p.durationHours.toFixed(2), title: p.title,
  }))

  // ---- weekly (last 12) ----
  const weekly: WeekPoint[] = []
  for (let i = 11; i >= 0; i--) {
    const start = now - (i + 1) * 7 * DAY
    const end = now - i * 7 * DAY
    const inWk = per.filter((p) => p.ts >= start && p.ts < end)
    weekly.push({
      weekStart: new Date(start).toISOString(), label: shortDate(start),
      streams: inWk.length, hours: round(sum(inWk.map((p) => p.durationHours))),
    })
  }

  // ---- duration distribution ----
  const bucketDefs: { label: string; test: (h: number) => boolean }[] = [
    { label: '0–1h', test: (h) => h < 1 },
    { label: '1–2h', test: (h) => h >= 1 && h < 2 },
    { label: '2–4h', test: (h) => h >= 2 && h < 4 },
    { label: '4–6h', test: (h) => h >= 4 && h < 6 },
    { label: '6–8h', test: (h) => h >= 6 && h < 8 },
    { label: '8h+', test: (h) => h >= 8 },
  ]
  const durationsDist: DurationBucket[] = bucketDefs.map((b) => ({
    label: b.label, count: durations.filter(b.test).length,
  }))

  // ---- heatmap 7x24 ----
  const heatAgg = new Map<number, { sessions: number; mSum: number }>()
  for (const p of per) {
    const k = p.day * 24 + p.hour
    const c = heatAgg.get(k) ?? { sessions: 0, mSum: 0 }
    c.sessions += 1
    c.mSum += p.metric
    heatAgg.set(k, c)
  }
  const heatmap: HeatCell[] = []
  let primeDay = 0
  let primeHour = 20
  let primeBest = -1
  for (let day = 0; day < 7; day++) {
    for (let hour = 0; hour < 24; hour++) {
      const c = heatAgg.get(day * 24 + hour)
      const sessions = c?.sessions ?? 0
      heatmap.push({ day, hour, sessions, metric: c ? c.mSum / c.sessions : 0 })
      if (sessions > primeBest) { primeBest = sessions; primeDay = day; primeHour = hour }
    }
  }

  // ---- start hours: circular mean + concentration ----
  let sc = 0
  let ss = 0
  for (const p of per) { const a = (p.hour / 24) * TAU; sc += Math.cos(a); ss += Math.sin(a) }
  const R = n ? Math.sqrt((sc / n) ** 2 + (ss / n) ** 2) : 0
  let meanHour = n ? (Math.atan2(ss / n, sc / n) * 24) / TAU : 18
  if (meanHour < 0) meanHour += 24
  const medianStartHour = Math.round(meanHour) % 24
  const lateNightCount = per.filter((p) => p.hour <= 5).length
  const marathonCount = per.filter((p) => p.durationHours >= 8).length

  // ---- radial clock ----
  const radial: RadialSlot[] = Array.from({ length: 24 }, (_, hour) => {
    const items = per.filter((p) => p.hour === hour)
    return { hour, sessions: items.length, metric: items.length ? mean(items.map((p) => p.metric)) : 0 }
  })

  // ---- calendar (last 365 days) ----
  const calMap = new Map<string, { hours: number; sessions: number }>()
  for (const p of per) {
    const key = `${p.date.getFullYear()}-${p.date.getMonth()}-${p.date.getDate()}`
    const c = calMap.get(key) ?? { hours: 0, sessions: 0 }
    c.hours += p.durationHours
    c.sessions += 1
    calMap.set(key, c)
  }
  const calendar: CalendarDay[] = []
  for (let i = 364; i >= 0; i--) {
    const d = new Date(now - i * DAY)
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    const c = calMap.get(key)
    calendar.push({
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      hours: c ? +c.hours.toFixed(1) : 0, sessions: c?.sessions ?? 0,
    })
  }

  // ---- streaks (consecutive calendar days) ----
  const dayNums = [...new Set(per.map((p) => dayNum(p.date)))].sort((a, b) => a - b)
  let longestStreakDays = dayNums.length ? 1 : 0
  let run = dayNums.length ? 1 : 0
  for (let i = 1; i < dayNums.length; i++) {
    run = dayNums[i] - dayNums[i - 1] === 1 ? run + 1 : 1
    longestStreakDays = Math.max(longestStreakDays, run)
  }
  const todayNum = Math.round(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()).getTime() / DAY)
  let currentStreakDays = 0
  if (dayNums.length) {
    const last = dayNums[dayNums.length - 1]
    if (todayNum - last <= 1) {
      currentStreakDays = 1
      for (let i = dayNums.length - 1; i > 0; i--) {
        if (dayNums[i] - dayNums[i - 1] === 1) currentStreakDays += 1
        else break
      }
    }
  }

  // ---- gaps ----
  const gaps: number[] = []
  for (let i = 1; i < per.length; i++) gaps.push((per[i].ts - per[i - 1].ts) / DAY)
  const longestGapDays = maxOf(gaps)
  const currentGapDays = n ? (now - lastTs) / DAY : 0

  // ---- consistency ----
  const gapMean = mean(gaps)
  const gapCV = gapMean > 0 ? std(gaps) / gapMean : 1
  const regularity = clamp(1 - gapCV / 1.3, 0, 1)
  const consistencyScore = clamp((0.55 * regularity + 0.45 * R) * 100, 0, 100)

  // ---- growth ----
  let growthPct = 0
  if (n >= 4) {
    const win = Math.max(3, Math.round(n * 0.22))
    const firstWin = mean(metrics.slice(0, win))
    const lastWin = mean(metrics.slice(n - win))
    growthPct = firstWin > 0 ? ((lastWin - firstWin) / firstWin) * 100 : 0
  }
  const growthSlope = clamp(growthPct / 100, -1, 1)
  const lengthViewerCorr = pearson(durations, metrics)

  // ---- title stats ----
  const titles = per.map((p) => p.title)
  let capsAcc = 0
  let exclaimAcc = 0
  let emojiAcc = 0
  let lenAcc = 0
  for (const t of titles) {
    const words = t.split(/\s+/).filter(Boolean)
    const capsWords = words.filter((w) => w.length > 1 && w === w.toUpperCase() && /[A-ZА-ЯЁ]/.test(w)).length
    capsAcc += words.length ? capsWords / words.length : 0
    exclaimAcc += t.includes('!') ? 1 : 0
    emojiAcc += EMOJI.test(t) ? 1 : 0
    lenAcc += t.length
  }
  const tc = Math.max(1, titles.length)
  const titleStats: TitleStats = {
    avgLength: round(lenAcc / tc),
    capsRate: capsAcc / tc,
    exclaimRate: exclaimAcc / tc,
    emojiRate: emojiAcc / tc,
    hypeScore: clamp((capsAcc / tc) * 130 + (exclaimAcc / tc) * 35 + (emojiAcc / tc) * 35, 0, 100),
  }

  const followers = raw.profile.followers
  const accountAgeDays = Math.max(1, (now - new Date(raw.profile.createdAt).getTime()) / DAY)
  const clipViews = sum(raw.clips.map((c) => c.viewCount))
  const clipCount = raw.clips.length

  // ---- assemble Metrics bundle for the builders ----
  const m: Metrics = {
    source, metricLabel, login: raw.profile.login, displayName: raw.profile.displayName,
    followers, accountAgeDays,
    totalStreams, totalHours, avgStreamHours, medianStreamHours, longestStreamHours, shortestStreamHours,
    avgMetric, peakMetric, medianMetric,
    clipCount, clipViews, hoursWatchedDelivered,
    daysStreamed: new Set(per.map((p) => `${p.date.getFullYear()}-${p.date.getMonth()}-${p.date.getDate()}`)).size,
    weeksSpan, streamsPerWeek, hoursPerWeek,
    uniqueGames, topGame, topGameShare, gameHHI,
    startHours: per.map((p) => p.hour), medianStartHour, primeDay, primeHour,
    longestGapDays, currentGapDays, longestStreakDays, currentStreakDays,
    growthSlope, growthPct, lengthViewerCorr,
    consistencyScore, marathonCount, lateNightCount, hypeScore: titleStats.hypeScore,
  }

  // ---- power score ----
  const breakdown = {
    consistency: round(consistencyScore),
    growth: round(clamp(50 + growthPct * 1.15, 0, 100)),
    engagement: round(clamp(0.6 * logScore(clipViews, 60000) + 0.4 * clamp((clipCount / Math.max(1, totalStreams)) / 0.5 * 100, 0, 100), 0, 100)),
    reach: round(clamp(0.6 * logScore(followers, 300000) + 0.5 * logScore(avgMetric, 3000), 0, 100)),
    variety: round(clamp((1 - gameHHI) * 100 * 0.7 + clamp(uniqueGames / 15, 0, 1) * 30, 0, 100)),
    peak: round(clamp(logScore(peakMetric, 8000), 0, 100)),
  }
  const overall = round(
    breakdown.consistency * 0.18 + breakdown.growth * 0.15 + breakdown.engagement * 0.15 +
    breakdown.reach * 0.22 + breakdown.variety * 0.12 + breakdown.peak * 0.18,
  )
  const tierName = tier(overall)
  const score: PowerScore = { overall, tier: tierName, tierColor: tierColor(tierName), breakdown }

  // ---- level / xp ----
  const xp = round(totalHours * 10 + totalStreams * 25 + Math.log10(followers + 1) * 450 + hoursWatchedDelivered * 0.008)
  const thr = (L: number) => 200 * L * L
  let level = 1
  while (thr(level + 1) <= xp) level += 1
  const xpInLevel = xp - thr(level)
  const xpForNext = thr(level + 1) - thr(level)
  const levelInfo = {
    level, xp, title: levelTitle(level), xpInLevel, xpForNext,
    progress: clamp(xpInLevel / xpForNext, 0, 1),
  }

  // ---- fun meters ----
  const funMeters: FunMeter[] = [
    {
      id: 'burnout', label: 'Риск выгорания', emoji: '🔥',
      value: round(clamp(0.6 * (hoursPerWeek / 45) * 100 + 0.4 * (marathonCount / 8) * 100, 0, 100)),
      verdict: hoursPerWeek > 40 ? 'Отдохни, чемпион' : hoursPerWeek > 25 ? 'Поспокойнее' : 'Здоровый баланс',
      color: '#fb7185',
    },
    {
      id: 'grass', label: 'Пора на улицу', emoji: '🌱',
      value: round(clamp((hoursPerWeek / 45) * 100, 0, 100)),
      verdict: hoursPerWeek > 40 ? 'Улица зовёт' : hoursPerWeek > 25 ? 'Прогулка не помешает' : 'Трава потрогана',
      color: '#a3e635',
    },
    {
      id: 'sleep', label: 'Убийца режима сна', emoji: '😴',
      value: round(clamp((lateNightCount / Math.max(1, totalStreams)) * 100 * 1.6, 0, 100)),
      verdict: lateNightCount > totalStreams * 0.3 ? 'Режим вампира' : lateNightCount > 3 ? 'Иногда ночной' : 'Спит как человек',
      color: '#818cf8',
    },
    {
      id: 'hype', label: 'Хайп в заголовках', emoji: '🔊',
      value: round(titleStats.hypeScore),
      verdict: titleStats.hypeScore > 60 ? 'ЭНЕРГИЯ КАПСА' : titleStats.hypeScore > 30 ? 'Здоровый хайп' : 'Спокоен и собран',
      color: '#ff4fd8',
    },
  ]

  // ---- records ----
  const longestStream = per.reduce((a, b) => (b.durationHours > a.durationHours ? b : a), per[0])
  const peakStream = per.reduce((a, b) => (b.peak > a.peak ? b : a), per[0])
  const dayCounts = Array(7).fill(0)
  for (const p of per) dayCounts[p.day] += 1
  const busiestDay = dayCounts.indexOf(Math.max(...dayCounts))
  const chronotype =
    medianStartHour >= 22 || medianStartHour < 5 ? 'Сова 🦉'
      : medianStartHour < 9 ? 'Жаворонок 🐦'
        : medianStartHour < 17 ? 'Дневной стример ☀️' : 'Вечерний стример 🌆'

  const FULLDAYS = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье']
  const records: RecordItem[] = n ? [
    { icon: '⏱️', label: 'Самый длинный стрим', value: humanHours(longestStream.durationHours), sub: `${longestStream.game} · ${shortDate(longestStream.ts)}` },
    { icon: '👑', label: `Пик ${metricLabel}`, value: compact(peakStream.peak), sub: `${peakStream.game} · ${shortDate(peakStream.ts)}` },
    { icon: '🔥', label: 'Серия дней', value: `${longestStreakDays} дн.`, sub: currentStreakDays ? `сейчас: ${currentStreakDays}д` : 'подряд' },
    { icon: '🎮', label: 'Любимая игра', value: topGame, sub: `${Math.round(topGameShare * 100)}% времени` },
    { icon: '🌙', label: 'Хронотип', value: chronotype, sub: `старт ~${medianStartHour}:00` },
    { icon: '📅', label: 'Активный день', value: FULLDAYS[busiestDay], sub: `${dayCounts[busiestDay]} стримов` },
    { icon: '🗂️', label: 'Сыграно игр', value: String(uniqueGames), sub: 'уник. категорий' },
    { icon: '🎬', label: 'Первый стрим', value: shortDate(firstTs), sub: `${n} стримов назад` },
  ] : []

  // ---- DNA stripes ----
  const maxDur = Math.max(1, longestStreamHours)
  const dna: DnaStripe[] = per.slice(-Math.min(140, n)).map((p) => ({
    game: p.game, color: gameColor(p.game),
    height: clamp(p.durationHours / maxDur, 0.12, 1), date: shortDate(p.ts),
  }))

  // ---- clips (top 12) ----
  const clips: ClipView[] = raw.clips
    .slice()
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 12)
    .map((c) => ({
      id: c.id, title: c.title, viewCount: c.viewCount,
      createdAt: c.createdAt, curator: c.curator, game: c.game, url: c.url,
    }))

  // ---- percentile (rough estimate) ----
  const percentile = clamp((Math.log10(avgMetric + 1) / Math.log10(3000)) * 100, 3, 99.5)

  // ---- fun facts ticker ----
  const facts: string[] = [
    `${fmtInt(totalHours)} ч в эфире = ${fmtInt(round(totalHours / 24))} полных суток на стриме`,
    `Хватит, чтобы посмотреть ${fmtInt(round(totalHours / 2))} фильмов подряд 🍿`,
    `${compact(hoursWatchedDelivered)} зрителе-часов отдано — это ~${fmtInt(round(hoursWatchedDelivered / 8760))} лет внимания`,
    `Стримил в ${fmtInt(m.daysStreamed)} разных дней`,
    `Это ${fmtInt(round(totalHours / 40))} полных рабочих недель стрима 💼`,
    `${fmtInt(followers)} фолловеров заполнили бы «Уэмбли» ${(followers / 90000).toFixed(1)}× 🏟️`,
    `Сыграно ${uniqueGames} разных игр за ${fmtInt(totalStreams)} стримов`,
  ]

  // ---- profile / live / summary ----
  const summary: Summary = {
    totalStreams, totalHours: round(totalHours), avgStreamHours, medianStreamHours,
    longestStreamHours, shortestStreamHours, avgMetric: round(avgMetric), peakMetric: round(peakMetric),
    followers, clipViews, clipCount, hoursWatchedDelivered: round(hoursWatchedDelivered),
    streamsPerWeek, daysStreamed: m.daysStreamed, uniqueGames, accountAgeDays: round(accountAgeDays),
  }

  const badge: 'Partner' | 'Affiliate' | 'Streamer' =
    raw.profile.isPartner ? 'Partner' : raw.profile.isAffiliate ? 'Affiliate' : 'Streamer'

  const accent = gameColor(topGame)

  return {
    source, metricLabel, metricTitle, accent,
    profile: {
      login: raw.profile.login, displayName: raw.profile.displayName, description: raw.profile.description,
      avatarUrl: raw.profile.avatarUrl, createdAt: raw.profile.createdAt,
      accountAgeText: ageText(round(accountAgeDays)), accountAgeDays: round(accountAgeDays),
      badge, followers,
    },
    live: raw.live ? {
      title: raw.live.title, viewerCount: raw.live.viewerCount, game: raw.live.game,
      uptimeMinutes: round((now - new Date(raw.live.startedAt).getTime()) / 60000),
    } : null,
    summary, score,
    personality: buildPersonality(m),
    level: levelInfo,
    achievements: buildAchievements(m),
    insights: buildInsights(m),
    funMeters,
    roasts: buildRoasts(m, raw.profile.login),
    trend, weekly, durations: durationsDist, heatmap,
    primeTime: primeTimeText(primeDay, primeHour),
    games, vocabulary: buildVocabulary(titles), titleStats, clips, calendar, records, dna, radial,
    wrapped: {
      topGame, totalHours: round(totalHours), totalStreams,
      personality: buildPersonality(m).title, animal: buildPersonality(m).animal,
      tier: tierName, followers, funLine: facts[2],
    },
    facts, percentile,
  }
}
