import type { RawChannel, RawClip, RawStream } from '../types'
import { Rng, clamp } from './seededRandom'
import { PALETTE } from '../lib/colors'

const DAY = 86_400_000

interface Archetype {
  key: string
  games: string[]
  mainBias: number
  lenMean: number
  lenSd: number
  startMean: number
  startSd: number
  perWeek: number
  base: number
  blurb: string
}

const ARCHETYPES: Archetype[] = [
  {
    key: 'variety',
    games: ['Just Chatting', 'Minecraft', 'GTA V', 'Fortnite', 'VALORANT', 'Elden Ring', 'Stardew Valley', 'Lethal Company'],
    mainBias: 0.22, lenMean: 4.6, lenSd: 1.5, startMean: 17, startSd: 3, perWeek: 5, base: 1, blurb: 'всего понемногу',
  },
  {
    key: 'fps',
    games: ['VALORANT', 'Counter-Strike 2', 'Apex Legends', 'Call of Duty: Warzone', 'Overwatch 2'],
    mainBias: 0.62, lenMean: 6, lenSd: 2, startMean: 19, startSd: 2.5, perWeek: 6, base: 1.35, blurb: 'аим, фраги, повтор',
  },
  {
    key: 'justchat',
    games: ['Just Chatting', 'Travel & Outdoors', 'React Content', 'Pools, Hot Tubs & Beaches'],
    mainBias: 0.72, lenMean: 5, lenSd: 2.1, startMean: 14, startSd: 4, perWeek: 5, base: 1.8, blurb: 'профессионально треплется',
  },
  {
    key: 'speedrun',
    games: ['Super Mario 64', 'Celeste', 'Hollow Knight', 'Dark Souls III', 'Elden Ring'],
    mainBias: 0.55, lenMean: 7, lenSd: 2.4, startMean: 21, startSd: 3, perWeek: 4, base: 0.6, blurb: 'фрейм-в-фрейм или никак',
  },
  {
    key: 'cozy',
    games: ['Stardew Valley', 'Animal Crossing', 'Art', 'Minecraft', 'Unpacking'],
    mainBias: 0.4, lenMean: 3.6, lenSd: 1.2, startMean: 11, startSd: 3, perWeek: 4, base: 0.55, blurb: 'только уютные вайбы',
  },
  {
    key: 'marathon',
    games: ['World of Warcraft', 'Final Fantasy XIV', "Baldur's Gate 3", 'Elden Ring', 'Path of Exile'],
    mainBias: 0.6, lenMean: 9, lenSd: 2.6, startMean: 13, startSd: 3, perWeek: 5, base: 0.85, blurb: 'не бывает «слишком долго»',
  },
  {
    key: 'esports',
    games: ['League of Legends', 'Dota 2', 'VALORANT', 'StarCraft II'],
    mainBias: 0.66, lenMean: 6.5, lenSd: 1.8, startMean: 18, startSd: 2, perWeek: 5, base: 1.1, blurb: 'гриндит ладдер',
  },
  {
    key: 'nightowl',
    games: ['GTA V', 'Among Us', 'Phasmophobia', 'Lethal Company', 'Minecraft'],
    mainBias: 0.38, lenMean: 5.5, lenSd: 2, startMean: 23, startSd: 2.5, perWeek: 5, base: 0.7, blurb: 'луна — моё кольцо подсветки',
  },
]

const CATCH_WORDS = [
  'пог', 'чат', 'краш', 'имба', 'катка', 'гринд', 'уют', 'чад', 'клатч', 'вайб',
  'рофл', 'база', 'имбовый', 'лур', 'банга', 'топчик', 'сигма', 'тильт', 'копиум', 'кринж',
]

const TITLE_TEMPLATES = [
  '{game} катка с чатом',
  'дорога к {goal} | !соцсети',
  'чилл {game} <3 {catch}',
  'НОЧНОЙ {game} ({catch})',
  '{catch} ранкед {game} пока не выиграю',
  'день {n} в {game} — {catch}',
  '!дропсы новый патч {game} это {catch}',
  '{game}, но я сегодня {catch}',
  'первый раз в {game}?! {catch}',
  'сабатон {game} {catch}!!',
  'кракнутый {game} сегодня {catch}',
  '{game} + потрепаться после',
]

