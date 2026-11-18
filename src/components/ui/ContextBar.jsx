export function ContextBar({ items = [], actions = null }) {
  if (!items.length && !actions) return null
  return (
    <div className="context-bar">
      <div className="context-bar-trail">
        {items.map((item, index) => (
          <span key={`${item.label}-${index}`} className="context-chip">
            {item.eyebrow ? <small>{item.eyebrow}</small> : null}
            <strong>{item.label}</strong>
          </span>
        ))}
      </div>
      {actions ? <div className="context-bar-actions">{actions}</div> : null}
    </div>
  )
}
