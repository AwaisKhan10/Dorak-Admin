import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { SelectField, TextArea, TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'

const emptyForm = {
  name: '',
  categoryId: '',
  description: '',
  howToPlay: '',
  image: null,
  active: false,
}

export function GameFormPage() {
  const { gameId } = useParams()
  const isEdit = Boolean(gameId)
  const navigate = useNavigate()
  const { categories, games, addGame, updateGame, deleteGame, isResourceLoading, isLoaded } = useContent()
  const existing = games.find((game) => game.id === gameId)
  const [form, setForm] = useState(() =>
    existing
      ? {
          name: existing.name,
          categoryId: existing.categoryId,
          description: existing.description || '',
          howToPlay: existing.howToPlay || '',
          image: existing.image,
          active: existing.active,
        }
      : emptyForm,
  )
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, persist] = usePersist()

  const canSave = useMemo(() => form.name.trim() && form.categoryId, [form])
  const gamesLoading = isResourceLoading('games', games)

  if (isEdit && !existing && gamesLoading) return <FormShimmer />
  if (isEdit && !existing && isLoaded('games')) return <Navigate to={paths.categories} replace />
  if (isEdit && !existing) return <FormShimmer />

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!canSave || saving) return
    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: form.description.trim(),
      howToPlay: form.howToPlay.trim(),
      image: form.image,
      active: form.active,
    }
    await persist(
      () => (isEdit ? updateGame(gameId, payload) : addGame(payload)),
      () => navigate(paths.categories),
      { successMessage: isEdit ? 'Game updated' : 'Game added successfully' },
    )
  }

  function handleDelete() {
    deleteGame(gameId)
    navigate(paths.categories)
  }

  return (
    <form className="game-form" onSubmit={handleSave}>
      <section>
        <h3>Game Details</h3>
        <div className="form-grid">
          <TextField
            placeholder="Game Details"
            value={form.name}
            onChange={(event) => update({ name: event.target.value })}
          />
          <SelectField
            value={form.categoryId}
            onChange={(event) => update({ categoryId: event.target.value })}
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>
        </div>
      </section>

      <section>
        <h3>
          Description <span>(optional)</span>
        </h3>
        <TextArea
          rows={3}
          placeholder="Brief description of the game"
          value={form.description}
          onChange={(event) => update({ description: event.target.value })}
        />
      </section>

      <section>
        <h3>How to Play</h3>
        <p className="field-hint">
          Shown in the app How to Play section for this game. Explain the rules clearly so players know how to play.
        </p>
        <TextArea
          rows={8}
          placeholder={'e.g.\n1. Both teams see the challenge\n2. First correct answer wins the points\n3. Host reveals the answer and awards the team'}
          value={form.howToPlay}
          onChange={(event) => update({ howToPlay: event.target.value })}
        />
      </section>

      <section>
        <h3>Game Image</h3>
        <Dropzone value={form.image} onChange={(image) => update({ image })} />
      </section>

      <section>
        <h3>Status</h3>
        <Toggle
          checked={form.active}
          onChange={(active) => update({ active })}
          label="Active — visible to users in the app"
        />
      </section>

      <div className="form-actions">
        {isEdit ? (
          <Button variant="danger-ghost" type="button" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        ) : null}
        <Button variant="ghost" type="button" onClick={() => navigate(paths.categories)}>
          Cancel
        </Button>
        <Button type="submit" loading={saving} disabled={!canSave}>
          {saving ? 'Saving...' : 'Save Game'}
        </Button>
      </div>

      <DeleteGameModal
        open={deleteOpen}
        gameName={form.name || existing?.name || 'this game'}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </form>
  )
}
