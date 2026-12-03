import { useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Eye, EyeOff, Pencil, Plus, Trash2, Layers} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/Fields'
import { PillGroup } from '@/components/ui/PillGroup'
import { Toggle } from '@/components/ui/Toggle'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { usePersist } from '@/hooks/usePersist'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const variationOptions = ['All variations', 'Standard Q&A', 'True or False', 'Multiple Choice', 'Situations']

export function GameModesPage() {
  const { gameModes, addMode, updateMode, deleteMode, isResourceLoading, isLoaded } = useContent()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', supported: 'Standard Q&A', visible: false })
  const [saving, persist] = usePersist()
  const [confirm, setConfirm] = useState(null)

  function openEdit(item) {
    setEditing(item)
    setForm({
      name: item.name,
      description: item.description,
      supported: item.supported?.[0] || 'Standard Q&A',
      visible: item.visible,
    })
    setOpen(true)
  }

  function openAdd() {
    setEditing(null)
    setForm({ name: '', description: '', supported: 'Standard Q&A', visible: true })
    setOpen(true)
  }

  async function save() {
    const payload = {
      name: form.name.trim(),
      description: form.description,
      supported: [form.supported],
      variations: form.supported === 'All variations' ? 'All standard variations' : form.supported,
      visible: form.visible,
    }
    await persist(
      () => (editing ? updateMode(editing.id, payload) : addMode(payload)),
      () => setOpen(false),
      { successMessage: editing ? 'Game mode updated' : 'Game mode added successfully' },
    )
  }

  return (
    <PageDataGate loading={isResourceLoading('gameModes', gameModes)} hasData={ gameModes.length > 0 || isLoaded('gameModes') } columns={4} rows={5}>
    <div className="page">
      <div className="toolbar">
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Mode
        </Button>
      </div>
      <section className="table-card card">
          <DataBody
            loading={isResourceLoading('gameModes', gameModes)}
            items={gameModes}
            emptyIcon={Layers}
            emptyTitle="No game modes yet"
            emptyDescription="Define game modes available in Dorak."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th><Tx>#</Tx></th>
              <th><Tx>Mode</Tx></th>
              <th><Tx>Description</Tx></th>
              <th><Tx>Compatible Variations</Tx></th>
              <th><Tx>Visible</Tx></th>
              <th><Tx>Actions</Tx></th>
            </tr>
          </thead>
          <tbody>
            {gameModes.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td><strong>{item.name}</strong></td>
                <td><strong>{item.description}</strong></td>
                <td><strong>{item.variations}</strong></td>
                <td>
                  <Toggle tone="success" checked={item.visible} onChange={(visible) => updateMode(item.id, { visible })} />
                </td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => openEdit(item)} aria-label="Edit"><Pencil size={16} /></button>
                    <MoreMenu
                      items={[
                        { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openEdit(item) },
                        { label: item.visible ? 'Hide' : 'Show', icon: item.visible ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => updateMode(item.id, { visible: !item.visible }) },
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
        <h2>{editing ? 'Edit Game Mode' : 'Add Game Mode'}</h2>
        {editing ? <p className="modal-copy">{form.name || 'Double Points'}</p> : null}
        <Label>Name</Label>
        <TextField value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <Label>Description (shown to users)</Label>
        <TextField value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        <Label>Supported Game Modes</Label>
        <PillGroup options={variationOptions} value={form.supported} onChange={(supported) => setForm({ ...form, supported })} />
        <Label>Visible to users</Label>
        <Toggle checked={form.visible} onChange={(visible) => setForm({ ...form, visible })} />
        <Button className="btn-pill" onClick={save} loading={saving} disabled={!form.name.trim()} style={{ marginTop: 16 }}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
        <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </Modal>
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.name}
        title="Delete Game Mode?"
        message={`This will permanently delete '${confirm?.name || 'this mode'}'.`}
        confirmLabel="Delete Mode"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteMode(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}
