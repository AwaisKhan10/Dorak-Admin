import { useState } from 'react'
import { useLocale } from '@/i18n/locale'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DetailShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { useToast } from '@/components/ui/Toast'

const recentSessions = [
  { title: 'Family Night #3', date: 'Aug 14, 2026', duration: '42 min', result: 'Alpha Team won' },
  { title: 'Family Night #2', date: 'Aug 10, 2026', duration: '38 min', result: 'Alpha Team won' },
  { title: 'Family Night #1', date: 'Aug 02, 2026', duration: '41 min', result: 'Alpha Team won' },
]

const userTickets = [
  { title: '#1042 · Payment Issue', date: 'Aug 14, 2026', result: 'Resolved' },
  { title: '#1038 · Rounds missing', date: 'Aug 08, 2026', result: 'Resolved' },
]

export function UserDetailPage() {
  const { t } = useLocale()
  const { userId } = useParams()
  const navigate = useNavigate()
  const { appUsers, updateAppUser, deleteAppUser, isResourceLoading, isLoaded } = useContent()
  const user = appUsers.find((item) => item.id === userId)
  const [nameOpen, setNameOpen] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [roundsOpen, setRoundsOpen] = useState(false)
  const [roundsToAdd, setRoundsToAdd] = useState('')
  const [savingRounds, setSavingRounds] = useState(false)
  const [roundsError, setRoundsError] = useState('')
  const toast = useToast()
  const usersLoading = isResourceLoading('appUsers', appUsers)

  usePageHeader({ title: user?.name || 'User', backTo: paths.users })

  if (!user && usersLoading) return <DetailShimmer cards={4} />
  if (!user && isLoaded('appUsers')) return <Navigate to={paths.users} replace />
  if (!user) return <DetailShimmer cards={4} />

  function saveName() {
    updateAppUser(user.id, { name: name.trim() || user.name })
    setNameOpen(false)
  }

  async function addRounds(event) {
    event.preventDefault()
    if (savingRounds) return
    const amount = Number(roundsToAdd)
    const balance = Number(user.rounds)
    if (!Number.isSafeInteger(amount) || amount <= 0 || !Number.isSafeInteger(balance) || balance < 0 || !Number.isSafeInteger(balance + amount)) {
      setRoundsError('Enter a positive whole number of rounds within the supported balance.')
      return
    }
    setSavingRounds(true)
    setRoundsError('')
    try {
      await updateAppUser(user.id, { rounds: balance + amount })
      setRoundsOpen(false)
      toast.success(`${amount} rounds added successfully`)
    } catch {
      setRoundsError('Could not save the rounds. Please try again.')
    } finally {
      setSavingRounds(false)
    }
  }

  return (
    <div className="page user-detail">
      <div className="user-hero">
        <article className="card profile-mini">
          <img src={user.avatar} alt="" className="profile-avatar" />
          <h3>{user.name}</h3>
          <p className="status-green">{user.status}</p>
        </article>
        <article className="stat-metric">
          <p>{t('Total Sessions')}</p>
          <h2>{user.sessions}</h2>
        </article>
        <article className="stat-metric">
          <p>{t('Rounds Purchased')}</p>
          <h2>50</h2>
        </article>
        <article className="stat-metric">
          <p>{t('Total Spent')}</p>
          <h2>{user.spent}</h2>
        </article>
      </div>

      <div className="user-grid">
        <div className="stack">
          <article className="card">
            <div className="kv-list">
              <div><span>Email</span><strong>{user.email}</strong></div>
              <div><span>Phone</span><strong>{user.phone}</strong></div>
              <div><span>Registered via</span><strong>{user.registeredVia}</strong></div>
              <div><span>Joined</span><strong>{user.joined}</strong></div>
            </div>
          </article>
          <article className="card balance-card">
            <h2>{user.rounds}</h2>
            <p>rounds remaining</p>
            <Button onClick={() => { setRoundsToAdd(''); setRoundsError(''); setRoundsOpen(true) }}>Add Rounds</Button>
          </article>
        </div>

        <article className="card">
          <h3 className="card-title">{t('Recent Sessions')}</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th><Tx>Session Title</Tx></th>
                <th><Tx>Date</Tx></th>
                <th><Tx>Duration</Tx></th>
                <th><Tx>Result</Tx></th>
              </tr>
            </thead>
            <tbody>
              {recentSessions.map((item) => (
                <tr key={item.title}>
                  <td><strong>{item.title}</strong></td>
                  <td>{item.date}</td>
                  <td>{item.duration}</td>
                  <td className="status-green">{item.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>

        <article className="card">
          <h3 className="card-title">{t('Support Tickets')}</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th><Tx>Session Title</Tx></th>
                <th><Tx>Date</Tx></th>
                <th><Tx>Result</Tx></th>
              </tr>
            </thead>
            <tbody>
              {userTickets.map((item) => (
                <tr key={item.title}>
                  <td><strong>{item.title}</strong></td>
                  <td>{item.date}</td>
                  <td className="status-green">{item.result}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </article>
      </div>

      <div className="form-actions user-actions">
        <Button variant="ghost" onClick={() => { setName(user.name); setNameOpen(true) }}>Edit Name</Button>
        <Button variant="ghost" onClick={() => updateAppUser(user.id, { status: user.status === 'Active' ? 'Suspended' : 'Active' })}>
          {user.status === 'Active' ? 'Suspend' : 'Activate'}
        </Button>
        <Button variant="danger" className="btn-compact" onClick={async () => {
          await deleteAppUser(user.id)
          navigate(paths.users)
        }}>Delete Account</Button>
      </div>

      <Modal open={roundsOpen} onClose={() => { if (!savingRounds) setRoundsOpen(false) }} className="form-modal">
        <form onSubmit={addRounds}>
          <h2>{t('Add Rounds')}</h2>
          <p>Current balance: {user.rounds} rounds</p>
          <label className="field-label" htmlFor="rounds-to-add">Rounds to add</label>
          <TextField id="rounds-to-add" type="number" min="1" step="1" required autoFocus value={roundsToAdd} disabled={savingRounds} onChange={(event) => { setRoundsToAdd(event.target.value); setRoundsError('') }} aria-describedby={roundsError ? 'rounds-error' : undefined} aria-invalid={Boolean(roundsError)} />
          {roundsError ? <p id="rounds-error" role="alert">{roundsError}</p> : null}
          <div className="form-actions" style={{ marginTop: 16 }}>
            <Button type="submit" loading={savingRounds}>Add Rounds</Button>
            <Button variant="ghost" disabled={savingRounds} onClick={() => setRoundsOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      <Modal open={nameOpen} onClose={() => setNameOpen(false)} className="form-modal">
        <h2>{t('Edit Name')}</h2>
        <Label>Name</Label>
        <TextField value={name} onChange={(event) => setName(event.target.value)} />
        <Button className="btn-pill" onClick={saveName} style={{ marginTop: 16 }}>Save</Button>
        <button type="button" className="modal-x" onClick={() => setNameOpen(false)} aria-label="Close">×</button>
      </Modal>
    </div>
  )
}
