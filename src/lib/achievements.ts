import type { Achievement, AchTier } from '../types'
import type { Metrics } from './metricsTypes'
import { clamp } from './insights'

interface Def {
  id: string
  name: string
  icon: string
  desc: string
  tier: AchTier
  progress: (m: Metrics) => number // 0..1
}

const DEFS: Def[] = [
  { id: 'centurion', name: 'Центурион', icon: '💯', tier: 'gold', desc: '100+ стримов', progress: (m) => m.totalStreams / 100 },
  { id: 'iron', name: 'Железная серия', icon: '🔥', tier: 'silver', desc: 'Серия 14 дней подряд', progress: (m) => m.longestStreakDays / 14 },
  { id: 'marathoner', name: 'Марафонец', icon: '🏃', tier: 'gold', desc: '5 стримов по 8ч+', progress: (m) => m.marathonCount / 5 },
  { id: 'nightowl', name: 'Сова', icon: '🦉', tier: 'silver', desc: '15 ночных стартов (0–5 утра)', progress: (m) => m.lateNightCount / 15 },
  { id: 'polyglot', name: 'Полиглот', icon: '🎲', tier: 'silver', desc: '10+ разных игр', progress: (m) => m.uniqueGames / 10 },
  { id: 'loyalist', name: 'Однолюб', icon: '🎯', tier: 'bronze', desc: '80% времени в одной игре', progress: (m) => m.topGameShare / 0.8 },
  { id: 'clipfactory', name: 'Фабрика клипов', icon: '🎬', tier: 'gold', desc: '100K+ просмотров клипов', progress: (m) => m.clipViews / 100_000 },
  { id: 'crowd', name: 'Любимец публики', icon: '🎉', tier: 'gold', desc: 'В среднем 1000+', progress: (m) => m.avgMetric / 1000 },
  { id: 'grinder', name: 'Гриндер', icon: '⚙️', tier: 'silver', desc: '30+ часов в неделю', progress: (m) => m.hoursPerWeek / 30 },
  { id: 'clockwork', name: 'Часовой механизм', icon: '⏰', tier: 'silver', desc: 'Расписание 70%+ предсказуемо', progress: (m) => m.consistencyScore / 70 },
  { id: 'oldtimer', name: 'Старожил', icon: '🏛️', tier: 'bronze', desc: '5+ лет на Twitch', progress: (m) => m.accountAgeDays / (365 * 5) },
  { id: 'heavyweight', name: 'Тяжеловес', icon: '🏆', tier: 'legendary', desc: '100K+ фолловеров', progress: (m) => m.followers / 100_000 },
  { id: 'variety-king', name: 'Король разнообразия', icon: '👑', tier: 'gold', desc: '15+ разных игр', progress: (m) => m.uniqueGames / 15 },
  { id: 'delivered', name: 'Магнит внимания', icon: '🧲', tier: 'legendary', desc: '1M+ зрителе-часов', progress: (m) => m.hoursWatchedDelivered / 1_000_000 },
]

export function buildAchievements(m: Metrics): Achievement[] {
  return DEFS.map((d) => {
    const progress = clamp(d.progress(m), 0, 1)
    return {
      id: d.id,
      name: d.name,
      icon: d.icon,
      desc: d.desc,
      tier: d.tier,
      progress,
      unlocked: progress >= 1,
    }
  }).sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.progress - a.progress)
}
