import type { WordWeight } from '../types'

// Filler words (RU + EN) we don't want cluttering the cloud.
const STOP = new Set([
  // Russian
  'и', 'в', 'во', 'не', 'на', 'с', 'со', 'по', 'за', 'до', 'из', 'к', 'о', 'об', 'от', 'для',
  'что', 'как', 'это', 'его', 'её', 'их', 'я', 'ты', 'мы', 'вы', 'он', 'она', 'они', 'но', 'или',
  'да', 'же', 'бы', 'ли', 'уже', 'ещё', 'тут', 'там', 'был', 'была', 'было', 'будет', 'нас', 'вас',
  'мне', 'тебе', 'день', 'дня', 'сегодня', 'пока', 'после', 'новый', 'стрим', 'эфир', 'прямой',
  // English
  'the', 'and', 'for', 'with', 'you', 'are', 'but', 'not', 'all', 'out', 'get', 'new', 'now',
  'this', 'that', 'just', 'until', 'after', 'from', 'live', 'stream', 'twitch', 'today', 'time',
])

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-zа-яё][a-zа-яё']{1,}/g) ?? []).map((w) => w.replace(/'+$/g, ''))
}

/**
 * Builds a frequency-weighted vocabulary from stream titles — the streamer's
 * signature words and catchphrases.
 */
export function buildVocabulary(titles: string[], limit = 34): WordWeight[] {
  const counts = new Map<string, number>()
  for (const t of titles) {
    for (const raw of tokenize(t)) {
      const w = raw.trim()
      if (w.length < 3 || STOP.has(w)) continue
      counts.set(w, (counts.get(w) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .filter(([, c]) => c >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([text, weight]) => ({ text, weight }))
}
