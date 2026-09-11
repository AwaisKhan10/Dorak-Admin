import { createBlankStore } from '@/features/content/data/store'
import { inboxApi, resources, settingsApi } from '@/services/admin'
import { isBusyError } from '@/lib/errors/appError'

const CRITICAL = ['categories', 'games']

export async function loadAdminWorkspace(onChunk) {
  const store = createBlankStore()
  const errors = []
  const rest = Object.keys(resources).filter((key) => !CRITICAL.includes(key))

  async function loadKey(key) {
    try {
      store[key] = await resources[key].list({ limit: 50 })
    } catch (error) {
      if (!isBusyError(error.message)) errors.push(`${key}: ${error.message}`)
      store[key] = store[key] || []
    }
    onChunk?.({ ...store }, errors)
  }

  for (const key of CRITICAL) await loadKey(key)

  try {
    const settings = await settingsApi.get()
    store.settings = { ...store.settings, ...settings, id: undefined }
  } catch (error) {
    if (!isBusyError(error.message)) errors.push(`settings: ${error.message}`)
  }
  onChunk?.({ ...store }, errors)

  for (const key of rest) await loadKey(key)

  try {
    store.inbox = await inboxApi.list()
  } catch (error) {
    if (!isBusyError(error.message)) errors.push(`inbox: ${error.message}`)
  }
  try {
    store.unreadCount = await inboxApi.unreadCount()
  } catch {
    store.unreadCount = store.unreadCount || 0
  }
  onChunk?.({ ...store }, errors)

  return { store, errors }
}
