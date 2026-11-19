export const COLLECTIONS = {
  categories: 'categories',
  games: 'games',
  challenges: 'challenges',
  media: 'media',
  seasons: 'seasons',
  lineups: 'lineups',
  banners: 'banners',
  helpers: 'helpers',
  gameModes: 'gameModes',
  punishments: 'punishments',
  packages: 'packages',
  coupons: 'coupons',
  transactions: 'transactions',
  appUsers: 'appUsers',
  tickets: 'tickets',
  notifications: 'notifications',
  admins: 'admins',
  activity: 'activity',
  topics: 'topics',
}

export const LIST_KEYS = Object.keys(COLLECTIONS)

export const DOCS = {
  settings: { collection: 'settings', id: 'app' },
  bootstrap: { collection: 'system', id: 'bootstrap' },
}

export const STORAGE_FOLDERS = {
  media: 'media',
  categories: 'content/categories',
  games: 'content/games',
  banners: 'campaigns/banners',
  seasons: 'campaigns/seasons',
  lineups: 'campaigns/lineups',
  topics: 'content/howtoplay',
  uploads: 'uploads',
}
