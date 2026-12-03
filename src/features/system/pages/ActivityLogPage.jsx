import { useEffect, useMemo, useState } from 'react'
import { ScrollText } from 'lucide-react'
import { Tx } from '@/components/ui/Tx'
import { Button } from '@/components/ui/Button'
import { SelectField, Option, TextField } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { downloadCsv } from '@/lib/utils/csv'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'
import { activityApi } from '@/services/admin'
import { activityDateRanges, reportRangeQuery, parseWhen } from '@/features/dashboard/lib/filters'
import { useLocale } from '@/i18n/locale'

function normalizeAction(value) {
  const text = String(value || '').trim().toLowerCase()
  if (!text) return ''
  if (text.startsWith('creat')) return 'Created'
  if (text.startsWith('updat') || text.startsWith('edit') || text.startsWith('patch')) return 'Updated'
  if (text.startsWith('delet') || text.startsWith('remov')) return 'Deleted'
  return String(value).trim()
}

export function ActivityLogPage() {
  const { admins, ensureResources } = useContent()
  const { t } = useLocale()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [admin, setAdmin] = useState('All admins')
  const [action, setAction] = useState('All actions')
  const [range, setRange] = useState('30d')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    ensureResources(['admins'])
  }, [ensureResources])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')

    const query = { limit: 200 }
    if (action !== 'All actions') query.action = action
    if (admin !== 'All admins') query.admin = admin

    if (range !== 'all') {
      const window = reportRangeQuery(range, customFrom, customTo)
      if (window.from) query.from = window.from
      if (window.to) query.to = window.to
      // Avoid firing custom fetch until both dates exist
      if (range === 'custom' && (!customFrom || !customTo)) {
        setItems([])
        setLoading(false)
        return undefined
      }
    }

    activityApi
      .list(query)
      .then((rows) => {
        if (cancelled) return
        setItems(Array.isArray(rows) ? rows : [])
      })
      .catch((err) => {
        if (cancelled) return
        setItems([])
        setError(err.message || t('Unable to load activity'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [action, admin, range, customFrom, customTo, reloadKey, t])

  const rows = useMemo(() => {
    return items
      .map((item) => ({
        ...item,
        action: normalizeAction(item.action) || item.action,
        _when: parseWhen(item.createdAt || item.date),
      }))
      .filter((item) => {
        const adminOk = admin === 'All admins' || item.admin === admin
        const actionOk = action === 'All actions' || normalizeAction(item.action) === action
        return adminOk && actionOk
      })
  }, [action, admin, items])

  const adminNames = useMemo(
    () => [...new Set([
      ...admins.map((item) => item.name).filter(Boolean),
      ...items.map((item) => item.admin).filter(Boolean),
    ])].sort((a, b) => a.localeCompare(b)),
    [admins, items],
  )

  return (
    <PageDataGate loading={loading && !items.length} hasData={!loading || items.length > 0} columns={4} rows={8}>
      <div className="page">
        {error ? <p className="sync-banner">{error}</p> : null}
        <div className="toolbar activity-toolbar">
          <Button
            onClick={() => downloadCsv('activity.csv', [
              ['Date', 'Admin', 'Action', 'Details'],
              ...rows.map((item) => [item.date, item.admin, item.action, item.details]),
            ])}
          >
            Export CSV
          </Button>
          <Button variant="ghost" type="button" onClick={() => setReloadKey((value) => value + 1)} disabled={loading}>
            Reload
          </Button>
          <SelectField value={admin} onChange={(event) => setAdmin(event.target.value)}>
            <Option>All admins</Option>
            {adminNames.map((name) => (
              <Option key={name}>{name}</Option>
            ))}
          </SelectField>
          <SelectField value={action} onChange={(event) => setAction(event.target.value)}>
            <Option>All actions</Option>
            <Option>Created</Option>
            <Option>Updated</Option>
            <Option>Deleted</Option>
          </SelectField>
          <SelectField value={range} onChange={(event) => setRange(event.target.value)}>
            {activityDateRanges.map((item) => (
              <Option key={item.id} value={item.id}>{item.label}</Option>
            ))}
          </SelectField>
          {range === 'custom' ? (
            <div className="custom-range-fields">
              <TextField type="date" value={customFrom} onChange={(event) => setCustomFrom(event.target.value)} aria-label={t('Start Date')} />
              <TextField type="date" value={customTo} onChange={(event) => setCustomTo(event.target.value)} aria-label={t('End Date')} />
            </div>
          ) : null}
        </div>

        <section className="table-card card">
          <DataBody
            loading={loading}
            items={rows}
            emptyIcon={ScrollText}
            emptyTitle={range === 'custom' && (!customFrom || !customTo) ? 'Pick a custom date range' : 'No activity yet'}
            emptyDescription={
              range === 'custom' && (!customFrom || !customTo)
                ? 'Choose start and end dates to load activity.'
                : 'Admin create/update/delete actions will be logged here.'
            }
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
                    <td><strong>{item.admin || '—'}</strong></td>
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
