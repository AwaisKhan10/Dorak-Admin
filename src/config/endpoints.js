export const endpoints = {
  health: '/health',
  auth: {
    login: '/auth/login',
    adminLogin: '/admin/auth/login',
    me: '/auth/me',
    refresh: '/auth/refresh',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    logout: '/auth/logout',
  },
  dashboard: '/admin/dashboard',
  dashboardStats: '/admin/dashboard/stats',
  dashboardRevenue: '/admin/dashboard/revenue',
  dashboardActivity: '/admin/dashboard/activity',
  topGames: '/admin/dashboard/top-games',
  reports: '/admin/reports',
  reportsSummary: '/admin/reports/summary',
  matches: '/admin/matches',
  players: '/admin/players',
  users: '/admin/users',
  admins: '/admin/admins',
  roles: '/admin/roles',
  categories: '/admin/categories',
  games: '/admin/games',
  challenges: '/admin/challenges',
  media: '/admin/media',
  mediaUpload: '/admin/media/upload',
  seasons: '/admin/seasons',
  lineups: '/admin/lineups',
  banners: '/admin/banners',
  helpers: '/admin/helpers',
  gameModes: '/admin/game-modes',
  punishments: '/admin/punishments',
  packages: '/admin/packages',
  coupons: '/admin/coupons',
  transactions: '/admin/transactions',
  transactionsExport: '/admin/transactions/export',
  tickets: '/admin/tickets',
  notifications: '/admin/notifications',
  notificationsSend: '/admin/notifications/send',
  settings: '/admin/settings',
  activity: '/admin/activity',
  topics: '/admin/how-to-play/topics',
  inbox: '/admin/inbox',
  inboxUnread: '/admin/inbox/unread-count',
  inboxReadAll: '/admin/inbox/read-all',
  inboxRegister: '/admin/inbox/register-device',
  inboxUnregister: '/admin/inbox/unregister-device',
}

export function playerStatusPath(id) {
  return `${endpoints.players}/${id}/status`
}

export function ticketMessagesPath(id) {
  return `${endpoints.tickets}/${id}/messages`
}

export function inboxReadPath(id) {
  return `${endpoints.inbox}/${id}/read`
}
