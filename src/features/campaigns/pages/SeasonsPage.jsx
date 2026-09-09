import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoreVertical, Pencil, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'inActive' },
]

export function SeasonsPage() {
  const { seasons } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => {
    return seasons.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? item.active : !item.active)
      return matchesQuery && matchesFilter
    })
  }, [filter, query, seasons])

  return (
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search seasons..." />
        </label>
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
        <Button onClick={() => navigate(paths.addSeason)}>
          <Plus size={16} /> Create Season
        </Button>
      </div>

      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th>Season</th>
              <th>Status</th>
              <th>Date range</th>
              <th>Lineups</th>
              <th>Challenges</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td>
                  <input type="checkbox" readOnly />
                </td>
                <td><strong>{item.name}</strong></td>
                <td className={item.active ? 'status-green' : 'status-muted'}>{item.active ? 'Active' : 'Hidden'}</td>
                <td>
                  {item.startDate && item.endDate
                    ? `${formatDate(item.startDate)} - ${formatDate(item.endDate)}`
                    : '-'}
                </td>
                <td>{item.lineups?.length || 0} lineups</td>
                <td><strong>{item.challenges || 0} challenges</strong></td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => navigate(paths.editSeason(item.id))} aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <button className="icon-btn ghost" aria-label="More">
                      <MoreVertical size={16} />
                    </button>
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

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
