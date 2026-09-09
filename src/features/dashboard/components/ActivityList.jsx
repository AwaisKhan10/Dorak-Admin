import { ChevronRight } from 'lucide-react'
import { WavyDivider } from '@/components/ui/WavyDivider'

export function ActivityList({ items = [] }) {
  if (!items.length) return <p className="empty-copy">No recent activity.</p>
  return (
    <ul className="activity-list">
      {items.map((item, index) => (
        <li key={item.id || index}>
          {index > 0 ? <WavyDivider className="activity-wave" /> : null}
          <button type="button" className="activity-row">
            <div>
              <strong>{item.title}</strong>
              <p>
                {item.detail} — {item.time}
              </p>
            </div>
            <ChevronRight size={18} />
          </button>
        </li>
      ))}
    </ul>
  )
}
