import { useEffect, type ReactNode } from 'react'
import { useStats } from './hooks/useStats'
import { AuroraBackground } from './components/ui/AuroraBackground'
import { CursorSpotlight } from './components/ui/CursorSpotlight'
import { DashboardSkeleton } from './components/ui/Skeleton'
import { SearchBar } from './components/SearchBar'
import { ProfileHero } from './components/ProfileHero'
import { StatTiles } from './components/StatTiles'
import { FactsMarquee } from './components/FactsMarquee'
import { WrappedCard } from './components/WrappedCard'
import { ViewerTrendChart } from './components/ViewerTrendChart'
import { PowerScore } from './components/PowerScore'
import { ScheduleHeatmap } from './components/ScheduleHeatmap'
import { RadialClock } from './components/RadialClock'
import { WeeklyActivity } from './components/WeeklyActivity'
import { DurationHistogram } from './components/DurationHistogram'
import { GamesBreakdown } from './components/GamesBreakdown'
import { PersonalityCard } from './components/PersonalityCard'
import { SmartInsights } from './components/SmartInsights'
import { FunMeters } from './components/FunMeters'
import { AchievementsGrid } from './components/AchievementsGrid'
import { LevelBar } from './components/LevelBar'
import { StreamDNA } from './components/StreamDNA'
import { RoastBox } from './components/RoastBox'
import { WordCloud } from './components/WordCloud'
import { TopClips } from './components/TopClips'
import { Records } from './components/Records'

function Cell({ span, children }: { span: string; children: ReactNode }) {
  return <div className={span}>{children}</div>
}

const FEATURES = [
  { icon: '🏅', title: 'Сила канала', text: 'Рейтинг любого канала по 6 осям' },
  { icon: '🗓️', title: 'Карта расписания', text: 'Когда именно он в эфире' },
  { icon: '🧠', title: 'Психотип', text: '16 типов + тотемное животное' },
  { icon: '🏆', title: 'Ачивки', text: 'Бейджи и уровень с XP' },
  { icon: '🔥', title: 'Роасты и инсайты', text: 'Смешная + реально умная статистика' },
  { icon: '🧬', title: 'ДНК стримов', text: 'Визуальный отпечаток канала' },
]

export default function App() {
  const { stats, loading, error, note, login, run } = useStats()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const u = params.get('u')
    if (u) run(u, params.get('demo') ? 'demo' : 'auto')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="grain min-h-screen">
      <AuroraBackground accent={stats?.accent ?? '#9146FF'} />
      <CursorSpotlight />

      <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:pt-14">
        {/* header */}
        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs text-slate-300">
            <span className="h-2 w-2 rounded-full bg-twitch animate-pulse" />
            Работает прямо в браузере · без бэкенда и API-ключей
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">
            <span className="gradient-text-animated">StreamScope</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Введи любой ник Twitch — и получи подробный, весёлый и слегка безумный разбор его стримерской жизни.
          </p>
        </header>

        {/* search */}
        <div className="mx-auto mb-6 max-w-3xl">
          <SearchBar onSearch={run} loading={loading} initial={login} />
          {(note || error) && (
            <p className={`mt-3 text-center text-sm ${error ? 'text-rose-300' : 'text-amber-300/80'}`}>
              {error ?? note}
            </p>
          )}
        </div>

        {/* states */}
        {loading && <DashboardSkeleton />}

        {!loading && !stats && (
          <div className="mx-auto max-w-4xl">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="glass p-5">
                  <div className="text-2xl">{f.icon}</div>
                  <div className="mt-2 font-display font-semibold text-white">{f.title}</div>
                  <div className="text-sm text-slate-400">{f.text}</div>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-slate-500">
              Реальные данные тянутся напрямую с Twitch. Неизвестный ник → весёлая сгенерированная демка.
            </p>
          </div>
        )}

        {!loading && stats && (
          <main className="grid grid-cols-1 gap-4 lg:grid-cols-6">
            <Cell span="lg:col-span-6"><ProfileHero stats={stats} /></Cell>
            <Cell span="lg:col-span-6"><FactsMarquee stats={stats} /></Cell>
            <Cell span="lg:col-span-6"><StatTiles stats={stats} /></Cell>

            <Cell span="lg:col-span-4"><ViewerTrendChart stats={stats} /></Cell>
            <Cell span="lg:col-span-2"><PowerScore stats={stats} /></Cell>

            <Cell span="lg:col-span-4"><ScheduleHeatmap stats={stats} /></Cell>
            <Cell span="lg:col-span-2"><RadialClock stats={stats} /></Cell>

            <Cell span="lg:col-span-3"><WeeklyActivity stats={stats} /></Cell>
            <Cell span="lg:col-span-3"><DurationHistogram stats={stats} /></Cell>

            <Cell span="lg:col-span-4"><GamesBreakdown stats={stats} /></Cell>
            <Cell span="lg:col-span-2"><PersonalityCard stats={stats} /></Cell>

            <Cell span="lg:col-span-3"><SmartInsights stats={stats} /></Cell>
            <Cell span="lg:col-span-3"><FunMeters stats={stats} /></Cell>

            <Cell span="lg:col-span-4"><AchievementsGrid stats={stats} /></Cell>
            <Cell span="lg:col-span-2"><LevelBar stats={stats} /></Cell>

            <Cell span="lg:col-span-6"><StreamDNA stats={stats} /></Cell>

            <Cell span="lg:col-span-2"><RoastBox stats={stats} /></Cell>
            <Cell span="lg:col-span-2"><WordCloud stats={stats} /></Cell>
            <Cell span="lg:col-span-2"><TopClips stats={stats} /></Cell>

            <Cell span="lg:col-span-6"><Records stats={stats} /></Cell>
            <Cell span="lg:col-span-6"><WrappedCard stats={stats} /></Cell>
          </main>
        )}

        <footer className="mt-16 text-center text-xs text-slate-600">
          <p>
            Сделано на React + Vite · данные через публичный GraphQL Twitch, прямо из браузера ·
            не аффилировано с Twitch.
          </p>
        </footer>
      </div>
    </div>
  )
}
