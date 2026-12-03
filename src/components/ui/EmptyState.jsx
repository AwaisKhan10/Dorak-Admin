import { useLocale } from '@/i18n/locale'

export function EmptyState({
  icon: Icon,
  title = 'No data yet',
  description = 'Nothing to show here right now.',
  action = null,
  compact = false,
}) {
  const { t } = useLocale()
  return (
    <div className={compact ? 'empty-state is-compact' : 'empty-state'} role="status">
      {Icon ? (
        <span className="empty-state-icon" aria-hidden="true">
          <Icon size={compact ? 22 : 28} strokeWidth={1.75} />
        </span>
      ) : null}
      <h3>{t(title)}</h3>
      {description ? <p>{t(description)}</p> : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  )
}
