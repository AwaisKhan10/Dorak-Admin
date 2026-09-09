import { createBlankStore } from '@/features/content/data/store'
import { inboxApi, resources, settingsApi } from '@/services/admin'

export async function loadAdminWorkspace() {
  const store = createBlankStore()
  const errors = []

  const listJobs = Object.entries(resources).map(async ([key, api]) => {
    try {
      store[key] = await api.list({ limit: 100 })
    } catch (error) {
      errors.push(`${key}: ${error.message}`)
      store[key] = []
    }
  })

  await Promise.all([
    ...listJobs,
    settingsApi.get()
      .then((settings) => {
        store.settings = { ...store.settings, ...settings, id: undefined }
      })
      .catch((error) => errors.push(`settings: ${error.message}`)),
    inboxApi.list()
      .then((inbox) => {
        store.inbox = inbox
      })
      .catch((error) => errors.push(`inbox: ${error.message}`)),
    inboxApi.unreadCount()
      .then((count) => {
        store.unreadCount = count
      })
      .catch(() => {
        store.unreadCount = 0
      }),
  ])

  return { store, errors }
}
