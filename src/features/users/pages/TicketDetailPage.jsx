import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { SelectField, TextArea, Option } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DetailShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'

export function TicketDetailPage() {
  const { ticketId } = useParams()
  const navigate = useNavigate()
  const { tickets, appUsers, addTicketMessage, updateTicket, isResourceLoading, isLoaded } = useContent()
  const ticket = tickets.find((item) => item.id === ticketId)
  const user = appUsers.find((item) => item.id === ticket?.userId) || appUsers[0]
  const [reply, setReply] = useState('')
  const [status, setStatus] = useState(ticket?.status || 'New')
  const ticketsLoading = isResourceLoading('tickets', tickets)

  usePageHeader({
    title: ticket ? `#${ticket.id} · ${ticket.subject}` : 'Ticket',
    backTo: paths.tickets,
  })

  if (!ticket && ticketsLoading) return <DetailShimmer cards={2} />
  if (!ticket && isLoaded('tickets')) return <Navigate to={paths.tickets} replace />
  if (!ticket) return <DetailShimmer cards={2} />

  function send() {
    if (!reply.trim()) return
    addTicketMessage(ticket.id, { from: 'support', text: reply.trim() })
    setReply('')
  }

  return (
    <div className="ticket-layout">
      <section className="ticket-chat">
        <div className="chat-thread">
          {(ticket.messages || []).map((message, index) => (
            <div key={index} className={message.from === 'support' ? 'chat-bubble is-support' : 'chat-bubble'}>
              {message.text}
            </div>
          ))}
        </div>
        <TextArea
          className="chat-input"
          placeholder="Write a reply..."
          value={reply}
          onChange={(event) => setReply(event.target.value)}
        />
        <div className="form-actions">
          <SelectField value={status} onChange={(event) => { setStatus(event.target.value); updateTicket(ticket.id, { status: event.target.value }) }}>
            <Option>New</Option>
            <Option>In Progress</Option>
            <Option>Resolved</Option>
          </SelectField>
          <Button variant="ghost" onClick={() => { setStatus('Resolved'); updateTicket(ticket.id, { status: 'Resolved' }) }}>
            Mark Resolved
          </Button>
          <Button variant="danger" className="btn-compact" onClick={send}>Send Reply</Button>
        </div>
      </section>

      <aside className="ticket-side">
        <article className="card">
          <h3 className="card-title">User</h3>
          <div className="side-user">
            <img src={user?.avatar} alt="" className="profile-avatar sm" />
            <div>
              <strong>{user?.name}</strong>
              <p>{user?.email}</p>
            </div>
          </div>
          <div className="kv-list">
            <div><span>Status</span><strong className="status-green">{user?.status}</strong></div>
            <div><span>Round balance</span><strong>{user?.rounds} rounds</strong></div>
            <div><span>Total sessions</span><strong>{user?.sessions}</strong></div>
          </div>
          <Button variant="ghost" className="btn-wide" onClick={() => navigate(paths.userDetail(user.id))}>
            View full Profile
          </Button>
        </article>
        <article className="card">
          <h3 className="card-title">Ticket Info</h3>
          <div className="kv-list">
            <div><span>Ticket ID</span><strong>#{ticket.id}</strong></div>
            <div><span>Submitted</span><strong>{ticket.submitted}</strong></div>
            <div><span>Status</span><strong className={ticket.status === 'Resolved' ? 'status-green' : 'status-pink'}>{ticket.status}</strong></div>
            <div><span>Attachments</span><strong>{ticket.attachments || 'None'}</strong></div>
          </div>
        </article>
      </aside>
    </div>
  )
}
