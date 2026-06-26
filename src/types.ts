// ============================================================================
//  Shared types
//  RawChannel  = normalized data straight from Twitch (or the demo generator)
//  ChannelStats = everything the dashboard renders, computed by lib/analytics
// ============================================================================

export type DataSource = 'live' | 'demo'

/** A single past broadcast (VOD / archive). */
export interface RawStream {
  id: string
  title: string
  durationSeconds: number
  createdAt: string // ISO
  viewCount: number // VOD views — a popularity proxy when live viewers aren't known
  game: string
  /** Only available in demo data; live VODs don't expose historical concurrents. */
  avgViewers?: number
  peakViewers?: number
}

export interface RawClip {
  id: string
  title: string
  viewCount: number
  createdAt: string
  curator: string
  game: string
  url?: string
}

export interface RawLive {
  title: string
  viewerCount: number
  startedAt: string
  game: string
}

export interface RawProfile {
  id: string
  login: string
  displayName: string
  description: string
  avatarUrl: string
  bannerUrl?: string
  createdAt: string
  isPartner: boolean
  isAffiliate: boolean
  followers: number
}

export interface RawChannel {
  source: DataSource
  profile: RawProfile
  live: RawLive | null
  streams: RawStream[]
  clips: RawClip[]
}

// ---------------------------------------------------------------------------
//  Computed view-model
// ---------------------------------------------------------------------------

export interface Summary {
  totalStreams: number
  totalHours: number
  avgStreamHours: number
  medianStreamHours: number
  longestStreamHours: number
  shortestStreamHours: number
  avgMetric: number
  peakMetric: number
  followers: number
  clipViews: number
  clipCount: number
  hoursWatchedDelivered: number
  streamsPerWeek: number
  daysStreamed: number
  uniqueGames: number
  accountAgeDays: number
}

export interface TrendPoint {
  date: string
  ts: number
  metric: number
  game: string
  durationHours: number
  title: string
}

export interface WeekPoint {
  weekStart: string
  label: string
  streams: number
  hours: number
}

export interface DurationBucket {
  label: string
  count: number
}

export interface HeatCell {
  day: number // 0=Mon .. 6=Sun
  hour: number // 0..23
  sessions: number
  metric: number
}

export interface GameStat {
  name: string
  streams: number
  hours: number
  avgMetric: number
  peakMetric: number
  share: number // 0..1 of total hours
  color: string
}

export interface CalendarDay {
  date: string // YYYY-MM-DD
  hours: number
  sessions: number
}

export interface WordWeight {
  text: string
  weight: number
}

export interface ClipView {
  id: string
  title: string
  viewCount: number
  createdAt: string
  curator: string
  game: string
  url?: string
}

export interface ScoreBreakdown {
  consistency: number
  growth: number
  engagement: number
  reach: number
  variety: number
  peak: number
}

export interface PowerScore {
  overall: number
  tier: string
  tierColor: string
  breakdown: ScoreBreakdown
}

export interface PersonalityAxis {
  left: string
  right: string
  value: number // 0..100, 0 = fully left
  pick: 'left' | 'right'
}

export interface Personality {
  code: string
  title: string
  tagline: string
  animal: string
  animalName: string
  axes: PersonalityAxis[]
  blurb: string
  accent: string
}

export type AchTier = 'bronze' | 'silver' | 'gold' | 'legendary'

export interface Achievement {
  id: string
  name: string
  icon: string
  desc: string
  unlocked: boolean
  progress: number // 0..1
  tier: AchTier
}

export interface LevelInfo {
  level: number
  xp: number
  title: string
  progress: number // 0..1 toward next level
  xpInLevel: number
  xpForNext: number
}

export interface Insight {
  id: string
  icon: string
  title: string
  value: string
  detail: string
  tone: 'up' | 'down' | 'neutral' | 'info'
}

export interface FunMeter {
  id: string
  label: string
  emoji: string
  value: number // 0..100
  verdict: string
  color: string
}

export interface DnaStripe {
  game: string
  color: string
  height: number // 0..1
  date: string
}

export interface RadialSlot {
  hour: number
  sessions: number
  metric: number
}

export interface RecordItem {
  icon: string
  label: string
  value: string
  sub?: string
}

export interface Wrapped {
  topGame: string
  totalHours: number
  totalStreams: number
  personality: string
  animal: string
  tier: string
  followers: number
  funLine: string
}

export interface ProfileView {
  login: string
  displayName: string
  description: string
  avatarUrl: string
  createdAt: string
  accountAgeText: string
  accountAgeDays: number
  badge: 'Partner' | 'Affiliate' | 'Streamer'
  followers: number
}

export interface LiveView {
  title: string
  viewerCount: number
  game: string
  uptimeMinutes: number
}

export interface TitleStats {
  avgLength: number
  emojiRate: number
  capsRate: number
  exclaimRate: number
  hypeScore: number
}

export interface ChannelStats {
  source: DataSource
  metricLabel: string // genitive, e.g. 'зрителей' / 'просмотров VOD'
  metricTitle: string // nominative plural for headings, e.g. 'Зрители' / 'Просмотры VOD'
  accent: string
  profile: ProfileView
  live: LiveView | null
  summary: Summary
  score: PowerScore
  personality: Personality
  level: LevelInfo
  achievements: Achievement[]
  insights: Insight[]
  funMeters: FunMeter[]
  roasts: string[]
  trend: TrendPoint[]
  weekly: WeekPoint[]
  durations: DurationBucket[]
  heatmap: HeatCell[]
  primeTime: string
  games: GameStat[]
  vocabulary: WordWeight[]
  titleStats: TitleStats
  clips: ClipView[]
  calendar: CalendarDay[]
  records: RecordItem[]
  dna: DnaStripe[]
  radial: RadialSlot[]
  wrapped: Wrapped
  facts: string[]
  percentile: number
}
