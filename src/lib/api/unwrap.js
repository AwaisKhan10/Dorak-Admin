export function unwrapData(payload) {
  if (payload == null) return payload
  if (Object.prototype.hasOwnProperty.call(payload, 'data')) return payload.data
  return payload
}

export function unwrapList(payload) {
  const data = unwrapData(payload)
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  if (Array.isArray(data?.rows)) return data.rows
  if (Array.isArray(data?.results)) return data.results
  if (Array.isArray(data?.notifications)) return data.notifications
  if (Array.isArray(data?.games)) return data.games
  if (Array.isArray(data?.topGames)) return data.topGames
  if (Array.isArray(data?.matches)) return data.matches
  return []
}

export function unwrapItem(payload) {
  const data = unwrapData(payload)
  if (data == null) return data
  if (Array.isArray(data)) return data[0]
  if (data.item && typeof data.item === 'object') return data.item
  if (data.admin && typeof data.admin === 'object' && !data.id && !data.token) return data.admin
  if (data.user && typeof data.user === 'object' && !data.id && !data.token) return data.user
  return data
}

export function unwrapCount(payload) {
  const data = unwrapData(payload)
  if (typeof data === 'number') return data
  return Number(data?.count ?? data?.unread ?? data?.unreadCount ?? 0)
}

export function pickTokens(payload) {
  const data = unwrapData(payload) || {}
  return {
    token: payload?.token || data.token || data.accessToken || null,
    refreshToken: payload?.refreshToken || data.refreshToken || null,
  }
}

export function withId(item) {
  if (!item || typeof item !== 'object') return item
  const id = item.id ?? item._id
  return id == null ? { ...item } : { ...item, id: String(id) }
}
