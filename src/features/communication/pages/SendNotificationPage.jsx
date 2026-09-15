import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { PillGroup } from '@/components/ui/PillGroup'
import { SelectField, TextArea, TextField } from '@/components/ui/Fields'
import { isPushDeliveryFailed, useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { getToast } from '@/components/ui/Toast'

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

  async function send() {
    const sendNow = form.delivery === 'Send now'
    await persist(
      async () => {
        const created = await addNotification({
          title: form.title.trim() || '🎉 Summer Sale – 20% off all packages!',
          body: form.body.trim() || 'Tap to get your discount before it ends. Use code SUMMER24 at checkout.',
          audience: form.audience,
          delivery: sendNow ? 'now' : 'schedule',
          startDate: form.startDate,
        })
        if (sendNow && isPushDeliveryFailed(created)) {
          getToast().error(
            `Inbox saved, but phone push is ${created.delivered || '0 / 0'}. Open Dorak on each Android phone → Allow notifications → stay logged in until log shows "FCM device registered". Then send again.`,
          )
          return
        }
        getToast().success(
          sendNow
            ? `Notification sent (${created.delivered || 'ok'})`
            : 'Notification scheduled successfully',
        )
      },
      () => navigate(paths.notifications),
      { successMessage: null },
    )
  }

  const previewTitle = form.title.trim() || '🎉 Summer Sale — 20% off all packages!'
  const previewBody = form.body.trim() || 'Tap to get your discount before it ends. Use code SUMMER24 at checkout.'

  return (
    <div className="notify-layout">
      <div className="notify-form">
        <section>
          <h3>Content</h3>
          <label className="field-label">Title</label>
          <TextField value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} disabled={saving} />
          <label className="field-label">Body</label>
          <TextArea placeholder="Here..." value={form.body} onChange={(event) => setForm({ ...form, body: event.target.value })} disabled={saving} />
        </section>

        <section>
          <h3>Audience</h3>
          <SelectField value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })} disabled={saving}>
            <option>All users</option>
            <option>New users</option>
            <option>Active users</option>
          </SelectField>
          <div className="reach-row">
            <span>Estimated reach</span>
            <strong>2,847 users</strong>
          </div>
        </section>

        <section>
          <h3>Delivery</h3>
          <PillGroup options={['Send now', 'Schedule']} value={form.delivery} onChange={(delivery) => setForm({ ...form, delivery })} />
          {form.delivery === 'Schedule' ? (
            <div className="form-grid" style={{ marginTop: 14 }}>
              <div>
                <label className="field-label">Start Date</label>
                <TextField type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} disabled={saving} />
              </div>
              <div>
                <label className="field-label">End Date</label>
                <TextField type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} disabled={saving} />
              </div>
            </div>
          ) : null}
        </section>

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
