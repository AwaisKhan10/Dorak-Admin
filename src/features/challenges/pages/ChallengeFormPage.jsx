import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import { ContextBar } from '@/components/ui/ContextBar'
import { usePageHeader } from '@/components/layout/pageHeader'
import {
  ChallengeBody,
  emptyCharacterItem,
  emptyHintsRound,
  emptyNowordsItem,
  emptyOrderingRound,
  emptyQrItem,
  emptyQuestionItem,
  emptySpotItem,
  emptyVariation,
  seedVariation,
} from '@/features/challenges/components/ChallengeBody'
import { Modal } from '@/components/ui/Modal'
import { Label } from '@/components/ui/Label'
import { Tx } from '@/components/ui/Tx'
import { useLocale } from '@/i18n/locale'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { createId } from '@/features/content/data/store'
import { FormShimmer } from '@/components/ui/Shimmer'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { challengesApi } from '@/services/admin'
import { challengePayload, contentText, normalizeVariation as readVariation } from '../challengePayload'
import {
  defaultsForChallengeType,
  inferChallengeType,
  layoutForChallengeType,
} from '../challengeTypes'

function emptyForm(seed = {}) {
  const challengeType = seed.challengeType || ''
  const typeDefaults = challengeType ? defaultsForChallengeType(challengeType) : {}
  return {
    categoryId: seed.categoryId || '',
    gameId: seed.gameId || '',
    seasonId: '',
    active: true,
    variations: [emptyVariation()],
    qrMode: 'Text',
    qrPrompt: '',
    qrAnswer: '',
    qrItems: [emptyQrItem({ name: 'Question 1' })],
    question: '',
    items: emptyOrderingRound().items,
    orderingRounds: [emptyOrderingRound({ name: 'Question 1' })],
    characterImage: null,
    characterName: '',
    characterItems: [emptyCharacterItem({ name: 'Question 1' })],
    spotImage1: '',
    spotImage2: '',
    spotAnswer1: '',
    spotAnswer2: '',
    spotNote: '',
    spotItems: [emptySpotItem({ name: 'Question 1' })],
    answer: '',
    hints: emptyHintsRound().hints,
    hintRounds: [emptyHintsRound({ name: 'Question 1' })],
    noWordsType: 'Movie',
    bannedWords: '',
    nowordsItems: [emptyNowordsItem({ name: 'Question 1' })],
    title: '',
    questions: [
      emptyQuestionItem({ name: 'Question 1' }),
      emptyQuestionItem({ name: 'Question 2' }),
      emptyQuestionItem({ name: 'Question 3' }),
    ],
    ...typeDefaults,
    challengeType,
    difficulty: seed.difficulty || typeDefaults.difficulty || '200',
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
    name: contentText(item.name || editable.name || ''),
    active: item.active !== false,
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
    return listed.map((item, index) => emptyQuestionItem({
      id: item.id || createId('q'),
      name: contentText(item.name) || `Question ${index + 1}`,
      active: item.active !== false,
      prompt: contentText(item.prompt),
      answer: contentText(item.answer),
    }))
  }
  const fromVariations = Array.isArray(existing.variations)
    ? existing.variations
        .map((item, index) => {
          const row = readVariation(item)
          return emptyQuestionItem({
            id: item.id || createId('q'),
            name: contentText(item.name || row.name) || `Question ${index + 1}`,
            active: item.active !== false,
            prompt: row.content1,
            answer: row.answer,
          })
        })
        .filter((item) => item.prompt || item.answer)
    : []
  return fromVariations.length ? fromVariations : base.questions
}

