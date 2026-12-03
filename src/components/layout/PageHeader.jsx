import { useLocale } from '@/i18n/locale'

export function PageHeader({ title, description, actions }) {
  const { t } = useLocale()
  return (
    <div className="page-header">
      <div>
        <h1>{typeof title === 'string' ? t(title) : title}</h1>
        {description ? <p>{typeof description === 'string' ? t(description) : description}</p> : null}
      </div>
      {actions ? <div className="page-header-actions">{actions}</div> : null}
    </div>
  )
}
