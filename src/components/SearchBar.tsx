import { useState } from 'react'
import { SAMPLE_STREAMERS } from '../data/sampleStreamers'
import { getClientId, setClientId } from '../data/twitchClient'
import type { Mode } from '../hooks/useStats'

export function SearchBar({
  onSearch, loading, initial = '',
}: {
  onSearch: (login: string, mode: Mode) => void
  loading: boolean
  initial?: string
}) {
  const [val, setVal] = useState(initial)

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSearch(val, 'auto')
        }}
        className="flex flex-col gap-2 sm:flex-row"
      >
        <div className="glass flex flex-1 items-center gap-3 px-4 py-3">
          <span className="text-lg text-slate-400">🔍</span>
          <input
            value={val}
            onChange={(e) => setVal(e.target.value)}
            placeholder="Введи ник Twitch…  напр. shroud"
            spellCheck={false}
            autoCapitalize="none"
            className="w-full bg-transparent text-base text-white placeholder:text-slate-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-2xl bg-gradient-to-r from-twitch to-twitch-dark px-6 py-3 font-display font-semibold text-white shadow-glow transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
        >
          {loading ? 'Анализирую…' : 'Анализ'}
        </button>
        <button
          type="button"
          onClick={() => onSearch(val || 'demostreamer', 'demo')}
          className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-display font-medium text-slate-200 transition hover:bg-white/10"
        >
          Демо
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Примеры:</span>
        {SAMPLE_STREAMERS.map((s) => (
          <button
            key={s.login}
            onClick={() => {
              setVal(s.login)
              onSearch(s.login, 'auto')
            }}
            className="chip transition hover:border-twitch/40 hover:text-white"
          >
            {s.label}
          </button>
        ))}
        <button
          onClick={() => {
            const current = getClientId()
            const next = window.prompt('Twitch Client-ID (пусто = публичный web-ID):', current)
            if (next !== null) setClientId(next)
          }}
          className="ml-auto text-xs text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
          title="Переопределить Client-ID для запросов"
        >
          ⚙ Client-ID
        </button>
      </div>
    </div>
  )
}
