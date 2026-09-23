import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { downloadCsv } from '@/lib/utils/csv'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

export function ActivityLogPage() {
  const { activity, admins, hydrating, isResourceLoading, isLoaded } = useContent()
  const [admin, setAdmin] = useState('All admins')
  const [action, setAction] = useState('All actions')

  const rows = useMemo(() => {
    return activity.filter((item) => {
      const adminOk = admin === 'All admins' || item.admin === admin
      const actionOk = action === 'All actions' || item.action === action
      return adminOk && actionOk
    })
  }, [action, activity, admin])

  return (
    <PageDataGate loading={isResourceLoading('activity', activity)} hasData={ activity.length > 0 || isLoaded('activity') } columns={4} rows={8}>
    <div className="page">
      <div className="toolbar">
        <Button onClick={() => downloadCsv('activity.csv', [
          ['Date', 'Admin', 'Action', 'Details'],
          ...rows.map((item) => [item.date, item.admin, item.action, item.details]),
        ])}
        >
          Export CSV
        </Button>
        <SelectField value={admin} onChange={(event) => setAdmin(event.target.value)}>
          <option>All admins</option>
          {[...new Set(admins.map((item) => item.name))].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </SelectField>
        <SelectField value={action} onChange={(event) => setAction(event.target.value)}>
          <option>All actions</option>
          <option>Created</option>
          <option>Updated</option>
          <option>Deleted</option>
        </SelectField>
        <SelectField defaultValue="Date range">
          <option>Date range</option>
          <option>Last 7 days</option>
          <option>Last 30 days</option>
        </SelectField>
      </div>

      <section className="table-card card">
          <DataBody
            loading={isResourceLoading('activity', activity)}
            items={rows}
            emptyIcon={ScrollText}
            emptyTitle="No activity yet"
            emptyDescription="Admin create/update/delete actions will be logged here."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Admin</th>
              <th>Action</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.id}>
                <td>{item.date}</td>
                <td><strong>{item.admin}</strong></td>
                <td className="link-purple">{item.action}</td>
                <td>{item.details}</td>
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
