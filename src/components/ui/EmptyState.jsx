export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="empty-state">
      {Icon ? <Icon size={28} /> : null}
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}
