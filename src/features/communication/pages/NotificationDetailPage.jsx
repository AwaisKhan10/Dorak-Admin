import { Navigate, useParams } from 'react-router-dom'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { useContent } from '@/features/content/context/ContentContext'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DetailShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { FirebasePushBanner } from '@/features/communication/components/FirebasePushBanner'
import { formatPushErrors } from '@/features/communication/lib/pushResultToast'
import { diagnoseTrayPush } from '@/features/communication/lib/deliveryDiagnosis'

export function NotificationDetailPage() {
  const { notificationId } = useParams()
  const { notifications, isResourceLoading, isLoaded } = useContent()
  const note = notifications.find((item) => item.id === notificationId)
  const notesLoading = isResourceLoading('notifications', notifications)

  usePageHeader({ title: note?.title || 'Notification', backTo: paths.notifications })

  if (!note && notesLoading) return <DetailShimmer cards={4} />
  if (!note && isLoaded('notifications')) return <Navigate to={paths.notifications} replace />
  if (!note) return <DetailShimmer cards={4} />

  const delivered = String(note.delivered || '0 / 0')
  const sentAt = String(note.sent || '').replace('•', '-')
  const push = note.pushResult
  const pushErrors = formatPushErrors(push?.errors)
  const tray = diagnoseTrayPush(note)

  return (
    <div className="page">
      <FirebasePushBanner />

      {tray.tone !== 'ok' ? (
        <div
          role="status"
          style={{
            marginBottom: 12,
            padding: '10px 14px',
            borderRadius: 10,
            background: tray.tone === 'error' ? '#fee2e2' : '#fef3c7',
            border: `1px solid ${tray.tone === 'error' ? '#ef4444' : '#f59e0b'}`,
            fontSize: 13,
          }}
        >
          <strong>{tray.label}:</strong> {tray.hint}
        </div>
      ) : null}

      <div className="stat-row">
        <StatCard label="Targeted" value={note.targeted} hideTrend />
        <StatCard label="Delivered" value={delivered} hideTrend />
        <StatCard label="Opened" value={note.opened} hideTrend />
        <StatCard label="Failed" value={note.failed} hideTrend />
      </div>

      <section className="card">
        <h3 className="card-title">Notification Details</h3>
        <div className="detail-split">
          <div className="kv-list">
            <div><span>Audience</span><strong>{note.audience}</strong></div>
            <div><span>Title</span><strong>{note.title}</strong></div>
            <div><span>Status</span><strong>{note.status}</strong></div>
          </div>
          <div className="kv-list">
            <div><span>Sent at</span><strong>{sentAt}</strong></div>
            <div><span>Body</span><strong>{note.body}</strong></div>
            {push ? (
              <div>
                <span>pushResult</span>
                <strong>
                  sent={push.sent} failed={push.failed} tokens={push.tokens} reason={push.reason}
                  {pushErrors ? ` · errors: ${pushErrors}` : ''}
                </strong>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  )
}
