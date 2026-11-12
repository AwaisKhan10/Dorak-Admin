import { withId } from '@/lib/api/unwrap'

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function titleStatus(status) {
  if (!status) return status
  const key = String(status).toLowerCase()
  if (key === 'active') return 'Active'
  if (key === 'suspended') return 'Suspended'
  if (key === 'inactive') return 'Inactive'
  return status
}

export function apiStatus(status) {
  const key = String(status || '').toLowerCase()
  if (key === 'active') return 'active'
  if (key === 'suspended') return 'suspended'
  return key || 'active'
}

export function mapPlayer(item) {
  const row = withId(item)
  return {
    ...row,
    name: row.name || row.fullName || 'Player',
    email: row.email || '',
    phone: row.phone || [row.countryCode, row.phoneNumber].filter(Boolean).join(' '),
    rounds: row.rounds ?? row.roundBalance ?? 0,
    sessions: row.sessions ?? row.sessionCount ?? 0,
    spent: row.spent ?? row.totalSpent ?? '$0',
    joined: row.joined || formatDate(row.createdAt || row.joinedAt),
    registeredVia: row.registeredVia || row.authProvider || 'Email',
    status: titleStatus(row.status) || 'Active',
    avatar: row.avatar || '/logo.png',
  }
}

export function mapTicket(item) {
  const row = withId(item)
  return {
    ...row,
    subject: row.subject || row.title || 'Support ticket',
    user: row.user || row.userName || row.player?.name || row.email || '',
    userId: row.userId != null ? String(row.userId) : row.playerId != null ? String(row.playerId) : row.userId,
    submitted: row.submitted || formatDateTime(row.createdAt),
    status: row.status || 'New',
    attachments: row.attachments || 'None',
    messages: (row.messages || []).map(mapTicketMessage),
  }
}

export function mapTicketMessage(item) {
  const fromAdmin = item.from === 'support' || item.from === 'admin' || item.sender === 'admin' || item.role === 'admin'
  return {
    from: fromAdmin ? 'support' : (item.from || 'user'),
    text: item.text || item.body || item.message || '',
  }
}

export function mapBroadcast(item) {
  const row = withId(item)
  // Prefer API delivered string as-is (e.g. "1 / 1" = FCM successes / tokens).
  const delivered =
    row.delivered != null && String(row.delivered).trim() !== ''
      ? String(row.delivered)
      : `${row.deliveredCount ?? 0} / ${row.tokens ?? row.targeted ?? row.targetCount ?? 0}`
  return {
    ...row,
    title: row.title || '',
    body: row.body || row.message || '',
    audience: row.audience || 'All users',
    sent: row.sent || formatDateTime(row.sentAt || row.createdAt) || 'Scheduled',
    delivered,
    targeted: String(row.targeted ?? row.targetCount ?? '0'),
    opened: String(row.opened ?? row.openedCount ?? '0'),
    failed: String(row.failed ?? row.failedCount ?? '0'),
    status: row.status || (row.delivery === 'now' ? 'Sent' : 'Scheduled'),
    pushResult: row.pushResult || null,
  }
}

export function mapInboxItem(item) {
  const row = withId(item)
  return {
    ...row,
    title: row.title || row.type || 'Notification',
    body: row.body || row.message || '',
    type: row.type || 'ticket',
    read: Boolean(row.read || row.isRead),
    createdAt: row.createdAt || row.sentAt || '',
  }
}

export function mapActivity(item) {
  const row = withId(item)
  return {
    ...row,
    date: row.date || formatDateTime(row.createdAt),
    admin: row.admin || row.adminName || row.actor || '',
    action: row.action || row.type || 'Updated',
    details: row.details || row.detail || row.description || '',
  }
}

export function mapAdminStaff(item) {
  const row = withId(item)
  return {
    ...row,
    name: row.name || 'Admin',
    email: row.email || '',
    role: row.role || 'Admin',
    lastActive: row.lastActive || formatDateTime(row.updatedAt) || '—',
  }
}

export function mapTransaction(item) {
  const row = withId(item)
  return {
    ...row,
    date: row.date || formatDateTime(row.createdAt),
    user: row.user || row.email || row.player?.email || '',
    type: row.type || 'Purchase',
    package: row.package || row.packageLabel || row.label || '',
    rounds: row.rounds ?? row.roundsDelta ?? '',
    amount: row.amount ?? row.total ?? '',
    coupon: row.coupon || row.couponCode || '',
    recipient: row.recipient || row.giftRecipient || '',
  }
}

export function mapDashboardActivity(item) {
  const row = withId(item)
  return {
    id: row.id,
    title: row.title || row.action || 'Activity',
    detail: row.detail || row.details || row.description || '',
    time: row.time || row.date || formatDateTime(row.createdAt),
  }
}

export function mapTopGame(item, index) {
  const row = withId(item)
  return {
    id: row.id || String(index + 1),
    rank: row.rank ?? index + 1,
    game: row.game || row.name || 'Game',
    category: row.category || row.categoryName || '',
    sessions: row.sessions ?? row.plays ?? 0,
    trend: row.trend ?? row.change ?? 0,
  }
}

export function mapChartSeries(raw) {
  if (raw == null) return []
  if (Array.isArray(raw.labels) && Array.isArray(raw.values)) {
    return raw.labels.map((label, index) => ({
      label,
      value: Number(raw.values[index] ?? 0),
      date: raw.dates?.[index] || raw.labels[index],
    }))
  }
  const nested = Array.isArray(raw)
    ? raw
    : [raw.points, raw.series, raw.items, raw.chart, raw.revenue].find(Array.isArray)
  if (!Array.isArray(nested)) return []
  return nested.map((item, index) => ({
    label: item.label || item.date || item.name || item.day || String(index + 1),
    value: Number(item.value ?? item.amount ?? item.revenue ?? item.sessions ?? 0),
    date: item.date || item.day || item.at || item.createdAt,
    at: item.at || item.createdAt || item.date,
  }))
}

function formatStatNumber(value) {
  const raw = String(value ?? '0').trim()
  if (!raw) return '0'
  if (/[$,]/.test(raw) && Number.isNaN(Number(raw.replace(/[^0-9.-]/g, '')))) return raw
  const num = Number(String(raw).replace(/[^0-9.-]/g, ''))
  if (!Number.isFinite(num)) return raw
  return num.toLocaleString('en-US')
}

export function mapStats(raw = {}) {
  const data = raw.stats || raw
  const revenueRaw = data.revenue ?? data.totalRevenue ?? '0'
  const revenueText = String(revenueRaw)
  const revenue = /\$/.test(revenueText)
    ? revenueText
    : `${formatStatNumber(revenueRaw)}$`
  return [
    { id: 'users', label: 'Total Users', value: formatStatNumber(data.totalUsers ?? data.users ?? data.players ?? '0') },
    { id: 'sessions', label: 'Sessions Played', value: formatStatNumber(data.sessionsPlayed ?? data.sessions ?? data.matches ?? '0') },
    { id: 'revenue', label: 'Revenue', value: revenue },
    { id: 'challenges', label: 'Active Challenges', value: formatStatNumber(data.activeChallenges ?? data.challenges ?? '0') },
  ]
}
