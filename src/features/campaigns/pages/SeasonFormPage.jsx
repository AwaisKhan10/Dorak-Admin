import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { TextField } from '@/components/ui/Fields'
import { TagSelect } from '@/components/ui/TagSelect'
import { Toggle } from '@/components/ui/Toggle'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { minSelectableDate, todayISO } from '@/lib/utils/dates'

const emptyForm = {
  name: '',
  startDate: '',
  endDate: '',
  image: null,
  categories: [],
  helpers: [],
  active: false,
}

export function SeasonFormPage() {
  const { seasonId } = useParams()
  const isEdit = Boolean(seasonId)
  const navigate = useNavigate()
  const {
    seasons,
    categories,
    helpers,
    addSeason,
    updateSeason,
    deleteSeason,
    isResourceLoading,
    isLoaded,
  } = useContent()
  const existing = seasons.find((item) => item.id === seasonId)
  const [form, setForm] = useState(() => ({
    ...emptyForm,
    ...(existing || {}),
    categories: existing?.categories || [],
    helpers: existing?.helpers || [],
  }))
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, persist] = usePersist()
  const canSave = useMemo(() => form.name.trim(), [form])
  const seasonsLoading = isResourceLoading('seasons', seasons)

  if (isEdit && !existing && seasonsLoading) return <FormShimmer />
  if (isEdit && !existing && isLoaded('seasons')) return <Navigate to={paths.seasons} replace />
  if (isEdit && !existing) return <FormShimmer />

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!canSave || saving) return
    const payload = {
      name: form.name.trim(),
      startDate: form.startDate || '',
      endDate: form.endDate || '',
      image: form.image || null,
      categories: Array.isArray(form.categories) ? form.categories : [],
      helpers: Array.isArray(form.helpers) ? form.helpers : [],
      active: Boolean(form.active),
      // Clear legacy linked fields so old games/lineups/challenges don't linger.
      description: '',
      games: [],
      lineups: [],
      linkedChallenges: [],
    }
    await persist(
      () => (isEdit ? updateSeason(seasonId, payload) : addSeason(payload)),
      () => navigate(paths.seasons),
      { successMessage: isEdit ? 'Season updated' : 'Season created successfully' },
    )
  }

  const categoryOptions = (categories || [])
    .map((item) => item.name)
    .filter(Boolean)
  const helperOptions = (helpers || [])
    .map((item) => item.name)
    .filter(Boolean)

  return (
    <form className="game-form" onSubmit={handleSave}>
      <section>
        <h3><Tx>Season Details</Tx></h3>
        <TextField
          placeholder="Season Name"
          value={form.name}
          onChange={(event) => update({ name: event.target.value })}
        />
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
        <h3><Tx>Season Image</Tx> <span className="field-optional">(optional)</span></h3>
        <Dropzone value={form.image} onChange={(image) => update({ image })} />
      </section>

      <section>
        <h3><Tx>Linked Content</Tx></h3>
        <Label>Game Categories</Label>
        <TagSelect
          placeholder="Search and select categories..."
          options={categoryOptions}
          value={form.categories || []}
          onChange={(next) => update({ categories: next })}
        />
        <Label>Helpers</Label>
        <TagSelect
          placeholder="Search and select helpers..."
          options={helperOptions}
          value={form.helpers || []}
          onChange={(next) => update({ helpers: next })}
        />
        <p className="field-hint">
          Categories and helpers are what the app uses when a player taps this season — they enter team names, then play.
        </p>
      </section>

      <div className="form-footer">
        <div>
          <p className="field-label">Status</p>
          <Toggle
            checked={form.active}
            onChange={(active) => update({ active })}
            label="Active — visible to users in the app"
          />
        </div>
        <div className="form-actions">
          {isEdit ? (
            <Button variant="danger-ghost" type="button" onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          ) : null}
          <Button variant="ghost" type="button" onClick={() => navigate(paths.seasons)}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!canSave}>
            {saving ? 'Saving...' : isEdit ? 'Save' : 'Save Season'}
          </Button>
        </div>
      </div>

      <DeleteGameModal
        open={deleteOpen}
        title="Delete Season?"
        message={`This will permanently delete '${form.name}'. This action cannot be undone.`}
        confirmLabel="Delete Season"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteSeason(seasonId)
          navigate(paths.seasons)
        }}
      />
    </form>
  )
}
