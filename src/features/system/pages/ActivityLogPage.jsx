import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Button } from '@/components/ui/Button'
import { SelectField, Option } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { downloadCsv } from '@/lib/utils/csv'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

export function ActivityLogPage() {
  const { activity, admins, isResourceLoading, isLoaded } = useContent()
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
          <Option>All admins</Option>
          {[...new Set(admins.map((item) => item.name))].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </SelectField>
        <SelectField value={action} onChange={(event) => setAction(event.target.value)}>
          <Option>All actions</Option>
          <Option>Created</Option>
          <Option>Updated</Option>
          <Option>Deleted</Option>
        </SelectField>
        <SelectField defaultValue="Date range">
          <Option>Date range</Option>
          <Option>Last 7 days</Option>
          <Option>Last 30 days</Option>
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
              <th><Tx>Date & Time</Tx></th>
              <th><Tx>Admin</Tx></th>
              <th><Tx>Action</Tx></th>
              <th><Tx>Details</Tx></th>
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
