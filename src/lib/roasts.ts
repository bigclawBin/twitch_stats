import type { Metrics } from './metricsTypes'
import { Rng } from '../data/seededRandom'
import { fmtInt } from './format'

interface Line {
  when: (m: Metrics) => boolean
  text: (m: Metrics) => string
}

const LINES: Line[] = [
  { when: (m) => m.avgStreamHours >= 7, text: () => 'Стримы такие длинные, что твоё кресло подало официальную жалобу. 🪑' },
  { when: (m) => m.marathonCount >= 4, text: (m) => `${m.marathonCount} стрима-марафона. Самый длинный пережил пару чужих браков.` },
  { when: (m) => m.lateNightCount >= 10, text: () => 'Твой режим сна звонил. Он не вернётся. 😴' },
  { when: (m) => m.consistencyScore < 35, text: () => 'Расписание? В наше-то время? Чат, не выключайте уведомления.' },
  { when: (m) => m.consistencyScore >= 72, text: () => 'Настолько пунктуально, что по твоему старту можно сверять атомные часы.' },
  { when: (m) => m.gameHHI >= 0.7, text: (m) => `${Math.round(m.topGameShare * 100)}% времени — одна игра. Верность или страх перемен? 🎯` },
  { when: (m) => m.uniqueGames >= 12, text: (m) => `${m.uniqueGames} разных игр. Начинаешь больше, чем заканчиваешь, да? 🎲` },
  { when: (m) => m.growthPct >= 15, text: () => 'Графики вверх и вправо. Монтажёр — клипай это в нарезку. 📈' },
  { when: (m) => m.growthPct <= -15, text: () => 'Просадка временная. Наверное. Не думал о дерзком ребрендинге?' },
  { when: (m) => m.followers >= 100_000, text: () => 'Официально интернет-знаменитость. Не забывай иногда трогать траву. 🌱' },
  { when: (m) => m.hoursPerWeek >= 38, text: (m) => `${Math.round(m.hoursPerWeek)} часов в неделю — это больше, чем полная ставка. Попроси у босса (себя) прибавку.` },
  { when: (m) => m.clipViews >= 250_000, text: () => 'Твои клипы делают цифры, которым завидуют твои же VOD-ы. 🎬' },
  { when: (m) => m.avgMetric < 60 && m.consistencyScore > 50, text: () => 'Маленький, но гордый — тот самый уютный уголок Twitch, что мы любим.' },
  { when: (m) => m.totalStreams >= 100, text: (m) => `${m.totalStreams} стримов за плечами. Это уже не хобби, а образ жизни.` },
  { when: (m) => m.accountAgeDays > 365 * 7, text: () => 'Ветеран Twitch. Ты ещё помнишь те времена, когда тут был движ, да?' },
  { when: () => true, text: (m) => `${fmtInt(m.totalHours)} часов в эфире и всё ещё приходишь. Вот это настоящий флекс. 💜` },
  { when: () => true, text: () => 'Честно? Крепкий канал. Мы тихо впечатлены и слегка напуганы.' },
]

export function buildRoasts(m: Metrics, seed: string): string[] {
  const applicable = LINES.filter((l) => l.when(m)).map((l) => l.text(m))
  const unique = Array.from(new Set(applicable))
  return new Rng('roast:' + seed).shuffle(unique)
}
