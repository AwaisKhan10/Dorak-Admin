import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoreVertical, Pencil, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'hidden', label: 'Hidden' },
]

export function LineupsPage() {
  const { lineups, seasons } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('active')

  const rows = useMemo(() => {
    return lineups.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter = filter === 'all' || (filter === 'active' ? item.active : !item.active)
      return matchesQuery && matchesFilter
    })
  }, [filter, lineups, query])

  return (
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lineups..." />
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
        <Button onClick={() => navigate(paths.addLineup)}>
          <Plus size={16} /> Create Lineup
        </Button>
      </div>

      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th>Lineup</th>
              <th>Games</th>
              <th>Season</th>
              <th>Times Used</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const season = seasons.find((row) => row.id === item.seasonId)
              return (
                <tr key={item.id}>
                  <td><input type="checkbox" readOnly /></td>
                  <td><strong>{item.name}</strong></td>
                  <td className="status-green">{item.games?.length || 0}</td>
                  <td className={season ? 'link-blue' : ''}>{season?.name || '—'}</td>
                  <td>{item.timesUsed}</td>
                  <td className={item.active ? 'status-green' : 'status-muted'}>{item.active ? 'Active' : 'Hidden'}</td>
                  <td>
                    <div className="icon-row">
                      <button className="icon-btn ghost" onClick={() => navigate(paths.editLineup(item.id))} aria-label="Edit">
                        <Pencil size={16} />
                      </button>
                      <button className="icon-btn ghost" aria-label="More"><MoreVertical size={16} /></button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </div>
  )
}
