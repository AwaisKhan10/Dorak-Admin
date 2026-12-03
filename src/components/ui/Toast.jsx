import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, CircleAlert, X } from 'lucide-react'
import { useLocale } from '@/i18n/locale'

const ToastContext = createContext(null)

let toastApi = {
  success: () => {},
  error: () => {},
  info: () => {},
}

export function getToast() {
  return toastApi
}

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const { t } = useLocale()

  const dismiss = useCallback((id) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const push = useCallback((message, tone = 'info') => {
    if (!message) return
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setItems((prev) => [...prev.slice(-3), { id, message: t(String(message)), tone }])
    window.setTimeout(() => {
      setItems((prev) => prev.filter((item) => item.id !== id))
    }, 3200)
  }, [t])

  const value = useMemo(
    () => ({
      success: (message) => push(message, 'success'),
      error: (message) => push(message, 'error'),
      info: (message) => push(message, 'info'),
      dismiss,
    }),
    [dismiss, push],
  )

  toastApi = value

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="snackbar-stack" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`snackbar snackbar-${item.tone}`} role="status">
            <span className="snackbar-icon">
              {item.tone === 'error' ? <CircleAlert size={18} /> : <CheckCircle2 size={18} />}
            </span>
            <p>{item.message}</p>
            <button type="button" className="snackbar-close" onClick={() => dismiss(item.id)} aria-label={t('Dismiss')}>
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside ToastProvider')
  return context
}
