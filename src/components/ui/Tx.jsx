import { useLocale } from '@/i18n/locale'

/** Inline text translator — keeps markup/layout untouched. */
export function Tx({ children, as: Tag = null, ...props }) {
  const { t } = useLocale()
  const content = typeof children === 'string' ? t(children) : children
  if (!Tag) return content
  return <Tag {...props}>{content}</Tag>
}