const CLIP_TITLES = [
  'это что вообще было', 'чат сошёл с ума', 'идеальный клатч', 'поймал 4к',
  'чистый кинематограф', 'он сказал ЧТО', 'имбовая игра', 'момент тильта', 'уютный чат',
  'смешнейший фейл', 'игра на 200 IQ', 'неудача...', 'топовый геймплей', 'скилл',
  'один на миллион', 'спидран-стратежка', 'лучший момент дня', 'хайп от сабов',
  'вот ради этого я стримлю', 'троллинг донатом', 'монтажёр красавчик', 'клипайте',
]

const CURATORS = [
  'modslayer', 'clipgod_', 'chatreader', 'no_lifer42', 'thelurker', 'pixelpanda',
  'gigamod', 'vodgremlin', 'emotelord', 'sub_btw', 'kappaking', 'frogchamp',
]

function daypartFactor(hour: number): number {
  if (hour >= 18 && hour <= 23) return 1.22
  if (hour >= 12 && hour < 18) return 1.0
  if (hour >= 6 && hour < 12) return 0.82
  return 0.72
}

function gamePopularity(game: string, rng: Rng): number {
  const hot: Record<string, number> = {
    'Just Chatting': 1.3, VALORANT: 1.2, 'GTA V': 1.15, Fortnite: 1.15,
    'League of Legends': 1.12, Minecraft: 1.1, 'Counter-Strike 2': 1.1,
  }
  return hot[game] ?? rng.float(0.8, 1.15)
}

