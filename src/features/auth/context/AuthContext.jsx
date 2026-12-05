import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getToken, readSession, writeSession } from '@/lib/api/session'
import { loginRequest, logoutRequest, restoreSession } from '@/features/auth/api/authApi'

const AuthContext = createContext(null)

async function loadWebPush() {
  return import('@/services/fcm/webPush')
}

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => (getToken() ? readSession() : null))
  const [loading, setLoading] = useState(false)
  const [initializing, setInitializing] = useState(Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) {
      setInitializing(false)
      return undefined
    }

    let cancelled = false
    restoreSession()
      .then((nextAdmin) => {
        if (cancelled) return
        setAdmin(nextAdmin)
        if (nextAdmin) {
          loadWebPush()
            .then(({ registerAdminPush }) => registerAdminPush())
            .catch(() => {})
        }
      })
      .finally(() => {
        if (!cancelled) setInitializing(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (credentials) => {
    setLoading(true)
    try {
      const nextAdmin = await loginRequest(credentials)
      writeSession(nextAdmin)
      setAdmin(nextAdmin)
      loadWebPush()
        .then(({ registerAdminPush }) => registerAdminPush())
        .catch(() => {})
      return nextAdmin
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      const { unregisterAdminPush } = await loadWebPush()
      await unregisterAdminPush()
    } catch {
      // Ignore push cleanup failures on logout.
    }
    await logoutRequest()
    setAdmin(null)
  }, [])

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      loading,
      initializing,
      firebaseEnabled: false,
      login,
      logout,
    }),
    [admin, initializing, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
