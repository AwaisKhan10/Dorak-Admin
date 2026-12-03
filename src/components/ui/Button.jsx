import { Children } from 'react'
import { cn } from '@/lib/utils/cn'
import { InlineSpinner } from '@/components/ui/Spinner'
import { useLocale } from '@/i18n/locale'

function translateNodes(children, t) {
  return Children.map(children, (child) => {
    if (typeof child !== 'string') return child
    const trimmed = child.trim()
    if (!trimmed) return child
    return child.replace(trimmed, t(trimmed))
  })
}

export function Button({
  children,
  variant = 'primary',
  type = 'button',
  className,
  loading = false,
  disabled,
  ...props
}) {
  const { t } = useLocale()
  const label = translateNodes(children, t)

  return (
    <button
      type={type}
      className={cn('btn', `btn-${variant}`, loading && 'is-loading', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <InlineSpinner /> : null}
      <span className="btn-label">{label}</span>
    </button>
  )
}
