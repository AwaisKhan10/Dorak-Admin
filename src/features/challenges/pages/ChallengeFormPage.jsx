import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Fields'
import { PillGroup } from '@/components/ui/PillGroup'
import { Toggle } from '@/components/ui/Toggle'
import { ChallengeBody, emptyVariation } from '@/features/challenges/components/ChallengeBody'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { createId, layoutForGame } from '@/features/content/data/store'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { challengePayload, normalizeVariation as readVariation } from '../challengePayload'

function emptyForm() {
  return {
    categoryId: '',
    gameId: '',
    difficulty: '200',
    seasonId: '',
    active: true,
    variations: [emptyVariation()],
    qrMode: 'Text',
    qrPrompt: '',
    qrAnswer: '',
    question: '',
    items: [
      { id: createId('item'), text: 'Asia' },
      { id: createId('item'), text: 'Asia' },
      { id: createId('item'), text: 'Asia' },
      { id: createId('item'), text: 'Asia' },
      { id: createId('item'), text: '' },
    ],
    characterImage: null,
    characterName: '',
    answer: '',
    hints: [
      { text: '', pts: 600 },
      { text: '', pts: 500 },
      { text: '', pts: 400 },
      { text: '', pts: 300 },
      { text: '', pts: 200 },
    ],
    noWordsType: 'Movie',
    title: '',
    questions: [
      { id: createId('q'), prompt: '', answer: '' },
      { id: createId('q'), prompt: '', answer: '' },
      { id: createId('q'), prompt: '', answer: '' },
    ],
  }
}

function normalizeVariation(item = {}) {
  const { content1Data: _content1Data, content2Data: _content2Data, answerData: _answerData, ...editable } = readVariation(item)
  const modes = Array.isArray(item.supportedModes) && item.supportedModes.length
    ? item.supportedModes
    : [item.mode || 'Standard Q&A']
  return {
    ...emptyVariation(),
    ...editable,
    id: item.id || createId('var'),
    open: item.open !== false,
    content1Type: item.content1Type || 'Text',
    content1: editable.content1,
    content2Type: item.content2Type || 'Text',
    content2: editable.content2,
    answer: editable.answer,
    options: Array.isArray(item.options) && item.options.length ? item.options : ['', '', '', ''],
    supportedModes: modes,
    mode: modes[0],
  }
}

function formFromExisting(existing) {
  const base = emptyForm()
  if (!existing) return base
  return {
    ...base,
    ...existing,
    variations: Array.isArray(existing.variations)
      ? existing.variations.map(normalizeVariation)
      : base.variations,
    items: existing.items || base.items,
    hints: existing.hints || base.hints,
    questions: existing.questions || base.questions,
  }
}

export function ChallengeFormPage() {
  const { challengeId } = useParams()
  const isEdit = Boolean(challengeId)
  const navigate = useNavigate()
  const { categories, games, seasons, challenges, addChallenge, updateChallenge, deleteChallenge, isResourceLoading, isLoaded } = useContent()
  const existing = challenges.find((item) => item.id === challengeId)
  const [form, setForm] = useState(() => formFromExisting(existing))
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [saving, persist] = usePersist()

  const selectedGame = games.find((game) => game.id === form.gameId)
  const layout = layoutForGame(selectedGame?.name)
  const filteredGames = games.filter((game) => !form.categoryId || game.categoryId === form.categoryId)

  const canSave = useMemo(() => form.categoryId && form.gameId, [form])

  const challengesLoading = isResourceLoading('challenges', challenges)
  if (isEdit && !existing && challengesLoading) return <FormShimmer />
  if (isEdit && !existing && isLoaded('challenges')) return <Navigate to={paths.challenges} replace />
  if (isEdit && !existing) return <FormShimmer />

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!canSave || saving) return
    let payload
    try {
      payload = challengePayload(form, layout)
      setValidationError('')
    } catch (error) {
      setValidationError(error.message)
      return
    }
    await persist(
      () => (isEdit ? updateChallenge(challengeId, payload) : addChallenge(payload)),
      () => navigate(paths.challenges),
      { successMessage: isEdit ? 'Challenge updated' : 'Challenge added successfully' },
    )
  }

  return (
    <form className="challenge-form" onSubmit={handleSave}>
      <section>
        <h3>Challenge Details</h3>
        <div className="form-grid">
          <SelectField value={form.categoryId} onChange={(event) => update({ categoryId: event.target.value, gameId: '' })}>
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>
          <SelectField value={form.gameId} onChange={(event) => update({ gameId: event.target.value })}>
            <option value="">Select game</option>
            {filteredGames.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </SelectField>
        </div>
        {layout !== 'hints' ? (
          <>
            <label className="field-label">Difficulty Level</label>
            <PillGroup options={['200', '400', '600']} value={form.difficulty} onChange={(difficulty) => update({ difficulty })} />
          </>
        ) : null}
        <SelectField value={form.seasonId} onChange={(event) => update({ seasonId: event.target.value })}>
          <option value="">Select Season (optional)</option>
          {seasons.map((season) => (
            <option key={season.id} value={season.id}>
              {season.name}
            </option>
          ))}
        </SelectField>
      </section>

      <ChallengeBody layout={layout} form={form} update={update} />
      {validationError ? <p role="alert" className="form-error">{validationError}</p> : null}

      <div className="form-footer">
        <div>
          <p className="field-label">Status</p>
          <Toggle checked={form.active} onChange={(active) => update({ active })} label="Active" />
        </div>
        <div className="form-actions">
          {isEdit ? (
            <Button variant="danger-ghost" type="button" onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          ) : null}
          <Button variant="ghost" type="button" onClick={() => navigate(paths.challenges)}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!canSave}>
            {saving ? 'Saving...' : 'Save Challenge'}
          </Button>
        </div>
      </div>

      <DeleteGameModal
        open={deleteOpen}
        gameName={form.title || 'this challenge'}
        title="Delete Challenge?"
        message={`This will permanently delete '${form.title || 'this challenge'}'. This action cannot be undone.`}
        confirmLabel="Delete Challenge"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteChallenge(challengeId)
          navigate(paths.challenges)
        }}
      />
    </form>
  )
}
