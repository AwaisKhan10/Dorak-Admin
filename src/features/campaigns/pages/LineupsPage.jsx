import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, LayoutList} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'hidden', label: 'Hidden' },
]

export function LineupsPage() {
  const { lineups, seasons, updateLineup, deleteLineup, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('active')
  const [confirm, setConfirm] = useState(null)

  const rows = useMemo(() => {
    return lineups.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase())
      const matchesFilter = filter === 'all' || (filter === 'active' ? item.active : !item.active)
      return matchesQuery && matchesFilter
    })
  }, [filter, lineups, query])

  return (
    <PageDataGate loading={isResourceLoading('lineups', lineups)} hasData={ lineups.length > 0 || isLoaded('lineups') } columns={5} rows={6}>
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lineups..." />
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
          <DataBody
            loading={isResourceLoading('lineups', lineups)}
            items={rows}
            emptyIcon={LayoutList}
            emptyTitle="No lineups yet"
            emptyDescription="Create official lineups for seasons and campaigns."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th><Tx>Lineup</Tx></th>
              <th><Tx>Games</Tx></th>
              <th><Tx>Season</Tx></th>
              <th><Tx>Times Used</Tx></th>
              <th><Tx>Status</Tx></th>
              <th><Tx>Actions</Tx></th>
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
                      <MoreMenu
                        items={[
                          { label: 'Edit', icon: <Pencil size={14} />, onClick: () => navigate(paths.editLineup(item.id)) },
                          { label: item.active ? 'Hide' : 'Show', icon: item.active ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => updateLineup(item.id, { active: !item.active }) },
                          { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirm(item) },
                        ]}
                      />
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
                </DataBody>
</section>
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.name}
        title="Delete Lineup?"
        message={`This will permanently delete '${confirm?.name || 'this lineup'}'.`}
        confirmLabel="Delete Lineup"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteLineup(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}
