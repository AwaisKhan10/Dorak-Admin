import { useLocale } from '@/i18n/locale'

export function ContextBar({ items = [], actions = null }) {
  const { t } = useLocale()
  if (!items.length && !actions) return null
  return (
    <div className="context-bar">
      <div className="context-bar-trail">
        {items.map((item, index) => (
          <span key={`${item.label}-${index}`} className="context-chip">
            {item.eyebrow ? <small>{t(item.eyebrow)}</small> : null}
            <strong>{t(item.label)}</strong>
          </span>
        ))}
      </div>
      {actions ? <div className="context-bar-actions">{actions}</div> : null}
    </div>
  )
}
