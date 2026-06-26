import type { RawChannel, RawClip, RawStream } from '../types'

// Twitch's PUBLIC web Client-ID — the same one twitch.tv ships to every visitor's
// browser. Not a secret, not tied to any account, no app registration needed.
// Overridable so anyone can plug their own Twitch application Client-ID.
const PUBLIC_WEB_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko'
const GQL_ENDPOINT = 'https://gql.twitch.tv/gql'

export function getClientId(): string {
  if (typeof localStorage !== 'undefined') {
    const stored = localStorage.getItem('ss_client_id')
    if (stored && stored.trim()) return stored.trim()
  }
  return import.meta.env.VITE_TWITCH_CLIENT_ID || PUBLIC_WEB_CLIENT_ID
}

export function setClientId(id: string): void {
  if (typeof localStorage === 'undefined') return
  if (id && id.trim()) localStorage.setItem('ss_client_id', id.trim())
  else localStorage.removeItem('ss_client_id')
}

const CHANNEL_QUERY = `
query StreamScope($login: String!) {
  user(login: $login) {
    id
    login
    displayName
    description
    createdAt
    profileImageURL(width: 300)
    roles { isPartner isAffiliate }
    followers { totalCount }
    stream {
      id
      title
      viewersCount
      createdAt
      game { name }
    }
    videos(first: 100, type: ARCHIVE, sort: TIME) {
      edges {
        node {
          id
          title
          lengthSeconds
          createdAt
          viewCount
          game { name }
        }
      }
    }
    clips(first: 40, criteria: { period: ALL_TIME, sort: VIEWS_DESC }) {
      edges {
        node {
          id
          slug
          title
          viewCount
          createdAt
          curator { displayName }
          game { name }
        }
      }
    }
  }
}`

export class ChannelNotFoundError extends Error {}

interface GqlEdge<T> {
  edges: { node: T }[]
}

interface GqlUser {
  id: string
  login: string
  displayName: string
  description: string | null
  createdAt: string
  profileImageURL: string
  roles: { isPartner: boolean; isAffiliate: boolean } | null
  followers: { totalCount: number } | null
  stream: {
    title: string
    viewersCount: number
    createdAt: string
    game: { name: string } | null
  } | null
  videos: GqlEdge<{
    id: string
    title: string
    lengthSeconds: number
    createdAt: string
    viewCount: number
    game: { name: string } | null
  }> | null
  clips: GqlEdge<{
    id: string
    slug: string
    title: string
    viewCount: number
    createdAt: string
    curator: { displayName: string } | null
    game: { name: string } | null
  }> | null
}

/**
 * Fetch a channel straight from Twitch's web GraphQL API — runs entirely in the
 * visitor's browser (CORS is open), so no backend is involved.
 */
export async function fetchChannel(loginRaw: string): Promise<RawChannel> {
  const login = loginRaw.trim().toLowerCase().replace(/^@/, '')
  if (!login) throw new ChannelNotFoundError('empty login')

  const res = await fetch(GQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Client-ID': getClientId(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: CHANNEL_QUERY, variables: { login } }),
  })

  if (!res.ok) throw new Error(`Twitch responded ${res.status}`)
  const json = await res.json()
  if (json.errors?.length) throw new Error(json.errors[0]?.message || 'GraphQL error')

  const user: GqlUser | null = json.data?.user
  if (!user) throw new ChannelNotFoundError(`No Twitch channel "${login}"`)

  const streams: RawStream[] = (user.videos?.edges ?? [])
    .map((e) => e.node)
    .filter((n) => n && n.lengthSeconds > 0)
    .map((n) => ({
      id: n.id,
      title: n.title || 'Untitled stream',
      durationSeconds: n.lengthSeconds,
      createdAt: n.createdAt,
      viewCount: n.viewCount || 0,
      game: n.game?.name || 'Unknown',
    }))

  const clips: RawClip[] = (user.clips?.edges ?? [])
    .map((e) => e.node)
    .filter(Boolean)
    .map((n) => ({
      id: n.id,
      title: n.title || 'Clip',
      viewCount: n.viewCount || 0,
      createdAt: n.createdAt,
      curator: n.curator?.displayName || 'someone',
      game: n.game?.name || '',
      url: n.slug ? `https://clips.twitch.tv/${n.slug}` : undefined,
    }))

  return {
    source: 'live',
    profile: {
      id: user.id,
      login: user.login,
      displayName: user.displayName || user.login,
      description: user.description || '',
      avatarUrl: user.profileImageURL,
      createdAt: user.createdAt,
      isPartner: !!user.roles?.isPartner,
      isAffiliate: !!user.roles?.isAffiliate,
      followers: user.followers?.totalCount ?? 0,
    },
    live: user.stream
      ? {
          title: user.stream.title || '',
          viewerCount: user.stream.viewersCount || 0,
          startedAt: user.stream.createdAt,
          game: user.stream.game?.name || 'Unknown',
        }
      : null,
    streams,
    clips,
  }
}
