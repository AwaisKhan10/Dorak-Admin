import { createBlankStore } from '@/features/content/data/store'
import { inboxApi, resources, settingsApi } from '@/services/admin'
import { isBusyError } from '@/lib/errors/appError'

/** Needed before the shell feels usable. */
const CRITICAL = ['categories', 'games', 'topics']

/** Heavy / less urgent — still loaded in parallel after critical wave. */
const DEFERRED = ['transactions', 'activity', 'media', 'notifications', 'tickets', 'appUsers']

/**
 * Loads admin workspace in parallel waves.
 * Previously every list call ran one-by-one (queue concurrency 1 + sequential awaits),
 * which made cold start feel extremely slow.
 */
export async function loadAdminWorkspace(onChunk) {
  const store = createBlankStore()
  const errors = []

  async function loadKey(key, query = { limit: 50 }) {
    try {
      store[key] = await resources[key].list(query)
    } catch (error) {
      if (!isBusyError(error.message)) errors.push(`${key}: ${error.message}`)
      store[key] = store[key] || []
    }
  }

  async function loadSettings() {
    try {
      const settings = await settingsApi.get()
      store.settings = { ...store.settings, ...settings, id: undefined }
    } catch (error) {
      if (!isBusyError(error.message)) errors.push(`settings: ${error.message}`)
    }
  }

  async function loadInboxMeta() {
    try {
      store.unreadCount = await inboxApi.unreadCount()
    } catch {
      store.unreadCount = store.unreadCount || 0
    }
  }

  async function loadInbox() {
    try {
      store.inbox = await inboxApi.list({ limit: 30 })
    } catch (error) {
      if (!isBusyError(error.message)) errors.push(`inbox: ${error.message}`)
      store.inbox = store.inbox || []
    }
  }

  const allKeys = Object.keys(resources)
  const secondary = allKeys.filter((key) => !CRITICAL.includes(key) && !DEFERRED.includes(key))
  const deferred = allKeys.filter((key) => DEFERRED.includes(key))

  // Wave 1 — shell can render after this
  await Promise.all([
    ...CRITICAL.map((key) => loadKey(key)),
    loadSettings(),
    loadInboxMeta(),
  ])
  onChunk?.({ ...store }, [...errors], { ready: true, phase: 'critical', loaded: [...CRITICAL, 'settings'] })

  // Wave 2 — common CRUD collections in parallel
  await Promise.all(secondary.map((key) => loadKey(key)))
  onChunk?.({ ...store }, [...errors], {
    ready: true,
    phase: 'secondary',
    loaded: [...CRITICAL, 'settings', ...secondary],
  })

  // Wave 3 — heavier lists last (still parallel with each other)
  await Promise.all([
    ...deferred.map((key) => loadKey(key, key === 'transactions' ? { limit: 80 } : { limit: 50 })),
    loadInbox(),
  ])
  onChunk?.({ ...store }, [...errors], {
    ready: true,
    phase: 'done',
    loaded: [...CRITICAL, 'settings', ...secondary, ...deferred, 'inbox'],
  })

  return { store, errors }
}
