import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoreVertical, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'Active', label: 'Active' },
  { id: 'Scheduled', label: 'Scheduled' },
  { id: 'Expired', label: 'Expired' },
]

function formatRange(start, end) {
  const a = new Date(start)
  const b = new Date(end)
  if (Number.isNaN(a.getTime())) return '-'
  const opts = { month: 'short', day: 'numeric', year: 'numeric' }
  return `${a.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${b.toLocaleDateString('en-US', opts)}`
}

export function BannersPage() {
  const { banners } = useContent()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => {
    if (filter === 'all') return banners
    return banners.filter((item) => item.status === filter)
  }, [banners, filter])

  return (
    <div className="page">
      <div className="toolbar">
        <div className="filter-pills">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? 'pill is-selected' : 'pill'}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Button onClick={() => navigate(paths.addBanner)}>
          <Plus size={16} /> Create Banner
        </Button>
      </div>

      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th>Banner</th>
              <th>Type</th>
              <th>Date Range</th>
              <th>Destination</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td><input type="checkbox" readOnly /></td>
                <td><strong>{item.name}</strong></td>
                <td className="link-blue">{item.type}</td>
                <td>{formatRange(item.startDate, item.endDate)}</td>
                <td>{item.destination}</td>
                <td className="status-green">{item.status}</td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => navigate(paths.editBanner(item.id))} aria-label="Edit">
                      <Pencil size={16} />
                    </button>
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
