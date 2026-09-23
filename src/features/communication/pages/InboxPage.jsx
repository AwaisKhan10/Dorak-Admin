import { useContent } from '@/features/content/context/ContentContext'
import { PageDataGate } from '@/components/ui/Shimmer'

export function InboxPage() {
  const { inbox, unreadCount, markInboxRead, markInboxAllRead, hydrating } = useContent()

  return (
    <PageDataGate loading={hydrating} hasData={inbox.length > 0} columns={3} rows={6}>
    <div className="page">
      <div className="toolbar">
        <p className="modal-copy">{unreadCount} unread</p>
        <button type="button" className="pill" onClick={() => markInboxAllRead()} disabled={!unreadCount}>
          Mark all read
        </button>
      </div>

      <section className="table-card card">
        {inbox.length === 0 ? (
          <p className="empty-copy">No inbox messages yet. New tickets and account alerts will appear here.</p>
        ) : (
          <ul className="inbox-list">
            {inbox.map((item) => (
              <li key={item.id} className={item.read ? 'inbox-row' : 'inbox-row is-unread'}>
                <button type="button" onClick={() => !item.read && markInboxRead(item.id)}>
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                  <small>{item.type}{item.createdAt ? ` · ${item.createdAt}` : ''}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </PageDataGate>
  )
}
