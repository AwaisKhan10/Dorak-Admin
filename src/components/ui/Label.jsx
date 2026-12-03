import { useLocale } from '@/i18n/locale'

/** Translates field labels without changing layout styles. */
export function Label({ children, className = 'field-label', htmlFor, ...props }) {
  const { t } = useLocale()
  const content = typeof children === 'string' ? t(children) : children
  return (
    <label className={className} htmlFor={htmlFor} {...props}>
      {content}
    </label>
  )
}
