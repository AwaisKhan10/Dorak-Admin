import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Eye, EyeOff, Pencil, Plus, Search, Trash2, Flame} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextArea } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { usePersist } from '@/hooks/usePersist'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'hidden', label: 'Hidden' },
]

export function PunishmentsPage() {
  const { punishments, addPunishment, updatePunishment, deletePunishment, isResourceLoading, isLoaded } = useContent()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('active')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ text: '', visible: true })
  const [saving, persist] = usePersist()
  const [confirm, setConfirm] = useState(null)

  const rows = useMemo(() => {
    return punishments.filter((item) => {
      const matchesQuery = item.text.toLowerCase().includes(query.toLowerCase())
      const matchesFilter = filter === 'all' || (filter === 'active' ? item.visible : !item.visible)
      return matchesQuery && matchesFilter
    })
  }, [filter, punishments, query])

  function openAdd() {
    setEditing(null)
    setForm({ text: '', visible: true })
    setOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({ text: item.text, visible: item.visible })
    setOpen(true)
  }

  async function save() {
    const payload = { text: form.text.trim(), visible: form.visible }
    await persist(
      () => (editing ? updatePunishment(editing.id, payload) : addPunishment(payload)),
      () => setOpen(false),
      { successMessage: editing ? 'Punishment updated' : 'Punishment added successfully' },
    )
  }

  return (
    <PageDataGate loading={isResourceLoading('punishments', punishments)} hasData={ punishments.length > 0 || isLoaded('punishments') } columns={4} rows={5}>
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search punishments..." />
        </label>
        <div className="filter-pills">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={filter === item.id ? 'pill is-selected' : 'pill'}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Punishment
        </Button>
      </div>

      <section className="table-card card">
          <DataBody
            loading={isResourceLoading('punishments', punishments)}
            items={punishments}
            emptyIcon={Flame}
            emptyTitle="No punishments yet"
            emptyDescription="Add punishment prompts for game rounds."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th><Tx>#</Tx></th>
              <th><Tx>Punishment Text</Tx></th>
              <th><Tx>Visible</Tx></th>
              <th><Tx>Actions</Tx></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td><strong>{item.text}</strong></td>
                <td>
                  <Toggle tone="success" checked={item.visible} onChange={(visible) => updatePunishment(item.id, { visible })} />
                </td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => openEdit(item)} aria-label="Edit"><Pencil size={16} /></button>
                    <MoreMenu
                      items={[
                        { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openEdit(item) },
                        { label: item.visible ? 'Hide' : 'Show', icon: item.visible ? <EyeOff size={14} /> : <Eye size={14} />, onClick: () => updatePunishment(item.id, { visible: !item.visible }) },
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
        <h2>{editing ? 'Edit Punishment' : 'Add Punishments'}</h2>
        <p className="modal-copy">Will be randomly assigned to the losing team when Punishment mode is active.</p>
        <Label>Punishment Text</Label>
        <TextArea
          rows={4}
          placeholder="e.g. The losing team must speak in a funny accent for the next 10 minutes"
          value={form.text}
          onChange={(event) => setForm({ ...form, text: event.target.value })}
        />
        <div className="form-footer" style={{ marginTop: 16 }}>
          <Toggle checked={form.visible} onChange={(visible) => setForm({ ...form, visible })} label="Active — included in random selection" />
        </div>
        <Button className="btn-pill" onClick={save} loading={saving} disabled={!form.text.trim()} style={{ marginTop: 16 }}>
          {saving ? 'Saving...' : 'Save Punishment'}
        </Button>
        <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </Modal>
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.text}
        title="Delete Punishment?"
        message={`This will permanently delete this punishment.`}
        confirmLabel="Delete Punishment"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deletePunishment(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}
