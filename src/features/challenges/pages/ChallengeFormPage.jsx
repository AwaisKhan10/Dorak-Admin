import { useEffect, useMemo, useRef, useState } from 'react'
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
import { challengesApi } from '@/services/admin'
import { challengePayload, contentText, normalizeVariation as readVariation } from '../challengePayload'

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
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
      { id: createId('item'), text: '' },
    ],
    characterImage: null,
    characterName: '',
    spotImage1: '',
    spotImage2: '',
    spotAnswer1: '',
    spotAnswer2: '',
    spotNote: '',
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
    content1Type: editable.content1Type || item.content1Type || 'Text',
    content1: editable.content1,
    content2Type: editable.content2Type || item.content2Type || 'Text',
    content2: editable.content2,
    answerType: editable.answerType || item.answerType || 'Text',
    answer: editable.answer,
    answerSecondary: editable.answerSecondary || '',
    answerNote: editable.answerNote || '',
    options: Array.isArray(item.options) && item.options.length ? item.options : ['', '', '', ''],
    supportedModes: modes,
    mode: modes[0],
  }
}

function questionsFromExisting(existing, base) {
  const listed = Array.isArray(existing.questions)
    ? existing.questions.filter((item) => contentText(item.prompt) || contentText(item.answer))
    : []
  if (listed.length) {
    return listed.map((item) => ({
      id: item.id || createId('q'),
      prompt: contentText(item.prompt),
      answer: contentText(item.answer),
    }))
  }
  const fromVariations = Array.isArray(existing.variations)
    ? existing.variations
        .map((item) => {
          const row = readVariation(item)
          return {
            id: item.id || createId('q'),
            prompt: row.content1,
            answer: row.answer,
          }
        })
        .filter((item) => item.prompt || item.answer)
    : []
  return fromVariations.length ? fromVariations : base.questions
}

function spotFromExisting(existing) {
  const first = Array.isArray(existing.variations) && existing.variations[0]
    ? readVariation(existing.variations[0])
    : null
  if (!first) {
    return {
      spotImage1: existing.spotImage1 || '',
      spotImage2: existing.spotImage2 || '',
      spotAnswer1: existing.spotAnswer1 || '',
      spotAnswer2: existing.spotAnswer2 || '',
      spotNote: existing.spotNote || '',
    }
  }
  return {
    spotImage1: first.content1 || existing.spotImage1 || '',
    spotImage2: first.content2 || existing.spotImage2 || '',
    spotAnswer1: first.answer || existing.spotAnswer1 || '',
    spotAnswer2: first.answerSecondary || existing.spotAnswer2 || '',
    spotNote: first.answerNote || existing.spotNote || '',
  }
}

function orderingFromExisting(existing, base) {
  if (Array.isArray(existing.items) && existing.items.some((item) => contentText(item.text))) {
    return {
      question: existing.question || '',
      items: existing.items,
    }
  }
  const first = Array.isArray(existing.variations) && existing.variations[0]
    ? readVariation(existing.variations[0])
    : null
  if (!first) return { question: existing.question || '', items: base.items }
  const options = Array.isArray(first.options) ? first.options.map(contentText).filter(Boolean) : []
  return {
    question: first.content1 || existing.question || '',
    items: options.length
      ? options.map((text) => ({ id: createId('item'), text }))
      : base.items,
  }
}

function formFromExisting(existing) {
  const base = emptyForm()
  if (!existing) return base
  const ordering = orderingFromExisting(existing, base)
  return {
    ...base,
    ...existing,
    variations: Array.isArray(existing.variations)
      ? existing.variations.map(normalizeVariation)
      : base.variations,
    items: ordering.items,
    question: ordering.question,
    hints: existing.hints || base.hints,
    questions: questionsFromExisting(existing, base),
    ...spotFromExisting(existing),
    characterImage: existing.characterImage
      || (Array.isArray(existing.variations) && existing.variations[0]
        ? readVariation(existing.variations[0]).content1
        : '')
      || '',
    characterName: existing.characterName
      || (Array.isArray(existing.variations) && existing.variations[0]
        ? readVariation(existing.variations[0]).answer
        : '')
      || '',
  }
}

export function ChallengeFormPage() {
  const { challengeId } = useParams()
  const isEdit = Boolean(challengeId)
  const navigate = useNavigate()
  const { categories, games, seasons, challenges, addChallenge, updateChallenge, deleteChallenge, isResourceLoading, isLoaded } = useContent()
  const existing = challenges.find((item) => item.id === challengeId)
  const [form, setForm] = useState(() => formFromExisting(existing))
  const [remote, setRemote] = useState(null)
  const [remoteFailed, setRemoteFailed] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [saving, persist] = usePersist()
  const seededFor = useRef(existing ? challengeId : null)

  useEffect(() => {
    seededFor.current = null
    setRemote(null)
    setRemoteFailed(false)
    if (existing) {
      seededFor.current = challengeId
      setForm(formFromExisting(existing))
    } else if (!isEdit) {
      setForm(emptyForm())
    }
  }, [challengeId]) // eslint-disable-line react-hooks/exhaustive-deps -- reseed only on route id change

  useEffect(() => {
    if (!isEdit || seededFor.current === challengeId) return undefined
    if (existing) {
      seededFor.current = challengeId
      setForm(formFromExisting(existing))
      return undefined
    }
    let cancelled = false
    setRemoteFailed(false)
    challengesApi.get(challengeId)
      .then((item) => {
        if (cancelled || !item) {
          if (!cancelled) setRemoteFailed(true)
          return
        }
        if (seededFor.current === challengeId) return
        seededFor.current = challengeId
        setRemote(item)
        setForm(formFromExisting(item))
      })
      .catch(() => {
        if (!cancelled) setRemoteFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [challengeId, existing, isEdit])

  const selectedGame = games.find((game) => game.id === form.gameId)
  const layout = layoutForGame(selectedGame?.name)
  const filteredGames = games.filter((game) => !form.categoryId || game.categoryId === form.categoryId)

  const canSave = useMemo(() => form.categoryId && form.gameId, [form])

  const challengesLoading = isResourceLoading('challenges', challenges)
  const record = existing || remote
  if (isEdit && !record && (challengesLoading || !remoteFailed)) return <FormShimmer />
  if (isEdit && !record && (isLoaded('challenges') || remoteFailed)) return <Navigate to={paths.challenges} replace />
  if (isEdit && !record) return <FormShimmer />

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
