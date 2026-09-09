import { AuthProvider } from '@/features/auth/context/AuthContext'
import { ContentProvider } from '@/features/content/context/ContentContext'

export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ContentProvider>{children}</ContentProvider>
    </AuthProvider>
  )
}
