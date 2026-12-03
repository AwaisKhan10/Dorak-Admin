import { useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { CheckCircle2, CircleAlert, Database, KeyRound, Wifi } from 'lucide-react'
import { env, firebaseConfigStatus } from '@/config/env'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { useContent } from '@/features/content/context/ContentContext'
import { pingApi } from '@/lib/api/httpClient'

export function IntegrationsPanel() {
  const { admin } = useAuth()
  const { source, syncError, reload } = useContent()
  const firebase = firebaseConfigStatus()
  const [test, setTest] = useState(null)
  const [busy, setBusy] = useState('')

  async function runTest() {
    setBusy('test')
    setTest(await pingApi())
    setBusy('')
  }

  return (
    <section id="Integrations" className="stack">
      <h3><Tx>Integrations</Tx></h3>
      <p className="modal-copy">
        Admin data is loaded from the Dorak API. Images upload through <code>/admin/media/upload</code> to Supabase. Web push uses Firebase only for the FCM device token.
      </p>

      <div className="integration-grid">
        <article className="integration-card">
          <div className="integration-card-head">
            <Database size={18} />
            <strong>Dorak API</strong>
            <span className={source === 'api' ? 'status-pill is-ok' : 'status-pill is-off'}>
              {source === 'api' ? 'Connected' : 'Offline'}
            </span>
          </div>
          <dl className="integration-meta">
            <div>
              <dt>Base URL</dt>
              <dd>{env.backendUrl}</dd>
            </div>
            <div>
              <dt>Signed in</dt>
              <dd>{admin?.email || '—'}</dd>
            </div>
          </dl>
          {syncError ? <p className="form-error">{syncError}</p> : null}
        </article>

        <article className="integration-card">
          <div className="integration-card-head">
            <KeyRound size={18} />
            <strong>Web push (FCM)</strong>
            <span className={firebase.ready ? 'status-pill is-ok' : 'status-pill is-off'}>
              {firebase.ready ? 'Ready' : 'Optional'}
            </span>
          </div>
          <p>
            Inbox still works without FCM. Add <code>VITE_FIREBASE_API_KEY</code>, <code>VITE_FIREBASE_APP_ID</code> and <code>VITE_FIREBASE_VAPID_KEY</code> to register a web device after login.
          </p>
        </article>
      </div>

      <div className="form-actions">
        <Button variant="ghost" onClick={runTest} disabled={busy === 'test'}>
          <Wifi size={16} />
          {busy === 'test' ? 'Testing...' : 'Test API'}
        </Button>
        <Button onClick={() => reload({ full: true })} disabled={busy === 'reload'}>
          Reload data
        </Button>
      </div>
      {test ? (
        <p className={test.ok ? 'sync-ok' : 'form-error'}>{test.message}</p>
      ) : null}

      <h3><Tx>Web SDK checklist</Tx></h3>
      <ul className="integration-checklist">
        {[
          ['API URL', Boolean(env.apiUrl)],
          ['Firebase API key', firebase.apiKey],
          ['Firebase App ID', firebase.appId],
          ['VAPID key', Boolean(env.firebase.vapidKey)],
        ].map(([label, ok]) => (
          <li key={label}>
            {ok ? <CheckCircle2 size={16} /> : <CircleAlert size={16} />}
            <span>{label}</span>
            <em>{ok ? 'Ready' : 'Optional / add to .env'}</em>
          </li>
        ))}
      </ul>
    </section>
  )
}
