import { useState } from 'react'
import { MoreVertical, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { useContent } from '@/features/content/context/ContentContext'

const emptyTopic = { title: '', video: null, visible: true }

export function HowToPlayPage() {
  const { topics, addTopic, updateTopic } = useContent()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyTopic)

  function openAdd() {
    setEditing(null)
    setForm(emptyTopic)
    setOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({ title: item.title, video: item.video, visible: item.visible })
    setOpen(true)
  }

  function save() {
    const payload = {
      title: form.title.trim() || 'Game Overview',
      video: form.video,
      visible: form.visible,
      duration: editing?.duration || '2:14',
      uploaded: editing?.uploaded || 'Aug 1, 2026',
    }
    if (editing) updateTopic(editing.id, payload)
    else addTopic(payload)
    setOpen(false)
  }

  return (
    <div className="page">
      <div className="toolbar">
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Topic
        </Button>
      </div>

      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Topic Title</th>
              <th>Duration</th>
              <th>Uploaded</th>
              <th>Visible</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {topics.map((item) => (
              <tr key={item.id}>
                <td><strong>{item.title}</strong></td>
                <td>{item.duration}</td>
                <td>{item.uploaded}</td>
                <td>
                  <Toggle checked={item.visible} onChange={(visible) => updateTopic(item.id, { visible })} />
                </td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => openEdit(item)} aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <button className="icon-btn ghost" aria-label="More">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Modal open={open} onClose={() => setOpen(false)} className="form-modal">
        <h2>{editing ? 'Edit Topic' : 'Add Topic'}</h2>
        <p className="modal-copy">This topic will appear as a tile in the app's How to Play section</p>
        <label className="field-label">Topic Title</label>
        <TextField
          placeholder="e.g. Challenge Types, Helpers, Golden Question"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <label className="field-label">Video</label>
        <Dropzone
          accept="video/*"
          label="+ Drop Video here or click to browse"
          value={form.video}
          onChange={(video) => setForm({ ...form, video })}
        />
        <Toggle
          checked={form.visible}
          onChange={(visible) => setForm({ ...form, visible })}
          label="Visible — shown to users in the app"
        />
        <Button className="btn-pill" onClick={save} style={{ marginTop: 16 }}>Save Topic</Button>
        <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </Modal>
    </div>
  )
}
