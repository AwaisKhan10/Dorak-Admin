import { cn } from '@/lib/utils/cn'

export function Button({
  children,
  variant = 'primary',
  type = 'button',
  className,
  ...props
}) {
  return (
    <button type={type} className={cn('btn', `btn-${variant}`, className)} {...props}>
      {children}
    </button>
  )
}
