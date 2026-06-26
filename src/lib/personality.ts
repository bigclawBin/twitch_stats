import type { Personality, PersonalityAxis } from '../types'
import type { Metrics } from './metricsTypes'
import { clamp } from './insights'
import { gameColor } from './colors'

const ANIMAL: Record<string, { animal: string; name: string }> = {
  'early-sprint': { animal: '🐇', name: 'Заяц' },
  'early-marathon': { animal: '🐘', name: 'Слон' },
  'owl-sprint': { animal: '🦊', name: 'Лис' },
  'owl-marathon': { animal: '🦉', name: 'Сова' },
}

export function buildPersonality(m: Metrics): Personality {
  // value 0..100, higher = the RIGHT label
  const pace = clamp(((m.avgStreamHours - 2) / (9 - 2)) * 100, 0, 100) // Спринтер→Марафонец
  const h2 = m.medianStartHour < 5 ? m.medianStartHour + 24 : m.medianStartHour
  const clock = clamp(((h2 - 8) / (26 - 8)) * 100, 0, 100) // Жаворонок→Сова
  const focus = clamp((1 - m.gameHHI) * 100, 0, 100) // Однолюб→Разнообразие
  const rhythm = clamp(m.consistencyScore, 0, 100) // Хаос→Чёткость

  const axes: PersonalityAxis[] = [
    { left: 'Спринтер', right: 'Марафонец', value: pace, pick: pace >= 50 ? 'right' : 'left' },
    { left: 'Жаворонок', right: 'Сова', value: clock, pick: clock >= 50 ? 'right' : 'left' },
    { left: 'Однолюб', right: 'Разнообразие', value: focus, pick: focus >= 50 ? 'right' : 'left' },
    { left: 'Хаос', right: 'Чёткость', value: rhythm, pick: rhythm >= 50 ? 'right' : 'left' },
  ]

  const isMarathon = pace >= 50
  const isOwl = clock >= 50
  const isVariety = focus >= 50
  const isClock = rhythm >= 50

  const code =
    (isMarathon ? 'M' : 'S') + (isOwl ? 'O' : 'E') + (isVariety ? 'V' : 'L') + (isClock ? 'K' : 'C')

  const animalKey = `${isOwl ? 'owl' : 'early'}-${isMarathon ? 'marathon' : 'sprint'}`
  const { animal, name: animalName } = ANIMAL[animalKey]

  const rhythmAdj = isClock ? 'Чёткий' : 'Хаотичный'
  const focusNoun = isVariety ? 'Универсал' : 'Специалист'
  const title = `${rhythmAdj} ${focusNoun}`

  const paceText = isMarathon ? 'Гоняет долгие марафоны' : 'Короткие, плотные забеги'
  const clockText = isOwl ? 'глубоко за полночь' : 'в светлое время суток'
  const tagline = `${paceText}, ${clockText}.`

  const blurb =
    `${isVariety ? 'Неугомонный геймхоппер' : 'Преданный одной игре'}, ` +
    `который стримит ${isMarathon ? 'на длинной дистанции' : 'короткими сессиями'} и держит ` +
    `${isClock ? 'чёткое расписание' : 'великолепно хаотичный график'}. ` +
    `Лучше всего себя чувствует, ${isOwl ? 'когда весь мир уже спит' : 'пока на улице светло'}.`

  return {
    code,
    title,
    tagline,
    animal,
    animalName,
    axes,
    blurb,
    accent: gameColor(m.topGame),
  }
}
