import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { ar } from '@/i18n/ar'

const STORAGE_KEY = 'dorak-admin-locale'
const LocaleContext = createContext(null)

function readStoredLocale() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    if (value === 'ar' || value === 'en') return value
  } catch {
    // ignore
  }
  return 'en'
}

function formatMessage(template, vars = {}) {
  return String(template).replace(/\{\{(\w+)\}\}|\$\{(\w+)\}/g, (_, a, b) => {
    const key = a || b
    return vars[key] != null ? String(vars[key]) : ''
  })
}

export function LocaleProvider({ children }) {
  const [locale, setLocaleState] = useState(readStoredLocale)

  const setLocale = useCallback((next) => {
    const value = next === 'ar' ? 'ar' : 'en'
    setLocaleState(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // ignore
    }
  }, [])

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'ar' ? 'en' : 'ar')
  }, [locale, setLocale])

  useEffect(() => {
    const root = document.documentElement
    root.lang = locale === 'ar' ? 'ar' : 'en'
    root.dir = locale === 'ar' ? 'rtl' : 'ltr'
    root.dataset.locale = locale
  }, [locale])

  const t = useCallback((text, vars) => {
    if (text == null) return ''
    const key = String(text).replace(/\s+/g, ' ').trim()
    if (!key) return ''
    const translated = locale === 'ar' ? (ar[key] ?? key) : key
    return vars ? formatMessage(translated, vars) : translated
  }, [locale])

  const value = useMemo(() => ({
    locale,
    isRtl: locale === 'ar',
    setLocale,
    toggleLocale,
    t,
  }), [locale, setLocale, toggleLocale, t])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    return {
      locale: 'en',
      isRtl: false,
      setLocale: () => {},
      toggleLocale: () => {},
      t: (text) => (text == null ? '' : String(text)),
    }
  }
  return ctx
}