function avatarDataUri(letter: string, c1: string, c2: string): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c1}'/><stop offset='1' stop-color='${c2}'/></linearGradient></defs><rect width='160' height='160' rx='36' fill='url(#g)'/><text x='50%' y='50%' dy='.07em' font-family='Inter, sans-serif' font-size='80' font-weight='800' fill='white' text-anchor='middle' dominant-baseline='middle'>${letter}</text></svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

export function generateChannel(loginRaw: string): RawChannel {
  const login = loginRaw.trim().toLowerCase().replace(/^@/, '') || 'streamer'
  const rng = new Rng('demo:' + login)
  const now = Date.now()
  const arch = rng.pick(ARCHETYPES)

  // ---- size tier ----
  const tierIdx = rng.weighted([
    { item: 0, w: 4 }, { item: 1, w: 4 }, { item: 2, w: 2.6 }, { item: 3, w: 1.1 },
  ])
  const tierBase = [60, 460, 2300, 11000][tierIdx]
  const baseViewers = tierBase * arch.base * rng.float(0.7, 1.3)
  const followerRanges = [[700, 9000], [14000, 85000], [120000, 650000], [950000, 7_000_000]]
  const fr = followerRanges[tierIdx]

  // ---- growth momentum ----
  const momentum = rng.weighted([
    { item: 'up', w: 5 }, { item: 'flat', w: 3 }, { item: 'down', w: 2 },
  ])
  let gStart = 1
  let gEnd = 1
  if (momentum === 'up') { gStart = rng.float(0.5, 0.75); gEnd = rng.float(1.1, 1.5) }
  else if (momentum === 'down') { gStart = rng.float(1.1, 1.4); gEnd = rng.float(0.6, 0.85) }
  else { gStart = rng.float(0.85, 1.0); gEnd = rng.float(0.95, 1.15) }

  // ---- signature vocabulary woven into titles ----
  const catchWords = rng.shuffle(CATCH_WORDS).slice(0, 4)

  // ---- build stream day timeline (backwards), then chronological ----
  const target = clamp(Math.round(arch.perWeek * rng.float(26, 38)), 70, 150)
  const timestamps: number[] = []
  let t = now - rng.int(0, 2) * DAY
  while (timestamps.length < target) {
    timestamps.push(t)
    let gap = Math.max(0.5, (7 / arch.perWeek) * rng.float(0.5, 1.6))
    if (rng.bool(0.045)) gap += rng.int(5, 22) // occasional hiatus
    t -= gap * DAY
  }
  timestamps.reverse()

  const main = arch.games[0]
  const streams: RawStream[] = timestamps.map((ts, i) => {
    const p = timestamps.length > 1 ? i / (timestamps.length - 1) : 1
    const growth = gStart + (gEnd - gStart) * p
    const d = new Date(ts)
    let hour = Math.round(rng.gauss(arch.startMean, arch.startSd))
    hour = ((hour % 24) + 24) % 24
    d.setHours(hour, rng.int(0, 59), 0, 0)

    const duration = clamp(rng.gauss(arch.lenMean, arch.lenSd), 0.7, 16)
    const game = rng.bool(arch.mainBias) ? main : rng.pick(arch.games)
    const avg = Math.max(
      3,
      baseViewers * growth * daypartFactor(hour) * gamePopularity(game, rng) * rng.float(0.78, 1.28),
    )
    const peak = avg * rng.float(1.3, 2.1)
    const vod = Math.round(avg * duration * rng.float(7, 20) + rng.float(0, avg * 6))

    const tpl = rng.pick(TITLE_TEMPLATES)
    const title = tpl
      .replace('{game}', game)
      .replace('{catch}', rng.pick(catchWords))
      .replace('{goal}', rng.pick(['100к', 'аффилейту', 'партнёрке', 'топ 500', '1к сабов']))
      .replace('{n}', String(rng.int(1, 90)))

    return {
      id: `${login}-vod-${i}`,
      title,
      durationSeconds: Math.round(duration * 3600),
      createdAt: d.toISOString(),
      viewCount: vod,
      game,
      avgViewers: Math.round(avg),
      peakViewers: Math.round(peak),
    }
  })

  // ---- clips (power-law popularity) ----
  const clipCount = rng.int(20, 36)
  const topViews = baseViewers * rng.float(25, 110) + rng.int(300, 4000)
  const clips: RawClip[] = Array.from({ length: clipCount }, (_, i) => {
    const views = Math.round(topViews * Math.pow(0.83, i) * rng.float(0.7, 1.2)) + rng.int(20, 200)
    const ageDays = rng.float(2, 720)
    const game = rng.bool(0.5) ? main : rng.pick(arch.games)
    return {
      id: `${login}-clip-${i}`,
      title: rng.pick(CLIP_TITLES),
      viewCount: views,
      createdAt: new Date(now - ageDays * DAY).toISOString(),
      curator: rng.pick(CURATORS),
      game,
      url: undefined,
    }
  }).sort((a, b) => b.viewCount - a.viewCount)

  // ---- currently live? ----
  const recentAvg = streams.slice(-8).reduce((s, x) => s + (x.avgViewers ?? 0), 0) / 8
  const isLive = rng.bool(0.28)

  const followers = rng.int(fr[0], fr[1]) * (momentum === 'up' ? rng.float(1.0, 1.2) : 1)
  const created = new Date(now - rng.float(2.2, 11) * 365 * DAY)
  const c1 = rng.pick(PALETTE)
  const c2 = rng.pick(PALETTE)
  const displayName = login.charAt(0).toUpperCase() + login.slice(1)

  return {
    source: 'demo',
    profile: {
      id: `demo-${login}`,
      login,
      displayName,
      description: `${displayName} — ${arch.blurb}. ${catchWords.map((w) => '#' + w).join(' ')}`,
      avatarUrl: avatarDataUri(login.charAt(0).toUpperCase(), c1, c2),
      createdAt: created.toISOString(),
      isPartner: followers > 50_000,
      isAffiliate: followers <= 50_000 && followers > 1000,
      followers: Math.round(followers),
    },
    live: isLive
      ? {
          title: streams[streams.length - 1].title,
          viewerCount: Math.round(Math.max(5, recentAvg * rng.float(0.8, 1.2))),
          startedAt: new Date(now - rng.float(0.4, 5) * 3600_000).toISOString(),
          game: rng.bool(arch.mainBias) ? main : rng.pick(arch.games),
        }
      : null,
    streams,
    clips,
  }
}
