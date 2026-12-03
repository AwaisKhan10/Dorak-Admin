import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { SelectField, TextField, Option } from '@/components/ui/Fields'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'

const INTERNAL_LINKS = {
  'Rounds purchase page': 'store',
  Store: 'store',
  Home: 'home',
  Seasons: 'seasons',
}

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  image: null,
  destinationType: 'Internal page',
  destination: 'Rounds purchase page',
  link: '',
  type: 'Image',
  status: 'Active',
}

function resolveLink(form) {
  const typed = String(form.link || '').trim()
  if (form.destinationType === 'External URL') {
    return typed || String(form.destination || '').trim()
  }
  if (typed) return typed
  return INTERNAL_LINKS[form.destination] || ''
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
  const isExternal = form.destinationType === 'External URL'
  const canSave = useMemo(() => {
    if (!form.name.trim()) return false
    if (isExternal) {
      const link = String(form.link || form.destination || '').trim()
      return /^https?:\/\//i.test(link)
    }
    return Boolean(form.destination)
  }, [form, isExternal])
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
    const link = resolveLink(form)
    const payload = {
      ...form,
      name: form.name.trim(),
      link,
      destination: isExternal ? link : form.destination,
    }
    await persist(
      () => (isEdit ? updateBanner(bannerId, payload) : addBanner(payload)),
      () => navigate(paths.banners),
      { successMessage: isEdit ? 'Banner updated' : 'Banner created successfully' },
    )
  }

  return (
    <form className="game-form" onSubmit={handleSave}>
      <section>
        <Label>Banner Name (Internal label only)</Label>
        <TextField placeholder="Lineup Name" value={form.name} onChange={(event) => update({ name: event.target.value })} />
      </section>
      <section>
        <div className="form-grid">
          <div>
            <Label>Start Date</Label>
            <TextField type="date" value={form.startDate} onChange={(event) => update({ startDate: event.target.value })} />
          </div>
          <div>
            <Label>End Date</Label>
            <TextField type="date" value={form.endDate} onChange={(event) => update({ endDate: event.target.value })} />
          </div>
        </div>
      </section>
      <section>
        <Label>Cover Image Or Video</Label>
        <Dropzone value={form.image} onChange={(image) => update({ image })} />
      </section>
      <section>
        <h3><Tx>Click Destination</Tx></h3>
        <p className="field-hint"><Tx>
          Pick an in-app page, or paste an external link. When players tap the banner, they open this destination.
        </Tx></p>
        <div className="form-grid">
          <div>
            <Label>Destination type</Label>
            <SelectField
              value={form.destinationType}
              onChange={(event) => {
                const destinationType = event.target.value
                update({
                  destinationType,
                  destination: destinationType === 'External URL' ? '' : (form.destination || 'Rounds purchase page'),
                  link: destinationType === 'External URL' ? form.link : '',
                })
              }}
            >
              <Option>Internal page</Option>
              <Option>External URL</Option>
            </SelectField>
          </div>
          {isExternal ? (
            <div>
              <Label>Link URL</Label>
              <TextField
                type="url"
                placeholder="https://example.com/page"
                value={form.link || form.destination || ''}
                onChange={(event) => update({ link: event.target.value, destination: event.target.value })}
              />
            </div>
          ) : (
            <div>
              <Label>Internal page</Label>
              <SelectField value={form.destination} onChange={(event) => update({ destination: event.target.value, link: '' })}>
                <Option>Rounds purchase page</Option>
                <Option>Store</Option>
                <Option>Home</Option>
                <Option>Seasons</Option>
              </SelectField>
            </div>
          )}
        </div>
        {isExternal ? (
          <p className="field-hint"><Tx>Must start with http:// or https:// so the app can open it.</Tx></p>
        ) : null}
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
