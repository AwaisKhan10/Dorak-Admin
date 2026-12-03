import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { useNavigate } from 'react-router-dom'
import { LifeBuoy, Search } from 'lucide-react'
import { FilterPills } from '@/components/ui/FilterPills'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

export function TicketsPage() {
  const { tickets, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')

  const rows = useMemo(() => {
    return tickets.filter((item) => {
      const matches = `${item.id} ${item.user} ${item.subject}`.toLowerCase().includes(query.toLowerCase())
      return matches && (status === 'All' || item.status === status)
    })
  }, [query, status, tickets])

  return (
    <PageDataGate loading={isResourceLoading('tickets', tickets)} hasData={ tickets.length > 0 || isLoaded('tickets') } columns={6} rows={7}>
      <div className="page">
        <div className="toolbar">
          <label className="search-field">
            <Search size={18} />
            <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by user or ticket ID..." />
          </label>
          <FilterPills options={['All', 'New', 'In Progress', 'Resolved']} value={status} onChange={setStatus} />
        </div>

        <section className="table-card card">
          <DataBody
            loading={isResourceLoading('tickets', tickets)}
            items={rows}
            emptyIcon={LifeBuoy}
            emptyTitle={tickets.length ? 'No tickets match your filters' : 'No support tickets yet'}
            emptyDescription={tickets.length ? 'Try another search or status.' : 'When players open tickets in the app, they will show up here.'}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th><Tx>Ticket</Tx></th>
                  <th><Tx>Subject</Tx></th>
                  <th><Tx>User</Tx></th>
                  <th><Tx>Submitted</Tx></th>
                  <th><Tx>Status</Tx></th>
                  <th><Tx>Actions</Tx></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id}>
                    <td className="status-muted">#{item.id}</td>
                    <td><strong>{item.subject}</strong></td>
                    <td><strong>{item.user}</strong></td>
                    <td className="status-muted">{item.submitted}</td>
                    <td className={item.status === 'Resolved' ? 'status-green' : 'status-pink'}>{item.status}</td>
                    <td>
                      <button type="button" className="text-link" onClick={() => navigate(paths.ticketDetail(item.id))}>
                        Open
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataBody>
        </section>
      </div>
    </PageDataGate>
  )
}
