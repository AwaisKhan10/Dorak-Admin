import { useLocale } from '@/i18n/locale'

export function ContextBar({ items = [], actions = null }) {
  const { t } = useLocale()
  if (!items.length && !actions) return null
  return (
    <div className="context-bar">
      <div className="context-bar-trail">
        {items.map((item, index) => (
          <span key={`${item.eyebrow || item.label}-${index}`} className="context-chip">
            {item.eyebrow ? <small>{t(item.eyebrow)}</small> : null}
            {item.control ?? <strong>{item.label != null ? t(item.label) : null}</strong>}
          </span>
        ))}
      </div>
      {actions ? <div className="context-bar-actions">{actions}</div> : null}
    </div>
  )
}
