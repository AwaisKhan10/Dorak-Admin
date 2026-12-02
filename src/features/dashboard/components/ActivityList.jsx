import { ChevronRight } from 'lucide-react'
import { WavyDivider } from '@/components/ui/WavyDivider'

function humanizeDetail(detail) {
  const text = String(detail || '').trim()
  if (!text) return ''
  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text)
      const name = url.pathname.split('/').filter(Boolean).pop()
      return name ? decodeURIComponent(name) : 'Media file'
    } catch {
      return 'Media file'
    }
  }
  if (text.length > 72) return `${text.slice(0, 69)}…`
  return text
}

function activityMeta(item) {
  const detail = humanizeDetail(item.detail)
  const time = String(item.time || '').trim()
  if (detail && time) return `${detail} · ${time}`
  return detail || time
}

export function ActivityList({ items = [] }) {
  const rows = items.slice(0, 6)
  if (!rows.length) return <p className="empty-copy">No recent activity.</p>
  return (
    <ul className="activity-list">
      {rows.map((item, index) => (
        <li key={item.id || index} className="activity-item">
          {index > 0 ? <WavyDivider className="activity-wave" /> : null}
          <button type="button" className="activity-row">
            <div className="activity-copy">
              <strong>{item.title}</strong>
              <p title={String(item.detail || '')}>{activityMeta(item)}</p>
            </div>
            <ChevronRight size={18} strokeWidth={2.2} />
          </button>
        </li>
      ))}
    </ul>
  )
}
