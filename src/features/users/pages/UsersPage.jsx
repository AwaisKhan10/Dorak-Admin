import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { useNavigate } from 'react-router-dom'
import { Ban, Calendar, Eye, Pencil, Search, Trash2, Users, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FilterPills } from '@/components/ui/FilterPills'
import { TextField } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { downloadCsv } from '@/lib/utils/csv'
import { isDateInRange, todayISO } from '@/lib/utils/dates'
import { paths } from '@/app/router/paths'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'
import { useLocale } from '@/i18n/locale'

function userJoinedValue(item) {
  return item.joined || item.joinedAt || item.createdAt || ''
}

export function UsersPage() {
  const { appUsers, updateAppUser, deleteAppUser, isResourceLoading, isLoaded } = useContent()
  const { t } = useLocale()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [confirm, setConfirm] = useState(null)
  const [dateOpen, setDateOpen] = useState(false)
  const [joinedFrom, setJoinedFrom] = useState('')
  const [joinedTo, setJoinedTo] = useState('')
  const today = todayISO()
  const dateFilterActive = Boolean(joinedFrom || joinedTo)

  const rows = useMemo(() => {
    return appUsers.filter((item) => {
      const matches = `${item.name} ${item.email} ${item.phone}`.toLowerCase().includes(query.toLowerCase())
      const statusOk = status === 'All' || item.status === status
      const dateOk = !dateFilterActive || isDateInRange(userJoinedValue(item), joinedFrom, joinedTo)
      return matches && statusOk && dateOk
    })
  }, [appUsers, dateFilterActive, joinedFrom, joinedTo, query, status])

  function clearDateFilter() {
    setJoinedFrom('')
    setJoinedTo('')
  }

  return (
    <PageDataGate loading={isResourceLoading('appUsers', appUsers)} hasData={appUsers.length > 0 || isLoaded('appUsers')} columns={8} rows={8}>
      <div className="page">
        <div className="toolbar">
          <Button onClick={() => downloadCsv('users.csv', [
            ['Name', 'Email', 'Phone', 'Rounds', 'Sessions', 'Joined', 'Status'],
            ...rows.map((item) => [item.name, item.email, item.phone, item.rounds, item.sessions, item.joined, item.status]),
          ])}
          >
            Export CSV
          </Button>
          <label className="search-field">
            <Search size={18} />
            <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by name, phone or email..." />
          </label>
          <FilterPills options={['All', 'Active', 'Suspended']} value={status} onChange={setStatus} />
          <button
            type="button"
            className={dateFilterActive || dateOpen ? 'pill is-selected' : 'pill'}
            onClick={() => setDateOpen((open) => !open)}
            aria-expanded={dateOpen}
          >
            <Calendar size={16} /> Registration date
            {dateFilterActive ? ` · ${joinedFrom || '…'} → ${joinedTo || '…'}` : ''}
          </button>
          {dateFilterActive ? (
            <button type="button" className="pill" onClick={clearDateFilter} aria-label={t('Clear date filter')}>
              <X size={16} /> Clear
            </button>
          ) : null}
        </div>

        {dateOpen ? (
          <div className="date-filter-panel">
            <label>
              From
              <TextField
                type="date"
                max={joinedTo || today}
                value={joinedFrom}
                onChange={(event) => {
                  const next = event.target.value
                  setJoinedFrom(next)
                  if (joinedTo && next && joinedTo < next) setJoinedTo(next)
                }}
                aria-label={t('Registration from')}
              />
            </label>
            <label>
              To
              <TextField
                type="date"
                min={joinedFrom || undefined}
                max={today}
                value={joinedTo}
                onChange={(event) => setJoinedTo(event.target.value)}
                aria-label={t('Registration to')}
              />
            </label>
            <Button type="button" variant="ghost" onClick={() => setDateOpen(false)}>Done</Button>
          </div>
        ) : null}

        <section className="table-card card">
          <DataBody
            loading={isResourceLoading('appUsers', appUsers)}
            items={rows}
            emptyIcon={Users}
            emptyTitle={appUsers.length ? 'No users match your filters' : 'No users yet'}
            emptyDescription={appUsers.length ? 'Try another search, status, or registration date.' : 'Players will appear here after they sign up in the Dorak app.'}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th><Tx>#</Tx></th>
                  <th><Tx>User</Tx></th>
                  <th><Tx>Contact</Tx></th>
                  <th><Tx>Rounds</Tx></th>
                  <th><Tx>Sessions</Tx></th>
                  <th><Tx>Joined</Tx></th>
                  <th><Tx>Status</Tx></th>
                  <th><Tx>Actions</Tx></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item, index) => (
                  <tr key={item.id} className="click-row" onClick={() => navigate(paths.userDetail(item.id))}>
                    <td>{index + 1}</td>
                    <td><strong>{item.name}</strong></td>
                    <td><strong>{item.email}</strong></td>
                    <td><strong>{item.rounds} rounds</strong></td>
                    <td><strong>{item.sessions} sessions</strong></td>
                    <td><strong>{item.joined}</strong></td>
                    <td className={item.status === 'Active' ? 'status-green' : 'status-pink'}>{item.status}</td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <div className="icon-row">
                        <button className="icon-btn ghost" onClick={() => navigate(paths.userDetail(item.id))} aria-label="Edit">
                          <Pencil size={16} />
                        </button>
                        <MoreMenu
                          items={[
                            { label: 'View', icon: <Eye size={14} />, onClick: () => navigate(paths.userDetail(item.id)) },
                            {
                              label: item.status === 'Active' ? 'Suspend' : 'Activate',
                              icon: <Ban size={14} />,
                              onClick: () => updateAppUser(item.id, { status: item.status === 'Active' ? 'Suspended' : 'Active' }),
                            },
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
          title="Delete User?"
          message={`This will permanently delete '${confirm?.name || 'this user'}'.`}
          confirmLabel="Delete User"
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await deleteAppUser(confirm.id)
            setConfirm(null)
          }}
        />
      </div>
    </PageDataGate>
  )
}
