import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Eye, Link2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FilterPills } from '@/components/ui/FilterPills'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { FirebasePushBanner } from '@/features/communication/components/FirebasePushBanner'
import { diagnoseTrayPush } from '@/features/communication/lib/deliveryDiagnosis'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

export function NotificationsPage() {
  const { notifications, deleteNotification, hydrating, isResourceLoading, isLoaded } = useContent()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('All')
  const [confirm, setConfirm] = useState(null)

  const rows = useMemo(() => {
    return notifications.filter((item) => filter === 'All' || item.status === filter.replace('Drafts', 'Draft'))
  }, [filter, notifications])

  return (
    <PageDataGate loading={isResourceLoading('notifications', notifications)} hasData={ notifications.length > 0 || isLoaded('notifications') } columns={8} rows={7}>
      <div className="page">
        <FirebasePushBanner />

        <div className="toolbar">
          <FilterPills options={['All', 'Sent', 'Scheduled', 'Drafts']} value={filter} onChange={setFilter} />
          <Button onClick={() => navigate(paths.sendNotification)}>
            <Plus size={16} /> Send Notification
          </Button>
        </div>

        <p className="page-hint" style={{ margin: '0 0 12px', color: 'var(--muted, #6b7280)', fontSize: 13 }}>
          <strong>Sent</strong> = accepted + inbox created. Tray push success = Delivered first number &gt; 0 (e.g. <strong>1 / 1</strong>).
        </p>

        <section className="table-card card">
          <DataBody
            loading={isResourceLoading('notifications', notifications)}
            items={rows}
            emptyIcon={Bell}
            emptyTitle={notifications.length ? 'No notifications in this filter' : 'No notifications yet'}
            emptyDescription={notifications.length ? 'Try another status filter.' : 'Send a broadcast to reach Dorak players.'}
            emptyAction={(
              <Button onClick={() => navigate(paths.sendNotification)}>
                <Plus size={16} /> Send Notification
              </Button>
            )}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>Notification</th>
                  <th>Audience</th>
                  <th>Sent / Scheduled</th>
                  <th>Delivered</th>
                  <th>Tray push</th>
                  <th>Failed</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => {
                  const tray = diagnoseTrayPush(item)
                  return (
                    <tr key={item.id} className="click-row" onClick={() => navigate(paths.notificationDetail(item.id))}>
                      <td>{item.title}</td>
                      <td><strong>{item.audience}</strong></td>
                      <td><strong>{item.sent}</strong></td>
                      <td><strong>{item.delivered}</strong></td>
                      <td>
                        <strong className={tray.tone === 'ok' ? 'status-green' : tray.tone === 'error' ? 'status-red' : 'status-muted'}>
                          {tray.label}
                        </strong>
                        <div style={{ fontSize: 12, color: 'var(--muted, #6b7280)', marginTop: 4, maxWidth: 220 }}>{tray.hint}</div>
                      </td>
                      <td><strong>{item.failed}</strong></td>
                      <td className={item.status === 'Sent' ? 'status-green' : 'status-muted'}>{item.status}</td>
                      <td onClick={(event) => event.stopPropagation()}>
                        <div className="icon-row">
                          <button className="icon-btn ghost" aria-label="Copy link"><Link2 size={16} /></button>
                          <MoreMenu
                            items={[
                              { label: 'View', icon: <Eye size={14} />, onClick: () => navigate(paths.notificationDetail(item.id)) },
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
          gameName={confirm?.title}
          title="Delete Notification?"
          message={`This will permanently delete '${confirm?.title || 'this notification'}'.`}
          confirmLabel="Delete"
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await deleteNotification(confirm.id)
            setConfirm(null)
          }}
        />
      </div>
    </PageDataGate>
  )
}
