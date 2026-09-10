import { env } from '@/config/env'
import { endpoints } from '@/config/endpoints'
import { getRefreshToken, getToken, persistAuth, setToken } from '@/lib/api/session'
import { pickTokens, unwrapData } from '@/lib/api/unwrap'

const SKIP_AUTH = new Set([
  endpoints.auth.login,
  endpoints.auth.adminLogin,
  endpoints.auth.refresh,
  endpoints.auth.forgotPassword,
  endpoints.auth.resetPassword,
  endpoints.health,
])

function apiOrigin() {
  return env.apiUrl.startsWith('http') ? env.apiUrl : 'https://dorak-backend.vercel.app/api'
}

let refreshPromise = null

function withQuery(path, query) {
  if (!query) return path
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    params.set(key, String(value))
  })
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
}

function isFormData(body) {
  return typeof FormData !== 'undefined' && body instanceof FormData
}

async function parseBody(response) {
  const type = response.headers.get('content-type') || ''
  if (type.includes('application/json')) return response.json()
  const text = await response.text()
  return text || null
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new Error('Session expired')

  refreshPromise = (async () => {
    const response = await fetch(`${env.apiUrl}${endpoints.auth.refresh}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    const payload = await parseBody(response)
    if (!response.ok || payload?.success === false) {
      throw new Error(payload?.message || 'Session expired')
    }
    const tokens = pickTokens(payload)
    if (!tokens.token) throw new Error('Session expired')
    persistAuth(tokens)
    return tokens.token
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

async function request(path, options = {}, retry = true) {
  const { query, skipAuth, ...rest } = options
  const urlPath = withQuery(path, query)
  const headers = { ...(rest.headers || {}) }
  const token = skipAuth || SKIP_AUTH.has(path) ? null : getToken()

  if (!isFormData(rest.body) && rest.body != null && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${env.apiUrl}${urlPath}`, { ...rest, headers })
  } catch (error) {
    const reason = error?.message || 'Failed to fetch'
    throw new Error(
      reason === 'Failed to fetch'
        ? `Cannot reach ${apiOrigin()}. Backend is down, blocked by CORS, or failed to start.`
        : reason,
    )
  }

  if (response.status === 401 && retry && token && path !== endpoints.auth.refresh) {
    try {
      await refreshAccessToken()
      return request(path, options, false)
    } catch {
      setToken(null)
    }
  }

  if (options.blob) {
    if (!response.ok) {
      const payload = await parseBody(response)
      throw new Error(payload?.message || `Request failed (${response.status})`)
    }
    return response.blob()
  }

  const payload = await parseBody(response)
  if (!response.ok || payload?.success === false) {
    const message = payload?.message || payload?.errors?.[0]?.message || `Request failed (${response.status})`
    throw new Error(message)
  }
  return payload
}

export const httpClient = {
  get: (path, query) => request(path, { method: 'GET', query }),
  post: (path, body, options = {}) => request(path, {
    method: 'POST',
    body: isFormData(body) ? body : JSON.stringify(body ?? {}),
    ...options,
  }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body ?? {}) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body ?? {}) }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload: (path, formData) => request(path, { method: 'POST', body: formData }),
  blob: (path, query) => request(path, { method: 'GET', query, blob: true }),
}

export async function pingApi() {
  try {
    await httpClient.get(endpoints.health)
    return { ok: true, message: `API reachable at ${env.apiUrl}` }
  } catch (error) {
    return { ok: false, message: error.message || 'API is not reachable' }
  }
}

export { unwrapData }
