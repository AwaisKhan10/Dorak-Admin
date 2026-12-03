import { useEffect, useMemo, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { TextField } from '@/components/ui/Fields'
import { Toggle } from '@/components/ui/Toggle'
import { ContextBar } from '@/components/ui/ContextBar'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'

export function GameFormPage() {
  const { gameId } = useParams()
  const isEdit = Boolean(gameId)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { categories, games, addGame, updateGame, deleteGame, isResourceLoading, isLoaded } = useContent()
  const existing = games.find((game) => game.id === gameId)
  const queryCategoryId = searchParams.get('category') || ''

  const [form, setForm] = useState(() =>
    existing
      ? {
          name: existing.name,
          categoryId: String(existing.categoryId || ''),
          image: existing.image,
          active: existing.active,
        }
      : {
          name: '',
          categoryId: queryCategoryId,
          image: null,
          active: true,
        },
  )
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, persist] = usePersist()

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        categoryId: String(existing.categoryId || ''),
        image: existing.image,
        active: existing.active,
      })
      return
    }
    if (!isEdit && queryCategoryId) {
      setForm((prev) => ({ ...prev, categoryId: queryCategoryId }))
    }
  }, [existing, isEdit, queryCategoryId])

  const selectedCategory = categories.find((item) => String(item.id) === String(form.categoryId))
  const backTo = form.categoryId ? `${paths.games}?category=${form.categoryId}` : paths.games
  const canSave = useMemo(() => form.name.trim() && form.categoryId, [form])
  const gamesLoading = isResourceLoading('games', games)

  usePageHeader({
    title: isEdit ? 'Edit Game' : 'Add New Game',
    backTo,
  })

  if (isEdit && !existing && gamesLoading) return <FormShimmer />
  if (isEdit && !existing && isLoaded('games')) return <Navigate to={paths.games} replace />
  if (isEdit && !existing) return <FormShimmer />
  if (!isEdit && !form.categoryId && isLoaded('categories')) {
    return <Navigate to={paths.categories} replace />
  }

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!canSave || saving) return
    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      description: existing?.description || '',
      howToPlay: existing?.howToPlay || '',
      image: form.image,
      active: form.active,
    }
    await persist(
      () => (isEdit ? updateGame(gameId, payload) : addGame(payload)),
      () => navigate(backTo),
      { successMessage: isEdit ? 'Game updated' : 'Game added successfully' },
    )
  }

  function handleDelete() {
    deleteGame(gameId)
    navigate(backTo)
  }

  return (
    <form className="game-form game-form-simple" onSubmit={handleSave}>
      {selectedCategory ? (
        <ContextBar items={[{ eyebrow: 'Category', label: selectedCategory.name }]} />
      ) : null}

      <section>
        <h3><Tx>Game name</Tx></h3>
        <TextField
          placeholder="e.g. Spot the Differences"
          value={form.name}
          onChange={(event) => update({ name: event.target.value })}
          autoFocus
        />
        <p className="field-hint"><Tx>Category is already selected. Just give the game a clear name.</Tx></p>
      </section>

      <section>
        <h3><Tx>Game image</Tx></h3>
        <div className="game-image-layout">
          <Dropzone value={form.image} onChange={(image) => update({ image })} />
          <div className="game-image-preview-card">
            <p className="field-label">How it looks</p>
            <div className="game-tile-preview">
              {form.image ? (
                <img src={form.image} alt="" />
              ) : (
                <span>{(form.name || 'G').charAt(0).toUpperCase()}</span>
              )}
              <strong>{form.name.trim() || 'Game name'}</strong>
              <small>{selectedCategory?.name || 'Category'}</small>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h3><Tx>Status</Tx></h3>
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
        <Button variant="ghost" type="button" onClick={() => navigate(backTo)}>
          Cancel
        </Button>
        <Button type="submit" loading={saving} disabled={!canSave}>
          {saving ? 'Saving...' : isEdit ? 'Save Game' : 'Add Game'}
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
