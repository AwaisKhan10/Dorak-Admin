import { useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Eye, EyeOff, Pencil, Plus, Trash2, Sparkles} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { SelectField, TextField, Option } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { usePersist } from '@/hooks/usePersist'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const emptyHelper = {
  name: '',
  description: '',
  uses: '1',
  window: 'First 10 seconds',
  visible: true,
}

export function HelpersPage() {
  const { helpers, addHelper, updateHelper, deleteHelper, isResourceLoading, isLoaded } = useContent()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyHelper)
  const [saving, persist] = usePersist()
  const [confirm, setConfirm] = useState(null)

  function openAdd() {
    setEditing(null)
    setForm(emptyHelper)
    setOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      name: item.name,
      description: item.description,
      uses: String(item.uses),
      window: item.window === 'First 10s' ? 'First 10 seconds' : item.window,
      visible: item.visible,
    })
    setOpen(true)
  }

  async function save() {
    const payload = {
      name: form.name.trim(),
      description: form.description,
      uses: Number(form.uses) || 1,
      window: form.window === 'First 10 seconds' ? 'First 10s' : form.window,
      visible: form.visible,
      rule: 'Used once ...',
    }
    await persist(
      () => (editing ? updateHelper(editing.id, payload) : addHelper(payload)),
      () => setOpen(false),
      { successMessage: editing ? 'Helper updated' : 'Helper added successfully' },
    )
  }

  return (
    <PageDataGate loading={isResourceLoading('helpers', helpers)} hasData={ helpers.length > 0 || isLoaded('helpers') } columns={5} rows={5}>
    <div className="page">
      <div className="toolbar">
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Helper
        </Button>
      </div>
      <section className="table-card card">
          <DataBody
            loading={isResourceLoading('helpers', helpers)}
            items={helpers}
            emptyIcon={Sparkles}
            emptyTitle="No helpers yet"
            emptyDescription="Add in-game helpers players can use during rounds."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th><Tx>#</Tx></th>
              <th><Tx>Helper</Tx></th>
              <th><Tx>Rule</Tx></th>
              <th><Tx>Uses / Session</Tx></th>
              <th><Tx>Window</Tx></th>
              <th><Tx>Visible</Tx></th>
              <th><Tx>Actions</Tx></th>
            </tr>
          </thead>
          <tbody>
            {helpers.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td><strong>{item.name}</strong></td>
                <td className="link-blue">{item.rule}</td>
                <td><strong>{item.uses}x</strong></td>
                <td><strong>{item.window}</strong></td>
                <td>
                  <Toggle tone="success" checked={item.visible} onChange={(visible) => updateHelper(item.id, { visible })} />
                </td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => openEdit(item)} aria-label="Edit"><Pencil size={16} /></button>
                    <MoreMenu
                      items={[
                        { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openEdit(item) },
                        { label: item.visible ? 'Hide' : 'Show', icon: item.visible ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => updateHelper(item.id, { visible: !item.visible }) },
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
        <h2>{editing ? 'Edit Helper' : 'Add Helper'}</h2>
        {editing ? <p className="modal-copy">{form.name || 'Double Points'}</p> : null}
        <Label>Name</Label>
        <TextField value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        <Label>Description (shown to users)</Label>
        <TextField value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        <div className="form-grid">
          <div>
            <Label>Uses per session</Label>
            <TextField value={form.uses} onChange={(event) => setForm({ ...form, uses: event.target.value })} />
          </div>
          <div>
            <Label>Available window</Label>
            <SelectField value={form.window} onChange={(event) => setForm({ ...form, window: event.target.value })}>
              <Option>First 10 seconds</Option>
              <Option>Whole session</Option>
              <Option>Last 10 seconds</Option>
            </SelectField>
          </div>
        </div>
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
        title="Delete Helper?"
        message={`This will permanently delete '${confirm?.name || 'this helper'}'.`}
        confirmLabel="Delete Helper"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteHelper(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}
