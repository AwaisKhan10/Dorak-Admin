import { useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { PillGroup } from '@/components/ui/PillGroup'
import { SelectField, TextArea, TextField, Option } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { getToast } from '@/components/ui/Toast'
import { formatPushErrors, toastForPushResult } from '@/features/communication/lib/pushResultToast'
import { FirebasePushBanner } from '@/features/communication/components/FirebasePushBanner'
import { minSelectableDate, todayISO } from '@/lib/utils/dates'

export function SendNotificationPage() {
  const { addNotification } = useContent()
  const navigate = useNavigate()
  const [saving, persist] = usePersist()
  const [form, setForm] = useState({
    title: '',
    body: '',
    audience: 'All users',
    delivery: 'Send now',
    startDate: '',
    endDate: '',
  })
  const [lastResult, setLastResult] = useState(null)
  const today = todayISO()

  async function send() {
    const sendNow = form.delivery === 'Send now'
    const title = form.title.trim() || 'Summer Sale — 20% off'
    const body = form.body.trim() || 'Open the store and grab your pack.'
    await persist(
      async () => {
        const created = await addNotification({
          title,
          body,
          audience: form.audience,
          delivery: sendNow ? 'now' : 'schedule',
          startDate: sendNow ? undefined : form.startDate,
          endDate: sendNow ? undefined : form.endDate,
        })
        setLastResult(created)
        if (sendNow) {
          const toast = toastForPushResult(created)
          if (toast.tone === 'success') getToast().success(toast.message)
          else getToast().error(toast.message)
          return
        }
        getToast().success('Notification scheduled successfully')
      },
      () => navigate(paths.notifications),
      { successMessage: null },
    )
  }

  const previewTitle = form.title.trim() || 'Summer Sale — 20% off'
  const previewBody = form.body.trim() || 'Open the store and grab your pack.'
  const push = lastResult?.pushResult
  const pushErrors = formatPushErrors(push?.errors)

  return (
    <div className="notify-layout">
      <div className="notify-form">
        <FirebasePushBanner />

        <section>
          <h3><Tx>Content</Tx></h3>
          <Label>Title</Label>
          <TextField value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} disabled={saving} />
          <Label>Body</Label>
          <TextArea placeholder="Here..." value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} disabled={saving} />
        </section>

        <section>
          <h3><Tx>Audience</Tx></h3>
          <SelectField value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })} disabled={saving}>
            <Option>All users</Option>
            <Option>New users</Option>
            <Option>Active users</Option>
          </SelectField>
        </section>

        <section>
          <h3><Tx>Delivery</Tx></h3>
          <PillGroup options={['Send now', 'Schedule']} value={form.delivery} onChange={(delivery) => setForm({ ...form, delivery })} />
          {form.delivery === 'Schedule' ? (
            <div className="form-grid" style={{ marginTop: 14 }}>
              <div>
                <Label>Start Date</Label>
                <TextField
                  type="date"
                  min={minSelectableDate(form.startDate)}
                  value={form.startDate}
                  onChange={(event) => {
                    const startDate = event.target.value
                    setForm((prev) => ({
                      ...prev,
                      startDate,
                      endDate: prev.endDate && prev.endDate < startDate ? startDate : prev.endDate,
                    }))
                  }}
                  disabled={saving}
                />
              </div>
              <div>
                <Label>End Date</Label>
                <TextField
                  type="date"
                  min={form.startDate || today}
                  value={form.endDate}
                  onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                  disabled={saving}
                />
              </div>
            </div>
          ) : (
            <p style={{ marginTop: 10, fontSize: 13, color: 'var(--muted, #6b7280)' }}>
              Send now uses <code>delivery: &quot;now&quot;</code> for immediate FCM. Status Sent ≠ tray success — check Delivered / pushResult.
            </p>
          )}
        </section>

        {lastResult ? (
          <section style={{ fontSize: 13 }}>
            <h3><Tx>Last send result</Tx></h3>
            <p><strong>Delivered:</strong> {lastResult.delivered}</p>
            <p><strong>Failed:</strong> {lastResult.failed}</p>
            <p><strong>Status:</strong> {lastResult.status}</p>
            {push ? (
              <p>
                <strong>pushResult:</strong> sent={push.sent} failed={push.failed} tokens={push.tokens} reason={push.reason}
                {pushErrors ? ` · errors: ${pushErrors}` : ''}
              </p>
            ) : null}
          </section>
        ) : null}

        <div className="form-actions">
          <Button variant="ghost" onClick={() => navigate(paths.notifications)} disabled={saving}>Cancel</Button>
          <Button onClick={send} loading={saving}>
            {saving ? (form.delivery === 'Send now' ? 'Sending...' : 'Scheduling...') : form.delivery === 'Send now' ? 'Send Now' : 'Schedule'}
          </Button>
        </div>
      </div>

      <aside>
        <h3 className="preview-label">Preview</h3>
        <div className="phone-preview">
          <div className="phone-top">
            <span className="phone-logo" />
            <strong>Dorak</strong>
          </div>
          <p>{previewTitle} {previewBody}</p>
        </div>
      </aside>
    </div>
  )
}
