import { cn } from '@/lib/utils/cn'
import { InlineSpinner } from '@/components/ui/Spinner'

export function Button({
  children,
  variant = 'primary',
  type = 'button',
  className,
  loading = false,
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn('btn', `btn-${variant}`, loading && 'is-loading', className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <InlineSpinner /> : null}
      <span className="btn-label">{loading && typeof children === 'string' ? children : children}</span>
    </button>
  )
}
