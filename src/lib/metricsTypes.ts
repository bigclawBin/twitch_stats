import type { DataSource } from '../types'

/** Internal aggregate bundle computed once by analytics and fed to the builders. */
export interface Metrics {
  source: DataSource
  metricLabel: string

  login: string
  displayName: string
  followers: number
  accountAgeDays: number

  totalStreams: number
  totalHours: number
  avgStreamHours: number
  medianStreamHours: number
  longestStreamHours: number
  shortestStreamHours: number

  avgMetric: number
  peakMetric: number
  medianMetric: number

  clipCount: number
  clipViews: number

  hoursWatchedDelivered: number
  daysStreamed: number
  weeksSpan: number
  streamsPerWeek: number
  hoursPerWeek: number

  uniqueGames: number
  topGame: string
  topGameShare: number
  gameHHI: number // 0..1 concentration (1 = single game)

  startHours: number[]
  medianStartHour: number
  primeDay: number // 0=Mon
  primeHour: number

  longestGapDays: number
  currentGapDays: number
  longestStreakDays: number
  currentStreakDays: number

  growthSlope: number // normalized roughly -1..1
  growthPct: number // % change first→last (smoothed)
  lengthViewerCorr: number // -1..1

  consistencyScore: number // 0..100
  marathonCount: number // streams >= 8h
  lateNightCount: number // started 0..5
  hypeScore: number // 0..100 from titles
}