function spotFromExisting(existing) {
  const listed = Array.isArray(existing.variations) && existing.variations.length
    ? existing.variations.map((row, index) => {
        const first = readVariation(row)
        return emptySpotItem({
          id: row.id || createId('spot'),
          name: contentText(row.name || first.name) || `Question ${index + 1}`,
          active: row.active !== false,
          open: true,
          spotImage1: first.content1 || '',
          spotImage2: first.content2 || '',
          spotAnswer1: first.answer || '',
          spotAnswer2: first.answerSecondary || '',
          spotNote: first.answerNote || '',
        })
      })
    : null
  if (listed?.length) {
    const first = listed[0]
    return {
      spotItems: listed,
      spotImage1: first.spotImage1,
      spotImage2: first.spotImage2,
      spotAnswer1: first.spotAnswer1,
      spotAnswer2: first.spotAnswer2,
      spotNote: first.spotNote,
    }
  }
  return {
    spotItems: [emptySpotItem({
      name: 'Question 1',
      spotImage1: existing.spotImage1 || '',
      spotImage2: existing.spotImage2 || '',
      spotAnswer1: existing.spotAnswer1 || '',
      spotAnswer2: existing.spotAnswer2 || '',
      spotNote: existing.spotNote || '',
    })],
    spotImage1: existing.spotImage1 || '',
    spotImage2: existing.spotImage2 || '',
    spotAnswer1: existing.spotAnswer1 || '',
    spotAnswer2: existing.spotAnswer2 || '',
    spotNote: existing.spotNote || '',
  }
}

function orderingFromExisting(existing, base) {
  const listed = Array.isArray(existing.variations) && existing.variations.length > 1
    ? existing.variations.map((row, index) => {
        const first = readVariation(row)
        const options = Array.isArray(row.options) ? row.options.map(contentText).filter(Boolean) : []
        return emptyOrderingRound({
          id: row.id || createId('ord'),
          name: contentText(row.name || first.name) || `Question ${index + 1}`,
          active: row.active !== false,
          question: first.content1 || '',
          items: options.length
            ? options.map((text) => ({ id: createId('item'), text }))
            : emptyOrderingRound().items,
        })
      })
    : null
  if (listed?.length) {
    return {
      orderingRounds: listed,
      question: listed[0].question,
      items: listed[0].items,
    }
  }
  if (Array.isArray(existing.items) && existing.items.some((item) => contentText(item.text))) {
    const round = emptyOrderingRound({
      question: existing.question || '',
      items: existing.items,
    })
    return { orderingRounds: [round], question: round.question, items: round.items }
  }
  const first = Array.isArray(existing.variations) && existing.variations[0]
    ? readVariation(existing.variations[0])
    : null
  if (!first) return { orderingRounds: base.orderingRounds, question: existing.question || '', items: base.items }
  const options = Array.isArray(first.options) ? first.options.map(contentText).filter(Boolean) : []
  const round = emptyOrderingRound({
    name: contentText(existing.variations[0]?.name) || 'Question 1',
    active: existing.variations[0]?.active !== false,
    question: first.content1 || existing.question || '',
    items: options.length
      ? options.map((text) => ({ id: createId('item'), text }))
      : base.items,
  })
  return { orderingRounds: [round], question: round.question, items: round.items }
}

function firstExistingVariation(existing) {
  return Array.isArray(existing.variations) && existing.variations[0]
    ? existing.variations[0]
    : null
}

function mapHints(source, fallback) {
  if (!source) return fallback
  return fallback.map((rowHint, index) => {
    const src = source[index]
    if (src == null) return rowHint
    if (typeof src === 'string') return { ...rowHint, text: contentText(src) }
    return {
      ...rowHint,
      text: contentText(src.text),
      pts: src.pts != null ? src.pts : rowHint.pts,
    }
  })
}

function qrFromExisting(existing) {
  const listed = Array.isArray(existing.variations) && existing.variations.length
    ? existing.variations.map((row, index) => {
        const parsed = readVariation(row)
        return emptyQrItem({
          id: row.id || createId('qr'),
          name: contentText(row.name || parsed.name) || `Question ${index + 1}`,
          active: row.active !== false,
          qrMode: parsed.content1Type || 'Text',
          qrPrompt: parsed.content1 || '',
          qrAnswer: parsed.answer || '',
        })
      })
    : null
  if (listed?.length) {
    return {
      qrItems: listed,
      qrMode: listed[0].qrMode,
      qrPrompt: listed[0].qrPrompt,
      qrAnswer: listed[0].qrAnswer,
    }
  }
  return {
    qrItems: [emptyQrItem({
      qrMode: existing.qrMode || 'Text',
      qrPrompt: existing.qrPrompt || '',
      qrAnswer: existing.qrAnswer || '',
    })],
    qrMode: existing.qrMode || 'Text',
    qrPrompt: existing.qrPrompt || '',
    qrAnswer: existing.qrAnswer || '',
  }
}

