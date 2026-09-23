import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { SelectField, TextField } from '@/components/ui/Fields'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  image: null,
  destinationType: 'Internal page',
  destination: 'Rounds purchase page',
  type: 'Image',
  status: 'Active',
}

export function BannerFormPage() {
  const { bannerId } = useParams()
  const isEdit = Boolean(bannerId)
  const navigate = useNavigate()
  const { banners, addBanner, updateBanner, deleteBanner, isResourceLoading, isLoaded } = useContent()
  const existing = banners.find((item) => item.id === bannerId)
  const [form, setForm] = useState(() => ({ ...emptyForm, ...(existing || {}) }))
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, persist] = usePersist()
  const canSave = useMemo(() => form.name.trim(), [form])
  const bannersLoading = isResourceLoading('banners', banners)

  if (isEdit && !existing && bannersLoading) return <FormShimmer />
  if (isEdit && !existing && isLoaded('banners')) return <Navigate to={paths.banners} replace />
  if (isEdit && !existing) return <FormShimmer />

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!canSave || saving) return
    const payload = { ...form, name: form.name.trim() }
    await persist(
      () => (isEdit ? updateBanner(bannerId, payload) : addBanner(payload)),
      () => navigate(paths.banners),
      { successMessage: isEdit ? 'Banner updated' : 'Banner created successfully' },
    )
  }

  return (
    <form className="game-form" onSubmit={handleSave}>
      <section>
        <label className="field-label">Banner Name (Internal label only)</label>
        <TextField placeholder="Lineup Name" value={form.name} onChange={(event) => update({ name: event.target.value })} />
      </section>
      <section>
        <div className="form-grid">
          <div>
            <label className="field-label">Start Date</label>
            <TextField type="date" value={form.startDate} onChange={(event) => update({ startDate: event.target.value })} />
          </div>
          <div>
            <label className="field-label">End Date</label>
            <TextField type="date" value={form.endDate} onChange={(event) => update({ endDate: event.target.value })} />
          </div>
        </div>
      </section>
      <section>
        <label className="field-label">Cover Image Or Video</label>
        <Dropzone value={form.image} onChange={(image) => update({ image })} />
      </section>
      <section>
        <h3>Click Destination</h3>
        <div className="form-grid">
          <SelectField value={form.destinationType} onChange={(event) => update({ destinationType: event.target.value })}>
            <option>Internal page</option>
            <option>External URL</option>
          </SelectField>
          <SelectField value={form.destination} onChange={(event) => update({ destination: event.target.value })}>
            <option>Rounds purchase page</option>
            <option>Store</option>
            <option>Home</option>
          </SelectField>
        </div>
      </section>
      <div className="form-actions">
        {isEdit ? (
          <Button variant="danger-ghost" type="button" onClick={() => setDeleteOpen(true)}>Delete</Button>
        ) : null}
        <Button variant="ghost" type="button" onClick={() => navigate(paths.banners)}>Cancel</Button>
        <Button type="submit" loading={saving} disabled={!canSave}>
          {saving ? 'Saving...' : 'Save Banner'}
        </Button>
      </div>
      <DeleteGameModal
        open={deleteOpen}
        title="Delete Banner?"
        message={`This will permanently delete '${form.name}'.`}
        confirmLabel="Delete Banner"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteBanner(bannerId)
          navigate(paths.banners)
        }}
      />
    </form>
  )
}
