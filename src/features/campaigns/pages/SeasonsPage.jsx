import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, CalendarRange} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'inactive', label: 'inActive' },
]

export function SeasonsPage() {
  const { seasons, updateSeason, deleteSeason, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [confirm, setConfirm] = useState(null)

  const rows = useMemo(() => {
    return seasons.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? item.active : !item.active)
      return matchesQuery && matchesFilter
    })
  }, [filter, query, seasons])

  return (
    <PageDataGate loading={isResourceLoading('seasons', seasons)} hasData={ seasons.length > 0 || isLoaded('seasons') } columns={6} rows={6}>
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search seasons..." />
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
          <DataBody
            loading={isResourceLoading('seasons', seasons)}
            items={rows}
            emptyIcon={CalendarRange}
            emptyTitle="No seasons yet"
            emptyDescription="Create a season to organize campaigns and lineups."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th><Tx>Season</Tx></th>
              <th><Tx>Status</Tx></th>
              <th><Tx>Date range</Tx></th>
              <th><Tx>Lineups</Tx></th>
              <th><Tx>Challenges</Tx></th>
              <th><Tx>Actions</Tx></th>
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
                    <MoreMenu
                      items={[
                        { label: 'Edit', icon: <Pencil size={14} />, onClick: () => navigate(paths.editSeason(item.id)) },
                        { label: item.active ? 'Hide' : 'Show', icon: item.active ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => updateSeason(item.id, { active: !item.active }) },
                        { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirm(item) },
                      ]}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
                </DataBody>
</section>
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.name}
        title="Delete Season?"
        message={`This will permanently delete '${confirm?.name || 'this season'}'.`}
        confirmLabel="Delete Season"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteSeason(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
