import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SelectField } from '@/components/ui/Fields'
import { PillGroup } from '@/components/ui/PillGroup'
import { Toggle } from '@/components/ui/Toggle'
import { Modal } from '@/components/ui/Modal'
import { ContextBar } from '@/components/ui/ContextBar'
import { usePageHeader } from '@/components/layout/pageHeader'
import { ChallengeBody, emptyVariation } from '@/features/challenges/components/ChallengeBody'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { createId } from '@/features/content/data/store'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { challengesApi } from '@/services/admin'
import { challengePayload, contentText, normalizeVariation as readVariation } from '../challengePayload'
import {
  CHALLENGE_TYPES,
  defaultsForChallengeType,
  inferChallengeType,
  layoutForChallengeType,
} from '../challengeTypes'

function emptyForm(seed = {}) {
  return {
    categoryId: seed.categoryId || '',
    gameId: seed.gameId || '',
    challengeType: seed.challengeType || '',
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
    bannedWords: '',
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

function firstExistingVariation(existing) {
  return Array.isArray(existing.variations) && existing.variations[0]
    ? existing.variations[0]
    : null
}

function qrFromExisting(existing) {
  const first = firstExistingVariation(existing)
  const row = first ? readVariation(first) : null
  return {
    qrMode: existing.qrMode || row?.content1Type || 'Text',
    qrPrompt: existing.qrPrompt || row?.content1 || '',
    qrAnswer: existing.qrAnswer || row?.answer || '',
  }
}

function nowordsFromExisting(existing) {
  const first = firstExistingVariation(existing)
  const row = first ? readVariation(first) : null
  return {
    title: contentText(existing.title) || row?.content1 || '',
    answer: contentText(existing.answer) || row?.answer || '',
    noWordsType: existing.noWordsType || first?.noWordsType || 'Movie',
    bannedWords: contentText(existing.bannedWords || first?.bannedWords || ''),
  }
}

function hintsFromExisting(existing, base) {
  const first = firstExistingVariation(existing)
  const row = first ? readVariation(first) : null
  const source = Array.isArray(existing.hints) && existing.hints.some((hint) => contentText(typeof hint === 'string' ? hint : hint?.text))
    ? existing.hints
    : Array.isArray(first?.hints) ? first.hints : null
  const hints = source
    ? base.hints.map((rowHint, index) => {
        const src = source[index]
        if (src == null) return rowHint
        if (typeof src === 'string') return { ...rowHint, text: contentText(src) }
        return {
          ...rowHint,
          text: contentText(src.text),
          pts: src.pts != null ? src.pts : rowHint.pts,
        }
      })
    : base.hints
  const titleFromVariation = row?.content1 && row.content1 !== 'Guess the player' ? row.content1 : ''
  return {
    title: contentText(existing.title) || titleFromVariation || '',
    answer: contentText(existing.answer) || row?.answer || '',
    hints,
  }
}

function formFromExisting(existing, seed = {}, gameName = '') {
  const base = emptyForm(seed)
  if (!existing) return base
  const challengeType = inferChallengeType(existing, gameName) || seed.challengeType || ''
  const layout = challengeType ? layoutForChallengeType(challengeType) : ''
  const ordering = orderingFromExisting(existing, base)
  const layoutFields = layout === 'qr'
    ? qrFromExisting(existing)
    : layout === 'nowords'
      ? nowordsFromExisting(existing)
      : layout === 'hints'
        ? hintsFromExisting(existing, base)
        : {}
  const lockedAnswerType = challengeType === 'Image Challenge'
    ? 'Image'
    : challengeType === 'Video Challenge'
      ? 'Video'
      : ''
  const lockedContentType = challengeType === 'Image Challenge'
    ? 'Image'
    : challengeType === 'Video Challenge'
      ? 'Video'
      : challengeType === 'Audio Challenge'
        ? 'Audio'
        : ''
  return {
    ...base,
    ...existing,
    categoryId: String(existing.categoryId || seed.categoryId || ''),
    gameId: String(existing.gameId || seed.gameId || ''),
    challengeType,
    variations: Array.isArray(existing.variations)
      ? existing.variations.map((item) => {
          const row = normalizeVariation(item)
          return {
            ...row,
            ...(lockedContentType ? { content1Type: lockedContentType } : {}),
            ...(lockedAnswerType ? { answerType: lockedAnswerType } : {}),
          }
        })
      : base.variations,
    items: ordering.items,
    question: ordering.question,
    hints: layout === 'hints' ? layoutFields.hints : (existing.hints || base.hints),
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
    ...layoutFields,
  }
}

export function ChallengeFormPage() {
  const { challengeId } = useParams()
  const isEdit = Boolean(challengeId)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { categories, games, seasons, challenges, addChallenge, updateChallenge, deleteChallenge, isResourceLoading, isLoaded } = useContent()

  const queryGameId = searchParams.get('game') || ''
  const queryCategoryId = searchParams.get('category') || ''
  const existing = challenges.find((item) => item.id === challengeId)

  const seed = useMemo(() => ({
    gameId: queryGameId,
    categoryId: queryCategoryId,
  }), [queryCategoryId, queryGameId])

  function gameNameFor(record) {
    if (!record) return ''
    return games.find((item) => String(item.id) === String(record.gameId))?.name || ''
  }

  const [form, setForm] = useState(() => formFromExisting(existing, seed, gameNameFor(existing)))
  const [remote, setRemote] = useState(null)
  const [remoteFailed, setRemoteFailed] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [savePromptOpen, setSavePromptOpen] = useState(false)
  const [validationError, setValidationError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, persist] = usePersist()
  const seededFor = useRef(existing ? challengeId : null)
  const savedSnapshot = useRef(JSON.stringify(formFromExisting(existing, seed, gameNameFor(existing))))

  useEffect(() => {
    seededFor.current = null
    setRemote(null)
    setRemoteFailed(false)
    if (existing) {
      seededFor.current = challengeId
      const next = formFromExisting(existing, seed, gameNameFor(existing))
      setForm(next)
      savedSnapshot.current = JSON.stringify(next)
      setDirty(false)
    } else if (!isEdit) {
      const next = emptyForm(seed)
      setForm(next)
      savedSnapshot.current = JSON.stringify(next)
      setDirty(false)
    }
  }, [challengeId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isEdit) return
    if (!queryGameId && !queryCategoryId) return
    setForm((prev) => {
      const next = {
        ...prev,
        gameId: queryGameId || prev.gameId,
        categoryId: queryCategoryId || prev.categoryId,
      }
      if (!queryCategoryId && queryGameId) {
        const game = games.find((item) => String(item.id) === String(queryGameId))
        if (game?.categoryId) next.categoryId = String(game.categoryId)
      }
      return next
    })
  }, [games, isEdit, queryCategoryId, queryGameId])

  useEffect(() => {
    if (!isEdit || seededFor.current === challengeId) return undefined
    if (existing) {
      seededFor.current = challengeId
      const next = formFromExisting(existing, seed, gameNameFor(existing))
      setForm(next)
      savedSnapshot.current = JSON.stringify(next)
      setDirty(false)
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
        const next = formFromExisting(item, seed, gameNameFor(item))
        setForm(next)
        savedSnapshot.current = JSON.stringify(next)
        setDirty(false)
      })
      .catch(() => {
        if (!cancelled) setRemoteFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [challengeId, existing, isEdit, seed, games])

  const selectedGame = games.find((game) => String(game.id) === String(form.gameId))
  const selectedCategory = categories.find((category) => String(category.id) === String(form.categoryId))
  const layout = form.challengeType ? layoutForChallengeType(form.challengeType) : ''
  const lockedContext = Boolean(queryGameId || (isEdit && form.gameId))
  const listPath = form.gameId
    ? `${paths.challenges}?game=${form.gameId}${form.categoryId ? `&category=${form.categoryId}` : ''}`
    : paths.challenges

  const canSave = useMemo(
    () => form.categoryId && form.gameId && form.challengeType,
    [form.categoryId, form.challengeType, form.gameId],
  )
  const challengesLoading = isResourceLoading('challenges', challenges)
  const record = existing || remote

  usePageHeader({
    title: isEdit ? 'Edit Challenge' : 'Add Challenge',
    backTo: listPath,
  })

  if (isEdit && !record && (challengesLoading || !remoteFailed)) return <FormShimmer />
  if (isEdit && !record && (isLoaded('challenges') || remoteFailed)) return <Navigate to={listPath} replace />
  if (isEdit && !record) return <FormShimmer />
  if (!isEdit && !form.gameId && isLoaded('games')) {
    return <Navigate to={paths.categories} replace />
  }

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }

  function selectChallengeType(challengeType) {
    const defaults = defaultsForChallengeType(challengeType)
    update({
      challengeType,
      ...defaults,
    })
  }

  function buildPayload() {
    return challengePayload({ ...form, challengeType: form.challengeType }, layout || 'variations')
  }

  async function persistChallenge({ stay = false, successMessage } = {}) {
    if (!canSave || saving) return false
    let payload
    try {
      payload = buildPayload()
      setValidationError('')
    } catch (error) {
      setValidationError(error.message)
      return false
    }
    const ok = await persist(
      () => (isEdit ? updateChallenge(challengeId, payload) : addChallenge(payload)),
      () => {
        savedSnapshot.current = JSON.stringify(form)
        setDirty(false)
        if (!stay) navigate(listPath)
      },
      { successMessage: successMessage || (isEdit ? 'Challenge updated' : 'Challenge saved') },
    )
    return ok
  }

  async function handleSave(event) {
    event.preventDefault()
    await persistChallenge({ stay: true, successMessage: 'Challenge saved' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    await persistChallenge({
      stay: false,
      successMessage: isEdit ? 'Challenge submitted' : 'Challenge submitted',
    })
  }

  function resetForAnother() {
    const next = {
      ...emptyForm({
        categoryId: form.categoryId,
        gameId: form.gameId,
        challengeType: form.challengeType,
      }),
      ...defaultsForChallengeType(form.challengeType),
      challengeType: form.challengeType,
    }
    setForm(next)
    savedSnapshot.current = JSON.stringify(next)
    setDirty(false)
    setValidationError('')
    setSavePromptOpen(false)
  }

  function addMoreContent() {
    if (!layout) return
    if (layout === 'variations' || !['qr', 'ordering', 'character', 'spot', 'hints', 'nowords', 'questions'].includes(layout)) {
      update({ variations: [...(form.variations || []), emptyVariation()] })
      return
    }
    if (layout === 'questions') {
      update({ questions: [...form.questions, { id: createId('q'), prompt: '', answer: '' }] })
      return
    }
    if (layout === 'ordering') {
      update({ items: [...form.items, { id: createId('item'), text: '' }] })
      return
    }
    if (dirty) {
      setSavePromptOpen(true)
      return
    }
    resetForAnother()
  }

  function handleAddMoreClick() {
    if (!form.challengeType) {
      setValidationError('Select a challenge type first.')
      return
    }
    if (dirty && ['spot', 'hints', 'character', 'qr', 'nowords'].includes(layout)) {
      setSavePromptOpen(true)
      return
    }
    addMoreContent()
  }

  async function saveThenAddMore() {
    const ok = await persistChallenge({ stay: true, successMessage: 'Challenge saved' })
    if (ok) resetForAnother()
  }

  return (
    <form className="challenge-form" onSubmit={handleSubmit}>
      <ContextBar
        items={[
          selectedCategory ? { eyebrow: 'Category', label: selectedCategory.name } : null,
          selectedGame ? { eyebrow: 'Game', label: selectedGame.name } : null,
        ].filter(Boolean)}
      />

      <section className="challenge-details">
        <h3>Challenge Details</h3>
        <div className="challenge-details-grid">
          {!lockedContext ? (
            <>
              <SelectField value={form.categoryId} onChange={(event) => update({ categoryId: event.target.value, gameId: '' })}>
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </SelectField>
              <SelectField value={form.gameId} onChange={(event) => update({ gameId: event.target.value })}>
                <option value="">Select game</option>
                {games
                  .filter((game) => !form.categoryId || String(game.categoryId) === String(form.categoryId))
                  .map((game) => (
                    <option key={game.id} value={game.id}>{game.name}</option>
                  ))}
              </SelectField>
            </>
          ) : null}

          <div className="full-row">
            <label className="field-label">Challenge type</label>
            <SelectField
              value={form.challengeType}
              onChange={(event) => selectChallengeType(event.target.value)}
            >
              <option value="">Select challenge type</option>
              {CHALLENGE_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </SelectField>
            <p className="field-hint">
              Pick the challenge type first. The form below matches what players see in the app for that type.
            </p>
          </div>

          {form.challengeType && layout !== 'hints' ? (
            <div>
              <label className="field-label">Difficulty Level</label>
              <PillGroup options={['200', '400', '600']} value={form.difficulty} onChange={(difficulty) => update({ difficulty })} />
            </div>
          ) : null}

          {form.challengeType ? (
            <div className={layout === 'hints' ? 'full-row' : ''}>
              <label className="field-label">Season</label>
              <SelectField value={form.seasonId} onChange={(event) => update({ seasonId: event.target.value })}>
                <option value="">Select Season (optional)</option>
                {seasons.map((season) => (
                  <option key={season.id} value={season.id}>{season.name}</option>
                ))}
              </SelectField>
            </div>
          ) : null}
        </div>
      </section>

      {form.challengeType ? (
        <ChallengeBody layout={layout} form={form} update={update} challengeType={form.challengeType} />
      ) : (
        <section className="challenge-type-empty">
          <p>Select a challenge type to open the matching form (Spot the Differences, True or False, Ordering, and more).</p>
        </section>
      )}
      {validationError ? <p role="alert" className="form-error">{validationError}</p> : null}

      <div className="challenge-actions-bar">
        <Button type="button" variant="ghost" onClick={handleAddMoreClick}>
          <Plus size={16} /> Add More
        </Button>
        <div className="challenge-actions-meta">
          <span className="field-label">Status</span>
          <Toggle checked={form.active} onChange={(active) => update({ active })} label="Active" />
          <div className="form-actions">
            {isEdit ? (
              <Button variant="danger-ghost" type="button" onClick={() => setDeleteOpen(true)}>
                Delete
              </Button>
            ) : null}
            <Button variant="ghost" type="button" onClick={() => navigate(listPath)}>
              Cancel
            </Button>
            <Button type="button" variant="ghost" loading={saving} disabled={!canSave} onClick={handleSave}>
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button type="submit" loading={saving} disabled={!canSave}>
              {saving ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </div>
      </div>

      <Modal open={savePromptOpen} onClose={() => setSavePromptOpen(false)} className="confirm-modal">
        <h3>Did you want to save it?</h3>
        <p className="modal-copy">
          You have unsaved challenge changes. Save this one before adding another, or discard and continue.
        </p>
        <div className="form-actions">
          <Button variant="ghost" type="button" onClick={() => setSavePromptOpen(false)}>
            Cancel
          </Button>
          <Button variant="ghost" type="button" onClick={resetForAnother}>
            Discard
          </Button>
          <Button type="button" loading={saving} onClick={saveThenAddMore}>
            Save & add more
          </Button>
        </div>
      </Modal>

      <DeleteGameModal
        open={deleteOpen}
        gameName={form.title || 'this challenge'}
        title="Delete Challenge?"
        message={`This will permanently delete '${form.title || 'this challenge'}'. This action cannot be undone.`}
        confirmLabel="Delete Challenge"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          deleteChallenge(challengeId)
          navigate(listPath)
        }}
      />
    </form>
  )
}
