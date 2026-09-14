import { AuthProvider } from '@/features/auth/context/AuthContext'
import { ContentProvider } from '@/features/content/context/ContentContext'
import { ToastProvider } from '@/components/ui/Toast'

export function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <ContentProvider>{children}</ContentProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