function nowordsFromExisting(existing) {
  const listed = Array.isArray(existing.variations) && existing.variations.length
    ? existing.variations.map((row, index) => {
        const parsed = readVariation(row)
        return emptyNowordsItem({
          id: row.id || createId('nw'),
          name: contentText(row.name || parsed.name) || `Question ${index + 1}`,
          active: row.active !== false,
          title: parsed.content1 || '',
          answer: parsed.answer || '',
          noWordsType: row.noWordsType || 'Movie',
          bannedWords: contentText(row.bannedWords || ''),
        })
      })
    : null
  if (listed?.length) {
    return {
      nowordsItems: listed,
      title: listed[0].title,
      answer: listed[0].answer,
      noWordsType: listed[0].noWordsType,
      bannedWords: listed[0].bannedWords,
    }
  }
  return {
    nowordsItems: [emptyNowordsItem({
      title: contentText(existing.title) || '',
      answer: contentText(existing.answer) || '',
      noWordsType: existing.noWordsType || 'Movie',
      bannedWords: contentText(existing.bannedWords || ''),
    })],
    title: contentText(existing.title) || '',
    answer: contentText(existing.answer) || '',
    noWordsType: existing.noWordsType || 'Movie',
    bannedWords: contentText(existing.bannedWords || ''),
  }
}

function hintsFromExisting(existing, base) {
  const listed = Array.isArray(existing.variations) && existing.variations.length
    ? existing.variations.map((row, index) => {
        const parsed = readVariation(row)
        return emptyHintsRound({
          id: row.id || createId('hint'),
          name: contentText(row.name || parsed.name) || `Question ${index + 1}`,
          active: row.active !== false,
          title: parsed.content1 && parsed.content1 !== 'Guess the player' ? parsed.content1 : '',
          answer: parsed.answer || '',
          hints: mapHints(row.hints, base.hints),
        })
      })
    : null
  if (listed?.length) {
    return {
      hintRounds: listed,
      title: listed[0].title,
      answer: listed[0].answer,
      hints: listed[0].hints,
    }
  }
  const first = firstExistingVariation(existing)
  const row = first ? readVariation(first) : null
  const source = Array.isArray(existing.hints) && existing.hints.some((hint) => contentText(typeof hint === 'string' ? hint : hint?.text))
    ? existing.hints
    : Array.isArray(first?.hints) ? first.hints : null
  const hints = mapHints(source, base.hints)
  const titleFromVariation = row?.content1 && row.content1 !== 'Guess the player' ? row.content1 : ''
  const round = emptyHintsRound({
    title: contentText(existing.title) || titleFromVariation || '',
    answer: contentText(existing.answer) || row?.answer || '',
    hints,
  })
  return {
    hintRounds: [round],
    title: round.title,
    answer: round.answer,
    hints: round.hints,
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
    orderingRounds: ordering.orderingRounds || base.orderingRounds,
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
    characterItems: Array.isArray(existing.variations) && existing.variations.length && layout === 'character'
      ? existing.variations.map((row, index) => {
          const parsed = readVariation(row)
          return emptyCharacterItem({
            id: row.id || createId('char'),
            name: contentText(row.name || parsed.name) || `Question ${index + 1}`,
            active: row.active !== false,
            characterImage: parsed.content1 || '',
            characterName: parsed.answer || '',
          })
        })
      : [emptyCharacterItem({
          characterImage: existing.characterImage || '',
          characterName: existing.characterName || '',
        })],
    ...layoutFields,
  }
}

