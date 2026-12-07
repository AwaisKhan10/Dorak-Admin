import { createBlankStore } from '@/features/content/data/store'
import { inboxApi, resources, settingsApi } from '@/services/admin'
import { isBusyError } from '@/lib/errors/appError'
import { paths } from '@/app/router/paths'

/** Needed before the shell feels usable. */
export const CRITICAL_KEYS = ['categories', 'games', 'topics']

/** Heavy lists — only load when the route needs them. */
export const DEFERRED_KEYS = ['transactions', 'activity', 'media', 'notifications', 'tickets', 'appUsers']

/** Bumped after empty critical boot could poison the local cache. */
const CACHE_KEY = 'dorak_admin_api_cache_v2'

const LIST_LIMITS = {
  transactions: 80,
  inbox: 30,
  activity: 200,
}

/**
 * Map admin routes → resource keys required for that screen.
 * Critical keys are always loaded on login; others load on demand.
 */
export function resourcesForPath(pathname = '') {
  const path = String(pathname || '')
  if (path.startsWith(paths.challenges) || path.includes('/content/challenges')) {
    return ['challenges', 'seasons']
  }
  if (path.startsWith(paths.media)) return ['media']
  if (path.startsWith(paths.seasons) || path.includes('/campaigns/seasons')) {
    return ['seasons', 'challenges', 'games', 'lineups']
  }
  if (path.startsWith(paths.lineups) || path.includes('/campaigns/lineups')) {
    return ['lineups', 'seasons', 'games']
  }
  if (path.startsWith(paths.banners) || path.includes('/campaigns/banners')) return ['banners']
  if (path.startsWith(paths.helpers)) return ['helpers']
  if (path.startsWith(paths.modes)) return ['gameModes']
  if (path.startsWith(paths.punishments)) return ['punishments']
  if (path.startsWith(paths.packages)) return ['packages']
  if (path.startsWith(paths.coupons)) return ['coupons']
  if (path.startsWith(paths.transactions)) return ['transactions']
  if (path.startsWith(paths.users)) return ['appUsers']
  if (path.startsWith(paths.tickets) || path.includes('/support/tickets')) {
    return ['tickets', 'appUsers']
  }
  if (path.startsWith(paths.notifications) || path.includes('/communication/notifications')) {
    return ['notifications']
  }
  if (path.startsWith(paths.inbox)) return ['inbox']
  if (path.startsWith(paths.roles)) return ['admins', 'roles']
  if (path.startsWith(paths.activity)) return ['activity', 'admins']
  if (path.startsWith(paths.howToPlay) || path.startsWith('/content/howtoplay') || path.startsWith('/system/howtoplay')) {
    return ['topics', 'games', 'categories']
  }
  if (path.startsWith(paths.categories)) return ['categories', 'games']
  if (path === paths.games || path.startsWith('/content/games')) {
    return ['categories', 'games']
  }
  return []
}

export function readApiCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    const blank = createBlankStore()
    return {
      ...blank,
      ...parsed,
      settings: { ...blank.settings, ...(parsed.settings || {}) },
      unreadCount: parsed.unreadCount ?? 0,
    }
  } catch {
    return null
  }
}

/** Persist only lightweight shell data so login feels instant. */
export function writeApiCache(store) {
  try {
    const slim = {
      categories: store.categories || [],
      games: store.games || [],
      topics: store.topics || [],
      settings: store.settings,
      unreadCount: store.unreadCount || 0,
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(slim))
  } catch {
    // Quota / private mode — ignore.
  }
}

export function clearApiCache() {
  try {
    localStorage.removeItem(CACHE_KEY)
  } catch {
    // ignore
  }
}

async function fetchKey(key) {
  if (key === 'settings') {
    const settings = await settingsApi.get()
    return { key, value: settings }
  }
  if (key === 'inbox') {
    return { key, value: await inboxApi.list({ limit: LIST_LIMITS.inbox }) }
  }
  if (key === 'unreadCount') {
    return { key, value: await inboxApi.unreadCount() }
  }
  const api = resources[key]
  if (!api?.list) throw new Error(`Unknown resource: ${key}`)
  const limit = LIST_LIMITS[key] || 50
  return { key, value: await api.list({ limit }) }
}

/**
 * Load specific resource keys into a store object (mutates + returns patch).
 */
export async function loadResourceKeys(keys, { onItem } = {}) {
  const unique = [...new Set(keys.filter(Boolean))]
  const errors = []
  const loaded = []
  const patch = {}

  await Promise.all(
    unique.map(async (key) => {
      try {
        const { value } = await fetchKey(key)
        if (key === 'settings') {
          patch.settings = value
        } else {
          patch[key] = value
        }
        loaded.push(key)
        onItem?.(key, key === 'settings' ? value : value)
      } catch (error) {
        if (!isBusyError(error.message)) errors.push(`${key}: ${error.message}`)
        if (key !== 'settings' && key !== 'unreadCount') patch[key] = []
        loaded.push(key)
      }
    }),
  )

  return { patch, loaded, errors }
}

/**
 * Boots the admin shell with critical data only.
 * Pass `full: true` to also pull every list (Integrations “Reload data”).
 */
export async function loadAdminWorkspace(onChunk, { full = false } = {}) {
  const store = createBlankStore()
  const errors = []

  async function loadKey(key, query) {
    try {
      if (key === 'settings') {
        const settings = await settingsApi.get()
        store.settings = { ...store.settings, ...settings, id: undefined }
        return
      }
      if (key === 'inbox') {
        store.inbox = await inboxApi.list({ limit: LIST_LIMITS.inbox })
        return
      }
      store[key] = await resources[key].list(query || { limit: LIST_LIMITS[key] || 50 })
    } catch (error) {
      if (!isBusyError(error.message)) errors.push(`${key}: ${error.message}`)
      if (key !== 'settings') store[key] = store[key] || []
    }
  }

  async function loadInboxMeta() {
    try {
      store.unreadCount = await inboxApi.unreadCount()
    } catch {
      store.unreadCount = store.unreadCount || 0
    }
  }

  const allKeys = Object.keys(resources)
  const secondary = allKeys.filter((key) => !CRITICAL_KEYS.includes(key) && !DEFERRED_KEYS.includes(key))
  const deferred = allKeys.filter((key) => DEFERRED_KEYS.includes(key))

  // Wave 1 — shell can render after this
  await Promise.all([
    ...CRITICAL_KEYS.map((key) => loadKey(key)),
    loadKey('settings'),
    loadInboxMeta(),
  ])
  onChunk?.({ ...store }, [...errors], {
    ready: true,
    phase: 'critical',
    loaded: [...CRITICAL_KEYS, 'settings'],
  })

  if (!full) {
    onChunk?.({ ...store }, [...errors], {
      ready: true,
      phase: 'done',
      loaded: [...CRITICAL_KEYS, 'settings'],
    })
    return { store, errors }
  }

  // Full reload (manual) — secondary then deferred
  await Promise.all(secondary.map((key) => loadKey(key)))
  onChunk?.({ ...store }, [...errors], {
    ready: true,
    phase: 'secondary',
    loaded: [...CRITICAL_KEYS, 'settings', ...secondary],
  })

  await Promise.all([
    ...deferred.map((key) => loadKey(key, { limit: LIST_LIMITS[key] || 50 })),
    loadKey('inbox'),
  ])
  onChunk?.({ ...store }, [...errors], {
    ready: true,
    phase: 'done',
    loaded: [...CRITICAL_KEYS, 'settings', ...secondary, ...deferred, 'inbox'],
  })

  return { store, errors }
}
