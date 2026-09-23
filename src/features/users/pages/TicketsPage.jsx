import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { FilterPills } from '@/components/ui/FilterPills'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { PageDataGate } from '@/components/ui/Shimmer'

export function TicketsPage() {
  const { tickets, hydrating } = useContent()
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
    <PageDataGate loading={hydrating} hasData={tickets.length > 0} columns={6} rows={7}>
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by user or ticket ID..." />
        </label>
        <FilterPills options={['All', 'New', 'In Progress', 'Resolved']} value={status} onChange={setStatus} />
      </div>

      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Subject</th>
              <th>User</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Actions</th>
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
      </section>
    </div>
    </PageDataGate>
  )
}
