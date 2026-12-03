import { useLocale } from '@/i18n/locale'

/** Search inputs outside TextField still get translated placeholders. */
export function SearchInput({ placeholder, ...props }) {
  const { t } = useLocale()
  return <input {...props} placeholder={placeholder != null ? t(placeholder) : placeholder} />
}
