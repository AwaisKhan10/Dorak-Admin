const TOKEN_KEY = 'dorak_admin_token'
const REFRESH_KEY = 'dorak_admin_refresh'
const SESSION_KEY = 'dorak_admin_session'
const FCM_KEY = 'dorak_admin_fcm'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY)
}

export function setRefreshToken(token) {
  if (token) localStorage.setItem(REFRESH_KEY, token)
  else localStorage.removeItem(REFRESH_KEY)
}

export function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeSession(admin) {
  if (admin) localStorage.setItem(SESSION_KEY, JSON.stringify(admin))
  else localStorage.removeItem(SESSION_KEY)
}

export function getStoredFcmToken() {
  return localStorage.getItem(FCM_KEY)
}

export function setStoredFcmToken(token) {
  if (token) localStorage.setItem(FCM_KEY, token)
  else localStorage.removeItem(FCM_KEY)
}

export function clearSession() {
  setToken(null)
  setRefreshToken(null)
  writeSession(null)
}

export function persistAuth({ token, refreshToken, admin }) {
  if (token) setToken(token)
  if (refreshToken) setRefreshToken(refreshToken)
  if (admin) writeSession(admin)
}
