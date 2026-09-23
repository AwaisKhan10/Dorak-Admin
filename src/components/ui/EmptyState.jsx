export function EmptyState({
  icon: Icon,
  title = 'No data yet',
  description = 'Nothing to show here right now.',
  action = null,
  compact = false,
}) {
  return (
    <div className={compact ? 'empty-state is-compact' : 'empty-state'} role="status">
      {Icon ? (
        <span className="empty-state-icon" aria-hidden="true">
          <Icon size={compact ? 22 : 28} strokeWidth={1.75} />
        </span>
      ) : null}
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action ? <div className="empty-state-action">{action}</div> : null}
    </div>
  )
}
