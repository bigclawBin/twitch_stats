import { useCallback, useState } from 'react'
import type { ChannelStats } from '../types'
import { fetchChannel, ChannelNotFoundError } from '../data/twitchClient'
import { generateChannel } from '../data/mockData'
import { computeStats } from '../lib/analytics'

export type Mode = 'auto' | 'demo'

interface State {
  stats: ChannelStats | null
  loading: boolean
  error: string | null
  note: string | null
  login: string
}

export function useStats() {
  const [state, setState] = useState<State>({
    stats: null, loading: false, error: null, note: null, login: '',
  })

  const run = useCallback(async (loginRaw: string, mode: Mode = 'auto') => {
    const name = loginRaw.trim().replace(/^@/, '')
    if (!name) return
    setState((s) => ({ ...s, loading: true, error: null, note: null, login: name }))

    let note: string | null = null
    let raw

    try {
      if (mode === 'demo') {
        raw = generateChannel(name)
        note = 'Demo persona — deterministic, generated from the name.'
      } else {
        try {
          raw = await fetchChannel(name)
          if (raw.streams.length < 3) {
            note = 'This channel has little public VOD history, so some panels are sparse.'
          }
        } catch (e) {
          raw = generateChannel(name)
          note =
            e instanceof ChannelNotFoundError
              ? `No Twitch channel “${name}” — showing a generated demo instead.`
              : 'Couldn’t reach Twitch (network/VPN may be blocking it) — showing a demo instead.'
        }
      }

      const stats = computeStats(raw)

      try {
        const url = new URL(window.location.href)
        url.searchParams.set('u', name)
        if (mode === 'demo') url.searchParams.set('demo', '1')
        else url.searchParams.delete('demo')
        window.history.replaceState({}, '', url)
      } catch {
        /* ignore */
      }

      setState({ stats, loading: false, error: null, note, login: name })
    } catch {
      setState((s) => ({ ...s, loading: false, error: 'Something went wrong computing stats.' }))
    }
  }, [])

  return { ...state, run }
}
