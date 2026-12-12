import { useEffect, useMemo, useState } from 'react'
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
import { minSelectableDate, todayISO } from '@/lib/utils/dates'

const INTERNAL_LINKS = {
  'Rounds purchase page': 'store',
  Store: 'store',
  Home: 'home',
  Seasons: 'seasons',
  Lineups: 'lineups',
}

const INTERNAL_DESTINATIONS = [
  'Rounds purchase page',
  'Store',
  'Home',
  'Seasons',
  'Lineups',
]

const LINK_TO_DESTINATION = {
  store: 'Rounds purchase page',
  rounds: 'Rounds purchase page',
  home: 'Home',
  seasons: 'Seasons',
  lineup: 'Lineups',
  lineups: 'Lineups',
}

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  image: null,
  destinationType: 'Internal page',
  destination: 'Rounds purchase page',
  link: 'store',
  type: 'Image',
  status: 'Active',
}

function normalizeInternalDestination(rawDestination = '', rawLink = '') {
  const destination = String(rawDestination || '').trim()
  const link = String(rawLink || '').trim().toLowerCase()
  if (INTERNAL_LINKS[destination]) return destination
  if (LINK_TO_DESTINATION[destination.toLowerCase()]) {
    return LINK_TO_DESTINATION[destination.toLowerCase()]
  }
  if (LINK_TO_DESTINATION[link]) return LINK_TO_DESTINATION[link]
  return destination || 'Rounds purchase page'
}

function resolveLink(form) {
  const typed = String(form.link || '').trim()
  if (form.destinationType === 'External URL') {
    return typed || String(form.destination || '').trim()
  }
  const destination = normalizeInternalDestination(form.destination, typed)
  if (INTERNAL_LINKS[destination]) return INTERNAL_LINKS[destination]
  const typedKey = typed.toLowerCase()
  if (LINK_TO_DESTINATION[typedKey]) return typedKey
  return typed || 'store'
}

function hydrateBanner(existing) {
  const base = { ...emptyForm, ...(existing || {}) }
  const isExternal = String(base.destinationType || '').toLowerCase().includes('external')
  if (isExternal) {
    return {
      ...base,
      destinationType: 'External URL',
      link: String(base.link || base.destination || '').trim(),
      destination: String(base.link || base.destination || '').trim(),
    }
  }
  const destination = normalizeInternalDestination(base.destination, base.link)
  return {
    ...base,
    destinationType: 'Internal page',
    destination,
    link: INTERNAL_LINKS[destination] || 'store',
  }
}

export function BannerFormPage() {
  const { bannerId } = useParams()
  const isEdit = Boolean(bannerId)
  const navigate = useNavigate()
  const { banners, addBanner, updateBanner, deleteBanner, isResourceLoading, isLoaded } = useContent()
  const existing = banners.find((item) => item.id === bannerId)
  const [form, setForm] = useState(() => hydrateBanner(existing))
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, persist] = usePersist()
  const [hydratedId, setHydratedId] = useState(existing?.id || '')

  useEffect(() => {
    if (!existing?.id || hydratedId === existing.id) return
    setForm(hydrateBanner(existing))
    setHydratedId(existing.id)
  }, [existing, hydratedId])

  const isExternal = form.destinationType === 'External URL'
  const canSave = useMemo(() => {
    if (!form.name.trim()) return false
    if (isExternal) {
      const link = String(form.link || form.destination || '').trim()
      return /^https?:\/\//i.test(link)
    }
    return Boolean(normalizeInternalDestination(form.destination, form.link))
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
    const destination = isExternal
      ? String(form.link || form.destination || '').trim()
      : normalizeInternalDestination(form.destination, form.link)
    const link = resolveLink({ ...form, destination })
    const payload = {
      ...form,
      name: form.name.trim(),
      destinationType: isExternal ? 'External URL' : 'Internal page',
      destination,
      link,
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
            <TextField
              type="date"
              min={minSelectableDate(form.startDate)}
              value={form.startDate}
              onChange={(event) => {
                const startDate = event.target.value
                update({
                  startDate,
                  ...(form.endDate && form.endDate < startDate ? { endDate: startDate } : {}),
                })
              }}
            />
          </div>
          <div>
            <Label>End Date</Label>
            <TextField
              type="date"
              min={form.startDate || todayISO()}
              value={form.endDate}
              onChange={(event) => update({ endDate: event.target.value })}
            />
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
                if (destinationType === 'External URL') {
                  update({
                    destinationType,
                    destination: '',
                    link: '',
                  })
                  return
                }
                const destination = normalizeInternalDestination(form.destination, form.link)
                update({
                  destinationType: 'Internal page',
                  destination,
                  link: INTERNAL_LINKS[destination] || 'store',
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
              <SelectField
                value={normalizeInternalDestination(form.destination, form.link)}
                onChange={(event) => {
                  const destination = event.target.value
                  update({
                    destination,
                    link: INTERNAL_LINKS[destination] || '',
                  })
                }}
              >
                {INTERNAL_DESTINATIONS.map((item) => (
                  <Option key={item}>{item}</Option>
                ))}
              </SelectField>
            </div>
          )}
        </div>
        {isExternal ? (
          <p className="field-hint"><Tx>Must start with http:// or https:// so the app can open it.</Tx></p>
        ) : (
          <p className="field-hint"><Tx>Players open this screen inside the Dorak app when they tap the banner.</Tx></p>
        )}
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
