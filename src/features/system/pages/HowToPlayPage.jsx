import { useState } from 'react'
import { Clapperboard, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { Modal } from '@/components/ui/Modal'
import { TextArea, TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { useContent } from '@/features/content/context/ContentContext'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'
import { usePersist } from '@/hooks/usePersist'

const emptyTopic = { title: '', video: null, image: null, body: '', visible: true }

export function HowToPlayPage() {
  const { topics, addTopic, updateTopic, deleteTopic, isResourceLoading, isLoaded } = useContent()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyTopic)
  const [confirm, setConfirm] = useState(null)
  const [saving, persist] = usePersist()

  function openAdd() {
    setEditing(null)
    setForm(emptyTopic)
    setOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      title: item.title,
      video: item.video,
      image: item.image || null,
      body: item.body || '',
      visible: item.visible,
    })
    setOpen(true)
  }

  async function save() {
    const payload = {
      title: form.title.trim() || 'Game Overview',
      video: form.video,
      image: form.image,
      body: form.body.trim(),
      visible: form.visible,
      duration: editing?.duration || '2:14',
      uploaded: editing?.uploaded || 'Aug 1, 2026',
    }
    await persist(
      () => (editing ? updateTopic(editing.id, payload) : addTopic(payload)),
      () => setOpen(false),
      { successMessage: editing ? 'Topic updated' : 'Topic added successfully' },
    )
  }

  return (
    <PageDataGate
      loading={isResourceLoading('topics', topics)}
      hasData={topics.length > 0 || isLoaded('topics')}
      columns={5}
      rows={5}
    >
      <div className="page">
        <div className="toolbar">
          <Button onClick={openAdd}>
            <Plus size={16} /> Add Topic
          </Button>
        </div>

        <section className="table-card card">
          <DataBody
            loading={isResourceLoading('topics', topics)}
            items={topics}
            emptyIcon={Clapperboard}
            emptyTitle="No How to Play topics yet"
            emptyDescription="Add video topics that appear in the app How to Play section."
            emptyAction={(
              <Button onClick={openAdd}>
                <Plus size={16} /> Add Topic
              </Button>
            )}
          >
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
                        <MoreMenu
                          items={[
                            { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openEdit(item) },
                            { label: item.visible ? 'Hide' : 'Show', icon: item.visible ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => updateTopic(item.id, { visible: !item.visible }) },
                            { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirm(item) },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </DataBody>
        </section>

        <Modal open={open} onClose={() => setOpen(false)} className="form-modal">
          <h2>{editing ? 'Edit Topic' : 'Add Topic'}</h2>
          <p className="modal-copy">This topic will appear as a tile in the app&apos;s How to Play section</p>
          <label className="field-label">Topic Title</label>
          <TextField
            placeholder="e.g. Challenge Types, Helpers, Golden Question"
            value={form.title}
            onChange={(event) => setForm({ ...form, title: event.target.value })}
          />
          <label className="field-label">How to play text</label>
          <TextArea
            rows={5}
            placeholder="Explain the rules for this topic (shown in the app when the tile is opened)."
            value={form.body}
            onChange={(event) => setForm({ ...form, body: event.target.value })}
          />
          <label className="field-label">Card image (optional)</label>
          <Dropzone
            accept="image/*"
            label="+ Drop image for the How to Play tile"
            value={form.image}
            onChange={(image) => setForm({ ...form, image })}
          />
          <label className="field-label">Video (optional)</label>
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
          <Button className="btn-pill" onClick={save} loading={saving} style={{ marginTop: 16 }}>
            {saving ? 'Saving...' : 'Save Topic'}
          </Button>
          <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
        </Modal>
        <DeleteGameModal
          open={Boolean(confirm)}
          gameName={confirm?.title}
          title="Delete Topic?"
          message={`This will permanently delete '${confirm?.title || 'this topic'}'.`}
          confirmLabel="Delete Topic"
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await deleteTopic(confirm.id)
            setConfirm(null)
          }}
        />
      </div>
    </PageDataGate>
  )
}
