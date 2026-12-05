import { endpoints, inboxReadPath, playerStatusPath, ticketMessagesPath } from '@/config/endpoints'
import { httpClient } from '@/lib/api/httpClient'
import { unwrapCount, unwrapData, unwrapItem, unwrapList, withId } from '@/lib/api/unwrap'
import { createResource } from '@/services/admin/resource'
import { challengePayload } from '@/features/challenges/challengePayload'
import {
  apiStatus,
  mapActivity,
  mapAdminStaff,
  mapBroadcast,
  mapChartSeries,
  mapDashboardActivity,
  mapInboxItem,
  mapPlayer,
  mapStats,
  mapTicket,
  mapTopGame,
  mapTransaction,
} from '@/services/admin/mappers'

export const categoriesApi = createResource(endpoints.categories)
export const gamesApi = createResource(endpoints.games)
const challengeResource = createResource(endpoints.challenges)
function isPreparedChallengeBody(body = {}) {
  return Array.isArray(body.variations)
    && body.variations.some((item) => item?.content1Data || item?.answerData)
}

export const challengesApi = {
  ...challengeResource,
  // Form already builds challengePayload — don't run it twice (double-wrap broke saves).
  create: (body) => challengeResource.create(
    isPreparedChallengeBody(body) ? body : challengePayload(body),
  ),
  update: async (id, body) => {
    // List Active/Inactive toggle — patch only that field.
    if (typeof body.active === 'boolean' && Object.keys(body).length === 1) {
      return challengeResource.update(id, body)
    }
    // Form saves already run challengePayload; avoid extra GET before PATCH.
    if (body.gameId != null || Array.isArray(body.variations) || body.title != null) {
      return challengeResource.update(
        id,
        isPreparedChallengeBody(body) ? body : challengePayload(body),
      )
    }
    // Partial patches (e.g. activate from list) still need a merge.
    const existing = await challengeResource.get(id)
    return challengeResource.update(id, challengePayload({ ...existing, ...body }))
  },
  replace: (id, body) => challengeResource.replace(
    id,
    isPreparedChallengeBody(body) ? body : challengePayload(body),
  ),
}
export const seasonsApi = createResource(endpoints.seasons)
export const lineupsApi = createResource(endpoints.lineups)
export const bannersApi = createResource(endpoints.banners)
export const helpersApi = createResource(endpoints.helpers)
export const gameModesApi = createResource(endpoints.gameModes)
export const punishmentsApi = createResource(endpoints.punishments)
export const packagesApi = createResource(endpoints.packages)
export const couponsApi = createResource(endpoints.coupons)
export const rolesApi = createResource(endpoints.roles)
export const topicsApi = createResource(endpoints.topics)
export const adminsApi = createResource(endpoints.admins, { normalize: mapAdminStaff })
export const playersApi = {
  ...createResource(endpoints.players, { normalize: mapPlayer }),
  setStatus: async (id, status) => withId(unwrapItem(await httpClient.patch(playerStatusPath(id), { status: apiStatus(status) }))),
}
export const usersApi = createResource(endpoints.users, { normalize: mapPlayer })
export const ticketsApi = {
  ...createResource(endpoints.tickets, { normalize: mapTicket }),
  reply: async (id, text) => unwrapItem(await httpClient.post(ticketMessagesPath(id), { text })),
}
export const notificationsApi = {
  ...createResource(endpoints.notifications, { normalize: mapBroadcast }),
  send: async (body) => mapBroadcast(unwrapItem(await httpClient.post(endpoints.notificationsSend, body))),
}
export const mediaApi = {
  ...createResource(endpoints.media),
  upload: async (file) => {
    const form = new FormData()
    form.append('file', file)
    return withId(unwrapItem(await httpClient.upload(endpoints.mediaUpload, form)))
  },
}
export const settingsApi = {
  get: async () => unwrapData(await httpClient.get(endpoints.settings)) || {},
  update: async (patch) => unwrapData(await httpClient.patch(endpoints.settings, patch)) || patch,
}
export const activityApi = {
  list: async (query) => unwrapList(await httpClient.get(endpoints.activity, query)).map(mapActivity),
}
export const transactionsApi = {
  list: async (query) => unwrapList(await httpClient.get(endpoints.transactions, query)).map(mapTransaction),
  exportCsv: (query) => httpClient.blob(endpoints.transactionsExport, query),
}
export const inboxApi = {
  list: async (query) => unwrapList(await httpClient.get(endpoints.inbox, query)).map(mapInboxItem),
  unreadCount: async () => unwrapCount(await httpClient.get(endpoints.inboxUnread)),
  markRead: (id) => httpClient.patch(inboxReadPath(id)),
  markAllRead: () => httpClient.patch(endpoints.inboxReadAll),
  registerDevice: (body) => httpClient.post(endpoints.inboxRegister, body),
  unregisterDevice: (body) => httpClient.post(endpoints.inboxUnregister, body),
}
export const dashboardApi = {
  overview: async (query) => unwrapData(await httpClient.get(endpoints.dashboard, query)) || {},
  stats: async (query) => mapStats(unwrapData(await httpClient.get(endpoints.dashboardStats, query)) || {}),
  revenue: async (query = '30d') => {
    const params = typeof query === 'string' ? { range: query } : query
    return mapChartSeries(unwrapData(await httpClient.get(endpoints.dashboardRevenue, params)))
  },
  activity: async (limit = 20) => unwrapList(await httpClient.get(endpoints.dashboardActivity, { limit })).map(mapDashboardActivity),
  topGames: async (query) => unwrapList(await httpClient.get(endpoints.topGames, query)).map(mapTopGame),
  reports: async (query) => unwrapData(await httpClient.get(endpoints.reports, query)) || {},
  reportsSummary: async (query) => unwrapData(await httpClient.get(endpoints.reportsSummary, query)) || {},
  matches: async (query) => unwrapList(await httpClient.get(endpoints.matches, query)),
}

export const resources = {
  categories: categoriesApi,
  games: gamesApi,
  challenges: challengesApi,
  media: mediaApi,
  seasons: seasonsApi,
  lineups: lineupsApi,
  banners: bannersApi,
  helpers: helpersApi,
  gameModes: gameModesApi,
  punishments: punishmentsApi,
  packages: packagesApi,
  coupons: couponsApi,
  transactions: transactionsApi,
  appUsers: playersApi,
  tickets: ticketsApi,
  notifications: notificationsApi,
  admins: adminsApi,
  activity: activityApi,
  topics: topicsApi,
  roles: rolesApi,
}
