import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { TextArea, TextField } from '@/components/ui/Fields'
import { TagSelect } from '@/components/ui/TagSelect'
import { Toggle } from '@/components/ui/Toggle'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'

const emptyForm = {
  name: '',
  description: '',
  startDate: '',
  endDate: '',
  image: null,
  games: [],
  lineups: [],
  linkedChallenges: [],
  active: false,
}

export function SeasonFormPage() {
  const { seasonId } = useParams()
  const isEdit = Boolean(seasonId)
  const navigate = useNavigate()
  const { seasons, games, lineups, challenges, addSeason, updateSeason, deleteSeason, isResourceLoading, isLoaded } = useContent()
  const existing = seasons.find((item) => item.id === seasonId)
  const [form, setForm] = useState(() => ({ ...emptyForm, ...(existing || {}), linkedChallenges: existing?.linkedChallenges || [] }))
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
    const payload = { ...form, name: form.name.trim() }
    await persist(
      () => (isEdit ? updateSeason(seasonId, payload) : addSeason(payload)),
      () => navigate(paths.seasons),
      { successMessage: isEdit ? 'Season updated' : 'Season created successfully' },
    )
  }

  return (
    <form className="game-form" onSubmit={handleSave}>
      <section>
        <h3><Tx>Season Details</Tx></h3>
        <TextField placeholder="Season Name" value={form.name} onChange={(event) => update({ name: event.target.value })} />
        <Label>Description (optional)</Label>
        <TextArea rows={4} placeholder="Brief description of the game" value={form.description} onChange={(event) => update({ description: event.target.value })} />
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
        <h3><Tx>Season Image</Tx></h3>
        <Dropzone value={form.image} onChange={(image) => update({ image })} />
      </section>

      <section>
        <h3><Tx>Linked Content</Tx></h3>
        <Label>Games</Label>
        <TagSelect
          placeholder="Search and select games..."
          options={games.map((item) => item.name)}
          value={form.games}
          onChange={(next) => update({ games: next })}
        />
        <Label>Official Lineups</Label>
        <TagSelect
          placeholder="Search and select lineups..."
          options={(lineups || []).map((item) => item.name).filter(Boolean)}
          value={form.lineups}
          onChange={(next) => update({ lineups: next })}
        />
        <p className="field-hint">
          Linked games and lineups are what the app pre-selects when a player taps this season.
        </p>
        <Label>Challenges</Label>
        <TagSelect
          placeholder="Search and select challenges..."
          options={challenges.map((item) => item.title)}
          value={form.linkedChallenges}
          onChange={(next) => update({ linkedChallenges: next })}
        />
      </section>

      <div className="form-footer">
        <div>
          <p className="field-label">Status</p>
          <Toggle checked={form.active} onChange={(active) => update({ active })} label="Active — visible to users in the app" />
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
