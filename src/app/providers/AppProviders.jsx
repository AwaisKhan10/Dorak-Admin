import { AuthProvider } from '@/features/auth/context/AuthContext'
import { ContentProvider } from '@/features/content/context/ContentContext'
import { ToastProvider } from '@/components/ui/Toast'
import { LocaleProvider } from '@/i18n/locale'

export function AppProviders({ children }) {
  return (
    <LocaleProvider>
      <ToastProvider>
        <AuthProvider>
          <ContentProvider>{children}</ContentProvider>
        </AuthProvider>
      </ToastProvider>
    </LocaleProvider>
  )
}
