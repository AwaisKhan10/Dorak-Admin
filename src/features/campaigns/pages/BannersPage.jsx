import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { useNavigate } from 'react-router-dom'
import { Pencil, Plus, Trash2, Image} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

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
  const { banners, deleteBanner, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [confirm, setConfirm] = useState(null)

  const rows = useMemo(() => {
    if (filter === 'all') return banners
    return banners.filter((item) => item.status === filter)
  }, [banners, filter])

  return (
    <PageDataGate loading={isResourceLoading('banners', banners)} hasData={ banners.length > 0 || isLoaded('banners') } columns={5} rows={6}>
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
          <DataBody
            loading={isResourceLoading('banners', banners)}
            items={rows}
            emptyIcon={Image}
            emptyTitle="No banners yet"
            emptyDescription="Create promo banners for the Dorak home screen."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th></th>
              <th><Tx>Banner</Tx></th>
              <th><Tx>Type</Tx></th>
              <th><Tx>Date Range</Tx></th>
              <th><Tx>Destination</Tx></th>
              <th><Tx>Status</Tx></th>
              <th><Tx>Actions</Tx></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td><input type="checkbox" readOnly /></td>
                <td><strong>{item.name}</strong></td>
                <td className="link-blue">{item.type}</td>
                <td>{formatRange(item.startDate, item.endDate)}</td>
                <td>{item.link || item.destination || '—'}</td>
                <td className="status-green">{item.status}</td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => navigate(paths.editBanner(item.id))} aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <MoreMenu
                      items={[
                        { label: 'Edit', icon: <Pencil size={14} />, onClick: () => navigate(paths.editBanner(item.id)) },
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
        title="Delete Banner?"
        message={`This will permanently delete '${confirm?.name || 'this banner'}'.`}
        confirmLabel="Delete Banner"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteBanner(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}
