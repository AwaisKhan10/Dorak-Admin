export const chartRanges = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: '7 Days' },
  { id: '30d', label: '30 Days' },
  { id: 'year', label: 'Year' },
]

export const gamePeriods = [
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'all', label: 'All Time' },
]

/** Reports page: weekly / monthly / yearly / custom. */
export const reportRanges = [
  { id: '7d', label: 'Weekly' },
  { id: '30d', label: 'Monthly' },
  { id: 'year', label: 'Yearly' },
  { id: 'custom', label: 'Custom' },
]

export const activityDateRanges = [
  { id: '7d', label: 'Last 7 days' },
  { id: '30d', label: 'Last 30 days' },
  { id: 'year', label: 'Last year' },
  { id: 'all', label: 'All time' },
  { id: 'custom', label: 'Custom' },
]

export function customRangeQuery(from, to) {
  const fromDate = from ? startOfDay(new Date(from)) : null
  let toDate = to ? new Date(to) : new Date()
  if (to) {
    toDate = new Date(to)
    toDate.setHours(23, 59, 59, 999)
  }
  return {
    range: 'custom',
    period: 'custom',
    from: fromDate && !Number.isNaN(fromDate.getTime()) ? fromDate.toISOString() : undefined,
    to: toDate && !Number.isNaN(toDate.getTime()) ? toDate.toISOString() : undefined,
  }
}

export function reportRangeQuery(rangeId, customFrom = '', customTo = '') {
  if (rangeId === 'custom') return customRangeQuery(customFrom, customTo)
  if (rangeId === 'all') return { range: 'all', period: 'all', from: undefined, to: undefined }
  return rangeQuery(rangeId === 'weekly' ? '7d' : rangeId === 'monthly' ? '30d' : rangeId === 'yearly' ? 'year' : rangeId)
}

const DAY_MS = 24 * 60 * 60 * 1000

function startOfDay(date) {
  const next = new Date(date)
  next.setHours(0, 0, 0, 0)
  return next
}

function isoDay(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseAmount(value) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const parsed = Number(String(value ?? '').replace(/[^0-9.-]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export function parseWhen(value) {
  if (!value) return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export function rangeWindow(rangeId) {
  const to = new Date()
  const from = startOfDay(to)
  if (rangeId === 'today') {
    return { from: from.toISOString(), to: to.toISOString(), fromDate: from, toDate: to }
  }
  if (rangeId === '7d') {
    from.setDate(from.getDate() - 6)
  } else if (rangeId === 'year') {
    from.setFullYear(from.getFullYear() - 1)
  } else {
    from.setDate(from.getDate() - 29)
  }
  return { from: from.toISOString(), to: to.toISOString(), fromDate: from, toDate: to }
}

export function gamePeriodWindow(periodId) {
  if (periodId === 'all') {
    return { from: undefined, to: undefined, fromDate: null, toDate: new Date() }
  }
  return rangeWindow(periodId === 'week' ? '7d' : '30d')
}

export function rangeQuery(rangeId) {
  const window = rangeWindow(rangeId)
  return {
    range: rangeId,
    period: rangeId,
    from: window.from,
    to: window.to,
  }
}

export function gamePeriodQuery(periodId) {
  const window = gamePeriodWindow(periodId)
  return {
    period: periodId,
    range: periodId === 'week' ? '7d' : periodId === 'month' ? '30d' : 'all',
    from: window.from,
    to: window.to,
  }
}

function hourLabel(hour) {
  const suffix = hour >= 12 ? 'p' : 'a'
  const normalized = hour % 12 === 0 ? 12 : hour % 12
  return `${normalized}${suffix}`
}

export function makeBuckets(rangeId) {
  const now = new Date()
  if (rangeId === 'today') {
    return [0, 3, 6, 9, 12, 15, 18, 21].map((hour) => ({
      key: hour,
      label: hourLabel(hour),
      value: 0,
    }))
  }
  if (rangeId === 'year') {
    const buckets = []
    for (let index = 11; index >= 0; index -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - index, 1)
      buckets.push({
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        value: 0,
      })
    }
    return buckets
  }
  const days = rangeId === '7d' ? 7 : 30
  const step = rangeId === '7d' ? 1 : 3
  const buckets = []
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    if (offset !== 0 && offset !== days - 1 && (days - 1 - offset) % step !== 0) continue
    const date = startOfDay(new Date(now.getTime() - offset * DAY_MS))
    buckets.push({
      key: isoDay(date),
      label: rangeId === '7d'
        ? date.toLocaleDateString('en-US', { weekday: 'short' })
        : String(date.getDate()),
      value: 0,
    })
  }
  return buckets
}

function matchBucket(buckets, rangeId, point) {
  const when = parseWhen(point.at || point.date || point.createdAt || point.day)
  if (rangeId === 'today') {
    const hour = when ? when.getHours() : Number.parseInt(String(point.label), 10)
    if (!Number.isFinite(hour)) {
      return buckets.find((bucket) => bucket.label === point.label)
    }
    return buckets.reduce((best, bucket) => (
      Math.abs(bucket.key - hour) < Math.abs((best?.key ?? 99) - hour) ? bucket : best
    ), null)
  }
  if (rangeId === 'year') {
    const key = when
      ? `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, '0')}`
      : null
    return buckets.find((bucket) => bucket.key === key || bucket.label === point.label)
  }
  const key = when ? isoDay(when) : null
  return buckets.find((bucket) => bucket.key === key || bucket.label === point.label)
}

export function fillBuckets(rangeId, points = []) {
  const buckets = makeBuckets(rangeId)
  points.forEach((point) => {
    const bucket = matchBucket(buckets, rangeId, point)
    if (bucket) bucket.value += parseAmount(point.value)
  })
  return buckets.map(({ label, value }) => ({ label, value }))
}

export function seriesFromTransactions(rangeId, rows = []) {
  const { fromDate, toDate } = rangeWindow(rangeId)
  const points = rows
    .map((row) => ({
      at: parseWhen(row.createdAt || row.date || row.paidAt),
      value: parseAmount(row.amount ?? row.total ?? row.value),
    }))
    .filter((row) => row.at && row.at >= fromDate && row.at <= toDate)
  return fillBuckets(rangeId, points)
}

export function gamesFromMatches(periodId, matches = [], games = []) {
  const { fromDate, toDate } = gamePeriodWindow(periodId)
  const counts = new Map()
  matches.forEach((match) => {
    const when = parseWhen(match.createdAt || match.startedAt || match.playedAt || match.date)
    if (fromDate && when && (when < fromDate || when > toDate)) return
    const gameId = String(match.gameId || match.game?.id || match.game || match.name || '')
    if (!gameId) return
    const current = counts.get(gameId) || {
      id: gameId,
      game: match.gameName || match.game?.name || match.game || match.name || 'Game',
      category: match.categoryName || match.category || match.game?.category || '',
      sessions: 0,
    }
    current.sessions += 1
    counts.set(gameId, current)
  })
  const rows = [...counts.values()]
  if (!rows.length && periodId === 'all') {
    return games
      .map((game, index) => ({
        id: game.id,
        rank: index + 1,
        game: game.name || 'Game',
        category: game.category || game.categoryName || '',
        sessions: game.sessions ?? game.plays ?? 0,
        trend: game.trend ?? 0,
      }))
      .sort((left, right) => right.sessions - left.sessions)
      .map((row, index) => ({ ...row, rank: index + 1 }))
  }
  return rows
    .sort((left, right) => right.sessions - left.sessions)
    .slice(0, 10)
    .map((row, index) => ({ ...row, rank: index + 1, trend: row.trend ?? 0 }))
}
