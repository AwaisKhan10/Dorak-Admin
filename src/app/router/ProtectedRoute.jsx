import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { paths } from '@/app/router/paths'
import { BootScreen } from '@/components/layout/BootScreen'

export function ProtectedRoute() {
  const { isAuthenticated, initializing } = useAuth()
  const location = useLocation()

  if (initializing) return <BootScreen label="Checking session..." />

  if (!isAuthenticated) {
    return <Navigate to={paths.login} replace state={{ from: location }} />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, initializing } = useAuth()

  if (initializing) return <BootScreen label="Checking session..." />

  if (isAuthenticated) {
    return <Navigate to={paths.dashboard} replace />
  }

  return <Outlet />
}
