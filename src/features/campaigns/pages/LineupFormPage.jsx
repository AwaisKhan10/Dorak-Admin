import { useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { SelectField, TextArea, TextField, Option } from '@/components/ui/Fields'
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
  seasonId: '',
  image: null,
  games: [],
  active: true,
}

export function LineupFormPage() {
  const { lineupId } = useParams()
  const isEdit = Boolean(lineupId)
  const navigate = useNavigate()
  const { lineups, seasons, games, addLineup, updateLineup, deleteLineup, isResourceLoading, isLoaded } = useContent()
  const existing = lineups.find((item) => item.id === lineupId)
  const [form, setForm] = useState(() => ({ ...emptyForm, ...(existing || {}), games: existing?.games || [] }))
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, persist] = usePersist()
  const canSave = useMemo(() => form.name.trim(), [form])
  const lineupsLoading = isResourceLoading('lineups', lineups)

  if (isEdit && !existing && lineupsLoading) return <FormShimmer />
  if (isEdit && !existing && isLoaded('lineups')) return <Navigate to={paths.lineups} replace />
  if (isEdit && !existing) return <FormShimmer />

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!canSave || saving) return
    const payload = { ...form, name: form.name.trim() }
    await persist(
      () => (isEdit ? updateLineup(lineupId, payload) : addLineup(payload)),
      () => navigate(paths.lineups),
      { successMessage: isEdit ? 'Lineup updated' : 'Lineup created successfully' },
    )
  }

  return (
    <form className="game-form" onSubmit={handleSave}>
      <section>
        <h3><Tx>Lineup Details</Tx></h3>
        <TextField placeholder="Lineup Name" value={form.name} onChange={(event) => update({ name: event.target.value })} />
        <Label>Description (optional)</Label>
        <TextArea rows={4} placeholder="Brief description of the game" value={form.description} onChange={(event) => update({ description: event.target.value })} />
        <Label>Season (optional)</Label>
        <SelectField value={form.seasonId} onChange={(event) => update({ seasonId: event.target.value })}>
          <Option value="">No season — standalone lineup</Option>
          {seasons.map((season) => (
            <option key={season.id} value={season.id}>{season.name}</option>
          ))}
        </SelectField>
      </section>

      <section>
        <h3><Tx>Cover Image</Tx></h3>
        <Dropzone value={form.image} onChange={(image) => update({ image })} />
      </section>

      <section>
        <Label>Games</Label>
        <TagSelect
          placeholder="Search and select games..."
          options={games.map((item) => item.name)}
          value={form.games}
          onChange={(next) => update({ games: next })}
        />
      </section>

      <div className="form-footer">
        <div>
          <p className="field-label">Status</p>
          <Toggle checked={form.active} onChange={(active) => update({ active })} label="Active — visible to users in the app" />
        </div>
        <div className="form-actions">
          {isEdit ? (
            <Button variant="danger-ghost" type="button" onClick={() => setDeleteOpen(true)}>Delete</Button>
          ) : null}
          <Button variant="ghost" type="button" onClick={() => navigate(paths.lineups)}>Cancel</Button>
          <Button type="submit" loading={saving} disabled={!canSave}>
            {saving ? 'Saving...' : isEdit ? 'Save' : 'Save Lineup'}
          </Button>
        </div>
      </div>

      <DeleteGameModal
        open={deleteOpen}
        title="Delete Lineup?"
        message={`This will permanently delete '${form.name}'. This action cannot be undone.`}
        confirmLabel="Delete Lineup"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteLineup(lineupId)
          navigate(paths.lineups)
        }}
      />
    </form>
  )
}
