import { Inbox } from 'lucide-react'
import { useContent } from '@/features/content/context/ContentContext'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

export function InboxPage() {
  const { inbox, unreadCount, markInboxRead, markInboxAllRead, hydrating } = useContent()

  return (
    <PageDataGate loading={hydrating} hasData={inbox.length > 0 || !hydrating} columns={3} rows={6}>
      <div className="page">
        <div className="toolbar">
          <p className="modal-copy">{unreadCount} unread</p>
          <button type="button" className="pill" onClick={() => markInboxAllRead()} disabled={!unreadCount}>
            Mark all read
          </button>
        </div>

        <section className="table-card card">
          <DataBody
            loading={hydrating}
            items={inbox}
            emptyIcon={Inbox}
            emptyTitle="Inbox is empty"
            emptyDescription="New tickets and account alerts for admins will appear here."
          >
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
          </DataBody>
        </section>
      </div>
    </PageDataGate>
  )
}
