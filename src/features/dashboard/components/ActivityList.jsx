import { ChevronRight } from 'lucide-react'
import { WavyDivider } from '@/components/ui/WavyDivider'
import { useLocale } from '@/i18n/locale'

function humanizeDetail(detail, t) {
  const text = String(detail || '').trim()
  if (!text) return ''
  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text)
      const name = url.pathname.split('/').filter(Boolean).pop()
      return name ? decodeURIComponent(name) : t('Media file')
    } catch {
      return t('Media file')
    }
  }
  if (text.length > 72) return `${text.slice(0, 69)}…`
  return text
}

function activityMeta(item, t) {
  const detail = humanizeDetail(item.detail, t)
  const time = String(item.time || '').trim()
  if (detail && time) return `${detail} · ${time}`
  return detail || time
}

export function ActivityList({ items = [] }) {
  const { t, isRtl } = useLocale()
  const rows = items.slice(0, 6)
  if (!rows.length) return <p className="empty-copy">{t('No recent activity.')}</p>
  return (
    <ul className="activity-list">
      {rows.map((item, index) => (
        <li key={item.id || index} className="activity-item">
          {index > 0 ? <WavyDivider className="activity-wave" /> : null}
          <button type="button" className="activity-row">
            <div className="activity-copy">
              <strong>{t(item.title)}</strong>
              <p title={String(item.detail || '')}>{activityMeta(item, t)}</p>
            </div>
            <ChevronRight size={18} strokeWidth={2.2} style={isRtl ? { transform: 'scaleX(-1)' } : undefined} />
          </button>
        </li>
      ))}
    </ul>
  )
}
