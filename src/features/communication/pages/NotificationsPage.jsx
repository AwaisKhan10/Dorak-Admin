import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link2, MoreVertical, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FilterPills } from '@/components/ui/FilterPills'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

export function NotificationsPage() {
  const { notifications } = useContent()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('All')

  const rows = useMemo(() => {
    return notifications.filter((item) => filter === 'All' || item.status === filter.replace('Drafts', 'Draft'))
  }, [filter, notifications])

  return (
    <div className="page">
      <div className="toolbar">
        <FilterPills options={['All', 'Sent', 'Scheduled', 'Drafts']} value={filter} onChange={setFilter} />
        <Button onClick={() => navigate(paths.sendNotification)}>
          <Plus size={16} /> Send Notification
        </Button>
      </div>

      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Notification</th>
              <th>Audience</th>
              <th>Sent / Scheduled</th>
              <th>Delivered</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id} className="click-row" onClick={() => navigate(paths.notificationDetail(item.id))}>
                <td>{item.title}</td>
                <td><strong>{item.audience}</strong></td>
                <td><strong>{item.sent}</strong></td>
                <td><strong>{item.delivered}</strong></td>
                <td className={item.status === 'Sent' ? 'status-green' : 'status-muted'}>{item.status}</td>
                <td onClick={(event) => event.stopPropagation()}>
                  <div className="icon-row">
                    <button className="icon-btn ghost" aria-label="Copy link"><Link2 size={16} /></button>
                    <button className="icon-btn ghost" aria-label="More"><MoreVertical size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
