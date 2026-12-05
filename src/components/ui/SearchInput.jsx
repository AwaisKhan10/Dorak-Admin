import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/i18n/locale'

/** Search inputs outside TextField still get translated placeholders. */
export function SearchInput({ placeholder, value, defaultValue, onChange, ...props }) {
  const { t } = useLocale()
  const isControlled = value !== undefined
  const [local, setLocal] = useState(() => String((isControlled ? value : defaultValue) ?? ''))
  const skipEmit = useRef(true)

  useEffect(() => {
    if (isControlled) setLocal(String(value ?? ''))
  }, [isControlled, value])

  useEffect(() => {
    if (!onChange) return undefined
    if (skipEmit.current) {
      skipEmit.current = false
      return undefined
    }
    const handle = window.setTimeout(() => {
      onChange({ target: { value: local } })
    }, 220)
    return () => window.clearTimeout(handle)
  }, [local, onChange])

  return (
    <input
      {...props}
      value={local}
      onChange={(event) => setLocal(event.target.value)}
      placeholder={placeholder != null ? t(placeholder) : placeholder}
    />
  )
}
