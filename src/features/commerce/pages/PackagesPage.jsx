import { useState } from 'react'
import { Package, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { useContent } from '@/features/content/context/ContentContext'
import { usePersist } from '@/hooks/usePersist'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const emptyPackage = {
  label: 'Bundle',
  rounds: '50',
  price: '14.99',
  originalPrice: '19.99',
  offer: false,
  featured: false,
  active: false,
}

export function PackagesPage() {
  const { packages, addPackage, updatePackage, hydrating, isResourceLoading, isLoaded } = useContent()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyPackage)
  const [saving, persist] = usePersist()

  function openAdd() {
    setEditing(null)
    setForm(emptyPackage)
    setOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      label: item.label,
      rounds: String(item.rounds),
      price: String(item.price),
      originalPrice: item.originalPrice || '',
      offer: item.offer,
      featured: item.featured,
      active: item.active,
    })
    setOpen(true)
  }

  async function save() {
    const payload = {
      label: form.label.trim() || 'Starter',
      rounds: Number(form.rounds) || 0,
      price: form.price.replace('$', ''),
      originalPrice: form.originalPrice.replace('$', ''),
      offer: form.offer,
      featured: form.featured,
      active: form.active,
    }
    await persist(
      () => (editing ? updatePackage(editing.id, payload) : addPackage(payload)),
      () => setOpen(false),
      { successMessage: editing ? 'Package updated' : 'Package added successfully' },
    )
  }

  return (
    <PageDataGate loading={isResourceLoading('packages', packages)} hasData={ packages.length > 0 || isLoaded('packages') } columns={5} rows={5}>
    <div className="page">
      <div className="toolbar">
        <Button onClick={openAdd}>
          <Plus size={16} /> Add Package
        </Button>
      </div>
      <DataBody
        loading={isResourceLoading('packages', packages)}
        items={packages}
        emptyIcon={Package}
        emptyTitle="No packages yet"
        emptyDescription="Create round packages so players can buy rounds in the app."
        emptyAction={(
          <Button onClick={openAdd}>
            <Plus size={16} /> Add Package
          </Button>
        )}
      >
        <div className="package-grid">
          {packages.map((item) => (
            <article key={item.id} className="package-card">
              <div className="package-top">
                <span>{item.label}</span>
                <span>Price</span>
              </div>
              <div className="package-mid">
                <strong>{item.rounds} <em>rounds</em></strong>
                <strong>${item.price}</strong>
              </div>
              <div className="package-foot">
                <span className="status-green">Active</span>
                <button className="icon-btn ghost" onClick={() => openEdit(item)} aria-label="Edit">
                  <Pencil size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </DataBody>

      <Modal open={open} onClose={() => setOpen(false)} className="form-modal">
        <h2>{editing ? 'Edit Package' : 'Add Package'}</h2>
        <div className="form-grid">
          <div>
            <label className="field-label">Label (internal)</label>
            <TextField value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} />
          </div>
          <div>
            <label className="field-label">Rounds</label>
            <TextField value={form.rounds} onChange={(event) => setForm({ ...form, rounds: event.target.value })} />
          </div>
          <div>
            <label className="field-label">Price</label>
            <TextField value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
          </div>
          <div>
            <label className="field-label">Original Price (if offer)</label>
            <TextField value={form.originalPrice} onChange={(event) => setForm({ ...form, originalPrice: event.target.value })} />
          </div>
        </div>
        <div className="stack" style={{ marginTop: 16 }}>
          <Toggle checked={form.offer} onChange={(offer) => setForm({ ...form, offer })} label="Show as offer (displays original price crossed out)" />
          <Toggle checked={form.featured} onChange={(featured) => setForm({ ...form, featured })} label="Featured (highlighted in app)" />
          <Toggle checked={form.active} onChange={(active) => setForm({ ...form, active })} label="Active — visible to users" />
        </div>
        <Button className="btn-pill" onClick={save} loading={saving} style={{ marginTop: 16 }}>
          {saving ? 'Saving...' : 'Save Package'}
        </Button>
        <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </Modal>
    </div>
    </PageDataGate>
  )
}
