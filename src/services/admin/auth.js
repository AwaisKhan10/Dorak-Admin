import { endpoints } from '@/config/endpoints'
import { httpClient } from '@/lib/api/httpClient'
import { clearSession, getRefreshToken, persistAuth, writeSession } from '@/lib/api/session'
import { pickTokens, unwrapData, withId } from '@/lib/api/unwrap'

export function mapAdminUser(payload) {
  const data = unwrapData(payload) || payload || {}
  const admin = data.admin || data.user || data
  if (!admin || typeof admin !== 'object') return null
  return withId({
    id: admin.id,
    name: admin.name || admin.fullName || 'Admin',
    email: admin.email || '',
    role: admin.role || 'Super Admin',
    avatar: admin.avatar || '/logo.png',
  })
}

export async function loginAdmin({ email, password }) {
  const payload = await httpClient.post(endpoints.auth.login, { email, password }, { skipAuth: true })
  const tokens = pickTokens(payload)
  const admin = mapAdminUser(payload)
  persistAuth({ ...tokens, admin })
  return admin
}

export async function fetchCurrentAdmin() {
  const payload = await httpClient.get(endpoints.auth.me)
  const admin = mapAdminUser(payload)
  if (admin) writeSession(admin)
  return admin
}

export async function logoutAdmin() {
  try {
    await httpClient.post(endpoints.auth.logout, { refreshToken: getRefreshToken() })
  } catch {
    // Still clear local session.
  } finally {
    clearSession()
  }
}

export async function forgotPassword(email) {
  return httpClient.post(endpoints.auth.forgotPassword, { email }, { skipAuth: true })
}

export async function resetPassword({ token, password }) {
  return httpClient.post(endpoints.auth.resetPassword, { token, password }, { skipAuth: true })
}
