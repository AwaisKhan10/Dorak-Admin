import { Navigate, useParams } from 'react-router-dom'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { useContent } from '@/features/content/context/ContentContext'
import { usePageHeader } from '@/components/layout/pageHeader'
import { paths } from '@/app/router/paths'
import { FirebasePushBanner } from '@/features/communication/components/FirebasePushBanner'

export function NotificationDetailPage() {
  const { notificationId } = useParams()
  const { notifications } = useContent()
  const note = notifications.find((item) => item.id === notificationId)

  usePageHeader({ title: note?.title || 'Notification', backTo: paths.notifications })

  if (!note) return <Navigate to={paths.notifications} replace />

  const delivered = String(note.delivered || '0 / 0')
  const sentAt = String(note.sent || '').replace('•', '-')
  const push = note.pushResult

  return (
    <div className="page">
      <FirebasePushBanner />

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
                </strong>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  )
}
