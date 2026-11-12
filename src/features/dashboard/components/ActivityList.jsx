import { ChevronRight } from 'lucide-react'
import { WavyDivider } from '@/components/ui/WavyDivider'

function activityMeta(item) {
  const detail = String(item.detail || '').trim()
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
              <p>{activityMeta(item)}</p>
            </div>
            <ChevronRight size={18} strokeWidth={2.2} />
          </button>
        </li>
      ))}
    </ul>
  )
}
