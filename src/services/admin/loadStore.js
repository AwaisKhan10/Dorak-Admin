import { createBlankStore } from '@/features/content/data/store'
import { inboxApi, resources, settingsApi } from '@/services/admin'

const LOAD_CONCURRENCY = 3

async function runPool(tasks, limit) {
  const executing = new Set()
  for (const task of tasks) {
    const run = Promise.resolve()
      .then(task)
      .finally(() => executing.delete(run))
    executing.add(run)
    if (executing.size >= limit) await Promise.race(executing)
  }
  await Promise.all(executing)
}

export async function loadAdminWorkspace() {
  const store = createBlankStore()
  const errors = []

  const jobs = [
    ...Object.entries(resources).map(([key, api]) => async () => {
      try {
        store[key] = await api.list({ limit: 100 })
      } catch (error) {
        errors.push(`${key}: ${error.message}`)
        store[key] = []
      }
    }),
    async () => {
      try {
        const settings = await settingsApi.get()
        store.settings = { ...store.settings, ...settings, id: undefined }
      } catch (error) {
        errors.push(`settings: ${error.message}`)
      }
    },
    async () => {
      try {
        store.inbox = await inboxApi.list()
      } catch (error) {
        errors.push(`inbox: ${error.message}`)
      }
    },
    async () => {
      try {
        store.unreadCount = await inboxApi.unreadCount()
      } catch {
        store.unreadCount = 0
      }
    },
  ]

  await runPool(jobs, LOAD_CONCURRENCY)
  return { store, errors }
}
