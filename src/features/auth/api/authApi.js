import { fetchCurrentAdmin, forgotPassword, loginAdmin, logoutAdmin, resetPassword } from '@/services/admin/auth'
import { clearSession } from '@/lib/api/session'

export async function loginRequest(credentials) {
  return loginAdmin(credentials)
}

export async function logoutRequest() {
  await logoutAdmin()
}

export async function resetPasswordRequest(email) {
  return forgotPassword(email)
}

export async function confirmResetPassword({ token, password }) {
  return resetPassword({ token, password })
}

export async function restoreSession() {
  try {
    return await fetchCurrentAdmin()
  } catch {
    clearSession()
    return null
  }
}
