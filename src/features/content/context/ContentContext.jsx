import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '@/features/auth/context/AuthContext'
import { createBlankStore } from '@/features/content/data/store'
import {
  loadAdminWorkspace,
  loadResourceKeys,
  readApiCache,
  writeApiCache,
} from '@/services/admin/loadStore'
import { inboxApi, mediaApi, notificationsApi, playersApi, resources, settingsApi, ticketsApi, usersApi } from '@/services/admin'
import { friendlyApiError, isBusyError } from '@/lib/errors/appError'
import { getToast } from '@/components/ui/Toast'

const ContentContext = createContext(null)

export function ContentProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [store, setStore] = useState(() => createBlankStore())
  const [hydrating, setHydrating] = useState(false)
  const [ready, setReady] = useState(false)
  const [bootPhase, setBootPhase] = useState('idle')
  const [loadedKeys, setLoadedKeys] = useState(() => ({}))
  const [loadingKeys, setLoadingKeys] = useState(() => ({}))
  const [syncError, setSyncError] = useState('')
  const [source, setSource] = useState('api')
  const inflightKeys = useRef(new Map())

  const markLoaded = useCallback((keys) => {
    setLoadedKeys((prev) => {
      const next = { ...prev }
      keys.forEach((key) => {
        next[key] = true
      })
      return next
    })
  }, [])

  const reload = useCallback(async ({ full = false } = {}) => {
    setHydrating(true)
    setBootPhase('idle')
    if (full) {
      setLoadedKeys({})
      setLoadingKeys({})
      inflightKeys.current.clear()
    }
    setSyncError('')
    try {
      await loadAdminWorkspace((partial, errors, meta) => {
        const loaded = meta?.loaded || []
        setStore((prev) => {
          if (full) {
            if (meta?.phase === 'critical' || meta?.phase === 'done') writeApiCache(partial)
            return partial
          }
          // Only apply keys this boot wave actually fetched — never wipe
          // on-demand lists with empty placeholders from an incomplete boot.
          const next = {
            ...prev,
            settings: { ...prev.settings, ...partial.settings },
            unreadCount: partial.unreadCount ?? prev.unreadCount,
          }
          if (loaded.includes('categories')) next.categories = partial.categories || []
          if (loaded.includes('games')) next.games = partial.games || []
          if (loaded.includes('topics')) next.topics = partial.topics || []
          if (meta?.phase === 'critical' || meta?.phase === 'done') writeApiCache(next)
          return next
        })
        if (meta?.ready) setReady(true)
        if (meta?.phase) setBootPhase(meta.phase)
        if (loaded.length) markLoaded(loaded)
        setSource('api')
        const visible = errors.filter((item) => !isBusyError(item))
        setSyncError(visible.slice(0, 2).join(' · '))
        // Shell is usable after critical wave; route keys load on demand.
        if (meta?.phase === 'critical' || meta?.phase === 'secondary' || meta?.phase === 'done') {
          setHydrating(false)
        }
      }, { full })
    } catch (error) {
      setSyncError(friendlyApiError(error.message, 'Unable to load admin data'))
      setReady(true)
    } finally {
      setHydrating(false)
      setBootPhase('done')
    }
  }, [markLoaded])

  const ensureResources = useCallback(async (keys = [], { force = false } = {}) => {
    const unique = [...new Set(keys.filter(Boolean))]
    const missing = unique.filter((key) => {
      if (inflightKeys.current.has(key)) return false
      if (force) return true
      return !loadedKeys[key]
    })
    if (!missing.length) return

    missing.forEach((key) => inflightKeys.current.set(key, true))
    setLoadingKeys((prev) => {
      const next = { ...prev }
      missing.forEach((key) => {
        next[key] = true
      })
      return next
    })

    try {
      const { patch, loaded, errors } = await loadResourceKeys(missing)
      setStore((prev) => {
        const next = { ...prev }
        Object.entries(patch).forEach(([key, value]) => {
          if (key === 'settings') next.settings = { ...next.settings, ...value, id: undefined }
          else next[key] = value
        })
        return next
      })
      markLoaded(loaded)
      if (errors.length) {
        const visible = errors.filter((item) => !isBusyError(item))
        if (visible.length) setSyncError(visible.slice(0, 2).join(' · '))
      }
    } finally {
      missing.forEach((key) => inflightKeys.current.delete(key))
      setLoadingKeys((prev) => {
        const next = { ...prev }
        missing.forEach((key) => {
          delete next[key]
        })
        return next
      })
    }
  }, [loadedKeys, markLoaded])

  const isLoaded = useCallback((key) => Boolean(loadedKeys[key]), [loadedKeys])

  const isResourceLoading = useCallback((key, items) => {
    if (Array.isArray(items) && items.length > 0) return false
    if (loadedKeys[key]) return false
    return true
  }, [loadedKeys])

  useEffect(() => {
    if (!isAuthenticated) {
      setStore(createBlankStore())
      setReady(false)
      setLoadedKeys({})
      setLoadingKeys({})
      setBootPhase('idle')
      inflightKeys.current.clear()
      return undefined
    }

    const cached = readApiCache()
    if (cached) {
      setStore(cached)
      setReady(true)
      setSource('cache')
      // Only trust non-empty cached lists as loaded; empty cache must refetch.
      const warm = ['settings']
      if (Array.isArray(cached.categories) && cached.categories.length) warm.push('categories')
      if (Array.isArray(cached.games) && cached.games.length) warm.push('games')
      if (Array.isArray(cached.topics) && cached.topics.length) warm.push('topics')
      markLoaded(warm)
    }

    reload({ full: false })
    const timer = setInterval(async () => {
      try {
        const unreadCount = await inboxApi.unreadCount()
        // Same reference when unchanged — avoids full admin tree re-render.
        setStore((prev) =>
          prev.unreadCount === unreadCount ? prev : { ...prev, unreadCount },
        )
      } catch {
        // Keep last count.
      }
    }, 60000)
    return () => clearInterval(timer)
  }, [isAuthenticated, reload, markLoaded])

  const commit = useCallback((updater) => {
    setStore((prev) => updater(prev))
  }, [])

  const addTo = useCallback(async (key, defaults, payload) => {
    const tempId = `temp-${Date.now()}`
    const optimistic = { id: tempId, pending: true, ...defaults, ...payload }
    commit((prev) => ({ ...prev, [key]: [optimistic, ...(prev[key] || [])] }))
    try {
      const created = await resources[key].create({ ...defaults, ...payload })
      setSyncError('')
      commit((prev) => ({
        ...prev,
        [key]: [created, ...(prev[key] || []).filter((item) => item.id !== tempId)],
      }))
      return created
    } catch (error) {
      commit((prev) => ({
        ...prev,
        [key]: (prev[key] || []).filter((item) => item.id !== tempId),
      }))
      setSyncError(friendlyApiError(error.message))
      getToast().error(friendlyApiError(error.message))
      throw error
    }
  }, [commit])

  const patchList = useCallback(async (key, id, patch) => {
    commit((prev) => ({
      ...prev,
      [key]: (prev[key] || []).map((item) => (item.id === String(id) ? { ...item, ...patch } : item)),
    }))
    try {
      const updated = await resources[key].update(id, patch)
      if (updated) {
        commit((prev) => ({
          ...prev,
          [key]: prev[key].map((item) => (item.id === String(id) ? { ...item, ...updated } : item)),
        }))
      }
    } catch (error) {
      setSyncError(friendlyApiError(error.message))
      getToast().error(friendlyApiError(error.message))
      throw error
    }
  }, [commit])

  const removeFrom = useCallback(async (key, id) => {
    let snapshot
    commit((prev) => {
      snapshot = prev[key]
      return { ...prev, [key]: prev[key].filter((item) => item.id !== String(id)) }
    })
    try {
      await resources[key].remove(id)
      getToast().success('Deleted successfully')
    } catch (error) {
      commit((prev) => ({ ...prev, [key]: snapshot }))
      setSyncError(friendlyApiError(error.message))
      getToast().error(friendlyApiError(error.message))
      throw error
    }
  }, [commit])

  const addCategory = useCallback((payload) => addTo('categories', { active: true, image: null }, payload), [addTo])
  const updateCategory = useCallback((id, patch) => patchList('categories', id, patch), [patchList])
  const deleteCategory = useCallback((id) => removeFrom('categories', id), [removeFrom])
  const addGame = useCallback((payload) => addTo('games', { active: true, image: null, description: '', howToPlay: '' }, payload), [addTo])
  const updateGame = useCallback((id, patch) => patchList('games', id, patch), [patchList])
  const deleteGame = useCallback((id) => removeFrom('games', id), [removeFrom])
  const addChallenge = useCallback((payload) => addTo('challenges', { active: true, variations: 1 }, payload), [addTo])
  const updateChallenge = useCallback((id, patch) => patchList('challenges', id, patch), [patchList])
  const deleteChallenge = useCallback((id) => removeFrom('challenges', id), [removeFrom])
  const addMedia = useCallback(async (items) => {
    try {
      const uploaded = await Promise.all(
        items.map(async (item) => {
          if (item.file) return mediaApi.upload(item.file)
          if (item.src) return mediaApi.create(item)
          return mediaApi.upload(item)
        }),
      )
      commit((prev) => ({ ...prev, media: [...uploaded, ...prev.media] }))
      getToast().success(uploaded.length > 1 ? 'Media uploaded' : 'Media uploaded')
      return uploaded
    } catch (error) {
      setSyncError(friendlyApiError(error.message))
      getToast().error(friendlyApiError(error.message))
      throw error
    }
  }, [commit])
  const addSeason = useCallback((payload) => addTo('seasons', { active: false, games: [], lineups: [], challenges: 0, image: null }, payload), [addTo])
  const updateSeason = useCallback((id, patch) => patchList('seasons', id, patch), [patchList])
  const deleteSeason = useCallback((id) => removeFrom('seasons', id), [removeFrom])
  const addLineup = useCallback((payload) => addTo('lineups', { active: true, games: [], timesUsed: 0, image: null, seasonId: '' }, payload), [addTo])
  const updateLineup = useCallback((id, patch) => patchList('lineups', id, patch), [patchList])
  const deleteLineup = useCallback((id) => removeFrom('lineups', id), [removeFrom])
  const addBanner = useCallback((payload) => addTo('banners', { type: 'Image', status: 'Active', destinationType: 'Internal page', link: '' }, payload), [addTo])
  const updateBanner = useCallback((id, patch) => patchList('banners', id, patch), [patchList])
  const deleteBanner = useCallback((id) => removeFrom('banners', id), [removeFrom])
  const addHelper = useCallback((payload) => addTo('helpers', { visible: true, uses: 1, window: 'First 10s', rule: 'Used once ...' }, payload), [addTo])
  const updateHelper = useCallback((id, patch) => patchList('helpers', id, patch), [patchList])
  const deleteHelper = useCallback((id) => removeFrom('helpers', id), [removeFrom])
  const addMode = useCallback((payload) => addTo('gameModes', { visible: true, supported: ['Standard Q&A'], variations: 'All standard variations' }, payload), [addTo])
  const updateMode = useCallback((id, patch) => patchList('gameModes', id, patch), [patchList])
  const deleteMode = useCallback((id) => removeFrom('gameModes', id), [removeFrom])
  const addPunishment = useCallback((payload) => addTo('punishments', { visible: true }, payload), [addTo])
  const updatePunishment = useCallback((id, patch) => patchList('punishments', id, patch), [patchList])
  const deletePunishment = useCallback((id) => removeFrom('punishments', id), [removeFrom])
  const addPackage = useCallback((payload) => addTo('packages', { label: 'Starter', offer: false, featured: false, active: true }, payload), [addTo])
  const updatePackage = useCallback((id, patch) => patchList('packages', id, patch), [patchList])
  const deletePackage = useCallback((id) => removeFrom('packages', id), [removeFrom])
  const addCoupon = useCallback((payload) => addTo('coupons', {
    code: '',
    type: '% Discount',
    value: '20%',
    used: 0,
    limit: 500,
    expiry: '',
    audience: 'All users',
    status: 'Active',
    usesPerUser: '1 time',
  }, payload), [addTo])
  const updateCoupon = useCallback((id, patch) => patchList('coupons', id, patch), [patchList])
  const deleteCoupon = useCallback((id) => removeFrom('coupons', id), [removeFrom])
  const updateAppUser = useCallback(async (id, patch) => {
    try {
      if (patch.status && Object.keys(patch).length === 1) {
        await playersApi.setStatus(id, patch.status)
      } else {
        await usersApi.update(id, patch)
        if (patch.status) await playersApi.setStatus(id, patch.status)
      }
      commit((prev) => ({
        ...prev,
        appUsers: prev.appUsers.map((item) => (item.id === String(id) ? { ...item, ...patch } : item)),
      }))
    } catch (error) {
      setSyncError(friendlyApiError(error.message))
      throw error
    }
  }, [commit])
  const deleteAppUser = useCallback((id) => usersApi.remove(id).then(() => {
    commit((prev) => ({ ...prev, appUsers: prev.appUsers.filter((item) => item.id !== String(id)) }))
  }), [commit])
  const addTicketMessage = useCallback(async (ticketId, message) => {
    commit((prev) => ({
      ...prev,
      tickets: prev.tickets.map((item) => (
        item.id === String(ticketId) ? { ...item, messages: [...(item.messages || []), message] } : item
      )),
    }))
    try {
      await ticketsApi.reply(ticketId, message.text)
    } catch (error) {
      setSyncError(friendlyApiError(error.message))
      throw error
    }
  }, [commit])
  const updateTicket = useCallback((id, patch) => patchList('tickets', id, patch), [patchList])
  const addNotification = useCallback(async (payload) => {
    const schedule = payload.delivery === 'schedule' || payload.delivery === 'Schedule'
    const body = {
      title: payload.title,
      body: payload.body,
      audience: payload.audience || 'All users',
      // Default must be "now" so tray push runs; only schedule when user picked it.
      delivery: schedule ? 'schedule' : 'now',
    }
    if (schedule && payload.startDate) body.startDate = payload.startDate
    if (schedule && payload.endDate) body.endDate = payload.endDate

    const tempId = `temp-${Date.now()}`
    commit((prev) => ({
      ...prev,
      notifications: [{ id: tempId, pending: true, status: 'Sending', ...payload, ...body }, ...prev.notifications],
    }))
    try {
      const created = await notificationsApi.create(body)
      commit((prev) => ({
        ...prev,
        notifications: [created, ...prev.notifications.filter((item) => item.id !== tempId)],
      }))
      // Toast is owned by SendNotificationPage (pushResult-aware).
      return created
    } catch (error) {
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.filter((item) => item.id !== tempId),
      }))
      // Prefer backend message; do not invent pool-busy for push failures.
      const message = error?.message || 'Failed to create notification'
      setSyncError(message)
      getToast().error(message)
      throw error
    }
  }, [commit])
  const deleteNotification = useCallback((id) => removeFrom('notifications', id), [removeFrom])
  const addAdmin = useCallback((payload) => addTo('admins', { role: 'Admin' }, payload), [addTo])
  const updateAdmin = useCallback((id, patch) => patchList('admins', id, patch), [patchList])
  const deleteAdmin = useCallback((id) => removeFrom('admins', id), [removeFrom])
  const addRole = useCallback((payload) => addTo('roles', { permissions: {} }, payload), [addTo])
  const addActivity = useCallback((payload) => addTo('activity', { admin: 'Admin', action: 'Created', date: 'Now', details: '' }, payload), [addTo])
  const addTopic = useCallback((payload) => addTo('topics', {
    title: '',
    duration: '0:00',
    uploaded: 'Today',
    visible: true,
    coverImage: null,
    video: null,
    image: null,
    body: '',
    gameId: null,
  }, payload), [addTo])
  const updateTopic = useCallback((id, patch) => patchList('topics', id, patch), [patchList])
  const deleteTopic = useCallback((id) => removeFrom('topics', id), [removeFrom])
  const updateSettings = useCallback(async (patch) => {
    commit((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
    try {
      const saved = await settingsApi.update(patch)
      commit((prev) => ({ ...prev, settings: { ...prev.settings, ...saved } }))
    } catch (error) {
      setSyncError(friendlyApiError(error.message))
      getToast().error(friendlyApiError(error.message))
      throw error
    }
  }, [commit])
  const markInboxRead = useCallback(async (id) => {
    commit((prev) => ({
      ...prev,
      inbox: prev.inbox.map((item) => (item.id === String(id) ? { ...item, read: true } : item)),
      unreadCount: Math.max(0, prev.unreadCount - 1),
    }))
    await inboxApi.markRead(id)
  }, [commit])
  const markInboxAllRead = useCallback(async () => {
    commit((prev) => ({
      ...prev,
      inbox: prev.inbox.map((item) => ({ ...item, read: true })),
      unreadCount: 0,
    }))
    await inboxApi.markAllRead()
  }, [commit])

  const value = useMemo(
    () => ({
      ...store,
      hydrating,
      ready,
      bootPhase,
      loadedKeys,
      loadingKeys,
      isLoaded,
      isResourceLoading,
      ensureResources,
      syncError,
      source,
      reload,
      addCategory,
      updateCategory,
      deleteCategory,
      addGame,
      updateGame,
      deleteGame,
      addChallenge,
      updateChallenge,
      deleteChallenge,
      addMedia,
      addSeason,
      updateSeason,
      deleteSeason,
      addLineup,
      updateLineup,
      deleteLineup,
      addBanner,
      updateBanner,
      deleteBanner,
      addHelper,
      updateHelper,
      deleteHelper,
      addMode,
      updateMode,
      deleteMode,
      addPunishment,
      updatePunishment,
      deletePunishment,
      addPackage,
      updatePackage,
      deletePackage,
      addCoupon,
      updateCoupon,
      deleteCoupon,
      updateAppUser,
      deleteAppUser,
      addTicketMessage,
      updateTicket,
      addNotification,
      deleteNotification,
      addAdmin,
      updateAdmin,
      deleteAdmin,
      addRole,
      addActivity,
      addTopic,
      updateTopic,
      deleteTopic,
      updateSettings,
      markInboxRead,
      markInboxAllRead,
    }),
    [
      store, hydrating, ready, bootPhase, loadedKeys, loadingKeys, isLoaded, isResourceLoading, ensureResources, syncError, source, reload, addCategory, updateCategory, deleteCategory, addGame, updateGame, deleteGame, addChallenge, updateChallenge, deleteChallenge, addMedia, addSeason, updateSeason, deleteSeason, addLineup, updateLineup, deleteLineup, addBanner, updateBanner, deleteBanner, addHelper, updateHelper, deleteHelper, addMode, updateMode, deleteMode, addPunishment, updatePunishment, deletePunishment, addPackage, updatePackage, deletePackage, addCoupon, updateCoupon, deleteCoupon, updateAppUser, deleteAppUser, addTicketMessage, updateTicket, addNotification, deleteNotification, addAdmin, updateAdmin, deleteAdmin, addRole, addActivity, addTopic, updateTopic, deleteTopic, updateSettings, markInboxRead, markInboxAllRead,
    ],
  )

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
}

export function useContent() {
  const context = useContext(ContentContext)
  if (!context) throw new Error('useContent must be used inside ContentProvider')
  return context
}