export function ChallengeFormPage() {
  const { challengeId } = useParams()
  const isEdit = Boolean(challengeId)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { categories, games, challenges, addChallenge, updateChallenge, deleteChallenge, isResourceLoading, isLoaded } = useContent()

  const queryGameId = searchParams.get('game') || ''
  const queryCategoryId = searchParams.get('category') || ''
  const queryType = searchParams.get('type') || ''
  const queryDifficulty = searchParams.get('difficulty') || ''
  const existing = challenges.find((item) => item.id === challengeId)

  const seed = useMemo(() => ({
    gameId: queryGameId,
    categoryId: queryCategoryId,
    challengeType: queryType,
    difficulty: queryDifficulty || '200',
  }), [queryCategoryId, queryDifficulty, queryGameId, queryType])

  function gameNameFor(record) {
    if (!record) return ''
    return games.find((item) => String(item.id) === String(record.gameId))?.name || ''
  }

  const { t } = useLocale()
  const [form, setForm] = useState(() => formFromExisting(existing, seed, gameNameFor(existing)))
  const [remote, setRemote] = useState(null)
  const [remoteFailed, setRemoteFailed] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [addQuestionOpen, setAddQuestionOpen] = useState(false)
  const [pendingQuestionName, setPendingQuestionName] = useState('')
  const [questionNameError, setQuestionNameError] = useState('')
  const [validationError, setValidationError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [saving, persist] = usePersist()
  const seededFor = useRef(existing ? challengeId : null)
  const savedSnapshot = useRef(JSON.stringify(formFromExisting(existing, seed, gameNameFor(existing))))
  const questionNameRef = useRef(null)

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
    if (!queryGameId && !queryCategoryId && !queryType && !queryDifficulty) return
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
      if (queryType && queryType !== prev.challengeType) {
        Object.assign(next, defaultsForChallengeType(queryType), { challengeType: queryType })
      }
      if (queryDifficulty) next.difficulty = queryDifficulty
      return next
    })
  }, [games, isEdit, queryCategoryId, queryDifficulty, queryGameId, queryType])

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
  const canAddQuestions = Boolean(layout)
  const listPath = form.gameId
    ? `${paths.challenges}?game=${form.gameId}${form.categoryId ? `&category=${form.categoryId}` : ''}`
    : paths.challenges

  const canSave = useMemo(
    () => form.categoryId && form.gameId && form.challengeType,
    [form.categoryId, form.challengeType, form.gameId],
  )

  useEffect(() => {
    if (!addQuestionOpen) return undefined
    const timer = window.setTimeout(() => questionNameRef.current?.focus(), 40)
    return () => window.clearTimeout(timer)
  }, [addQuestionOpen])

  function closeAddQuestion() {
    setAddQuestionOpen(false)
    setPendingQuestionName('')
    setQuestionNameError('')
  }

  function confirmAddQuestion(event) {
    event?.preventDefault?.()
    const name = pendingQuestionName.trim()
    if (!name) {
      setQuestionNameError(t('Enter a question name'))
      questionNameRef.current?.focus()
      return
    }
    const seed = { name, active: true, open: true }
    if (layout === 'spot') {
      setForm((prev) => ({ ...prev, spotItems: [...(prev.spotItems || []), emptySpotItem(seed)] }))
    } else if (layout === 'qr') {
      setForm((prev) => ({ ...prev, qrItems: [...(prev.qrItems || []), emptyQrItem(seed)] }))
    } else if (layout === 'ordering') {
      setForm((prev) => ({ ...prev, orderingRounds: [...(prev.orderingRounds || []), emptyOrderingRound(seed)] }))
    } else if (layout === 'character') {
      setForm((prev) => ({ ...prev, characterItems: [...(prev.characterItems || []), emptyCharacterItem(seed)] }))
    } else if (layout === 'hints') {
      setForm((prev) => ({ ...prev, hintRounds: [...(prev.hintRounds || []), emptyHintsRound(seed)] }))
    } else if (layout === 'nowords') {
      setForm((prev) => ({
        ...prev,
        nowordsItems: [...(prev.nowordsItems || []), emptyNowordsItem({ ...seed, noWordsType: prev.noWordsType || 'Movie' })],
      }))
    } else if (layout === 'questions') {
      setForm((prev) => ({ ...prev, questions: [...(prev.questions || []), emptyQuestionItem(seed)] }))
    } else {
      const challengeType = form.challengeType || ''
      const next = seedVariation(form.variations || [], {
        name,
        hideModes: [
          'True or False',
          'Multiple Choice',
          'Situations',
          'Audio Challenge',
          'Video Challenge',
          'Image Challenge',
        ].includes(challengeType),
        lockContentType: challengeType === 'Image Challenge'
          ? 'Image'
          : challengeType === 'Video Challenge'
            ? 'Video'
            : challengeType === 'Audio Challenge'
              ? 'Audio'
              : '',
        lockAnswerType: challengeType === 'Image Challenge'
          ? 'Image'
          : challengeType === 'Video Challenge'
            ? 'Video'
            : '',
      })
      setForm((prev) => ({ ...prev, variations: [...(prev.variations || []), next] }))
    }
    setDirty(true)
    closeAddQuestion()
  }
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

  async function handleSubmit(event) {
    event.preventDefault()
    await persistChallenge({
      stay: false,
      successMessage: 'Saved successfully',
    })
  }

  function openAddQuestion() {
    setPendingQuestionName('')
    setQuestionNameError('')
    setAddQuestionOpen(true)
  }

  return (
    <>
      <form className="challenge-form" onSubmit={handleSubmit}>
        <ContextBar
          items={[
            selectedCategory ? { eyebrow: 'Category', label: selectedCategory.name } : null,
            selectedGame ? { eyebrow: 'Game', label: selectedGame.name } : null,
            form.challengeType ? { eyebrow: 'Challenge type', label: form.challengeType } : null,
            {
              eyebrow: 'Difficulty',
              label: String(form.difficulty || ''),
              control: (
                <div className="context-difficulty">
                  <input
                    className="context-difficulty-input"
                    value={form.difficulty || ''}
                    onChange={(event) => update({ difficulty: event.target.value })}
                    placeholder="200"
                    aria-label={t('Difficulty')}
                  />
                  <div className="context-difficulty-pills">
                    {['200', '400', '600'].map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={String(form.difficulty) === value ? 'choice-pill is-on' : 'choice-pill'}
                        onClick={() => update({ difficulty: value })}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                </div>
              ),
            },
          ].filter(Boolean)}
          actions={(
            <div className="challenge-top-actions">
              <span className="field-label">Status</span>
              <Toggle checked={form.active} onChange={(active) => update({ active })} label="Active" />
              {isEdit ? (
                <Button
                  variant="danger-ghost"
                  type="button"
                  className="challenge-delete-btn"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete
                </Button>
              ) : null}
              <Button
                variant="ghost"
                type="button"
                className="challenge-cancel-btn"
                onClick={() => navigate(listPath)}
              >
                Cancel
              </Button>
              {canAddQuestions ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="challenge-add-more-btn"
                  onClick={openAddQuestion}
                >
                  + Add More
                </Button>
              ) : null}
              <Button type="submit" loading={saving} disabled={!canSave}>
                {saving ? 'Submitting...' : 'Submit'}
              </Button>
            </div>
          )}
        />

        {form.challengeType ? (
          <ChallengeBody
            layout={layout}
            form={form}
            update={update}
            challengeType={form.challengeType}
          />
        ) : (
          <section className="challenge-type-empty">
            <p>Go back and pick a challenge type + difficulty first, then continue here.</p>
          </section>
        )}
        {validationError ? <p role="alert" className="form-error">{validationError}</p> : null}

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

      <Modal open={addQuestionOpen} onClose={closeAddQuestion} className="add-question-modal">
        <h2><Tx>Add question</Tx></h2>
        <p><Tx>Give this question a clear name so you can find it later.</Tx></p>
        <div className="add-question-form">
          <Label>Question name</Label>
          <input
            ref={questionNameRef}
            className="field cream-field"
            placeholder="e.g. Easy opener, Round 2…"
            value={pendingQuestionName}
            onChange={(event) => {
              setPendingQuestionName(event.target.value)
              if (questionNameError) setQuestionNameError('')
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                confirmAddQuestion(event)
              }
            }}
          />
          {questionNameError ? <p role="alert" className="form-error">{questionNameError}</p> : null}
          <div className="add-question-actions">
            <Button type="button" variant="ghost" onClick={closeAddQuestion}>Cancel</Button>
            <Button type="button" onClick={confirmAddQuestion}>Add More</Button>
          </div>
        </div>
        <button type="button" className="modal-x" onClick={closeAddQuestion} aria-label={t('Close')}>×</button>
      </Modal>
    </>
  )
}
