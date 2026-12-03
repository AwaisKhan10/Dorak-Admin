import { EmptyState } from '@/components/ui/EmptyState'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Pencil, Plus, Target, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { SelectField, TextField, Option } from '@/components/ui/Fields'
import { Modal } from '@/components/ui/Modal'
import { ContextBar } from '@/components/ui/ContextBar'
import { usePageHeader } from '@/components/layout/pageHeader'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { useContent } from '@/features/content/context/ContentContext'
import { paths } from '@/app/router/paths'
import { TableShimmer } from '@/components/ui/Shimmer'
import { getToast } from '@/components/ui/Toast'
import { CHALLENGE_TYPES, inferChallengeType } from '../challengeTypes'

const MAX_CHALLENGES_PER_GAME = 6

function typeOfChallenge(item, gameName = '') {
  return item.challengeType
    || item.gameType
    || item.typeName
    || inferChallengeType(item, gameName)
    || item.title
    || 'Challenge'
}

function typeDifficultyKey(type, difficulty) {
  return `${String(type || '').trim().toLowerCase()}::${String(difficulty || '').trim().toLowerCase()}`
}

export function ChallengesPage() {
  const { challenges, categories, games, updateChallenge, deleteChallenge, isResourceLoading } = useContent()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const scopedGameId = searchParams.get('game') || ''
  const scopedCategoryId = searchParams.get('category') || ''

  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(null)
  const [addType, setAddType] = useState('')
  const [addDifficulty, setAddDifficulty] = useState('200')
  const [editDifficulty, setEditDifficulty] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [confirm, setConfirm] = useState(null)

  const gameById = useMemo(() => new Map(games.map((row) => [String(row.id), row])), [games])
  const categoryById = useMemo(() => new Map(categories.map((row) => [String(row.id), row])), [categories])

  const scopedGame = scopedGameId ? gameById.get(String(scopedGameId)) : null
  const scopedCategory = scopedCategoryId
    ? categoryById.get(String(scopedCategoryId))
    : scopedGame
      ? categoryById.get(String(scopedGame.categoryId))
      : null
  const isScoped = Boolean(scopedGameId)
  const gamesBack = scopedCategory?.id || scopedGame?.categoryId
    ? `${paths.games}?category=${scopedCategory?.id || scopedGame.categoryId}`
    : paths.games

  usePageHeader({
    title: scopedGame ? scopedGame.name : 'Challenges',
    backTo: isScoped ? gamesBack : undefined,
  })

  const rows = useMemo(() => {
    return challenges
      .filter((item) => String(item.gameId) === String(scopedGameId))
      .map((item) => ({
        ...item,
        typeLabel: typeOfChallenge(item, scopedGame?.name),
        difficultyLabel: item.difficulty || '—',
      }))
  }, [challenges, scopedGame?.name, scopedGameId])

  function backToGames() {
    if (scopedCategory?.id || scopedGame?.categoryId) {
      navigate(`${paths.games}?category=${scopedCategory?.id || scopedGame.categoryId}`)
      return
    }
    navigate(paths.games)
  }

  function openAddDialog() {
    if (rows.length >= MAX_CHALLENGES_PER_GAME) {
      getToast().error(`Maximum ${MAX_CHALLENGES_PER_GAME} challenges allowed for this game.`)
      return
    }
    setAddType('')
    setAddDifficulty('200')
    setDialogError('')
    setAddOpen(true)
  }

  function openEditDifficulty(item) {
    setEditOpen(item)
    setEditDifficulty(String(item.difficulty || '200'))
    setDialogError('')
  }

  function validatePair(type, difficulty, exceptId = null) {
    const cleanType = String(type || '').trim()
    const cleanDifficulty = String(difficulty || '').trim()
    if (!cleanType) return 'Select a challenge type.'
    if (!cleanDifficulty) return 'Enter a difficulty.'
    const key = typeDifficultyKey(cleanType, cleanDifficulty)
    const duplicate = rows.some((item) => (
      String(item.id) !== String(exceptId)
      && typeDifficultyKey(item.typeLabel, item.difficultyLabel) === key
    ))
    if (duplicate) return 'Same challenge type with the same difficulty already exists.'
    return ''
  }

  function continueAdd() {
    if (rows.length >= MAX_CHALLENGES_PER_GAME) {
      setDialogError(`Maximum ${MAX_CHALLENGES_PER_GAME} challenges allowed for this game.`)
      return
    }
    const error = validatePair(addType, addDifficulty)
    if (error) {
      setDialogError(error)
      return
    }
    const params = new URLSearchParams({
      game: String(scopedGameId),
      type: addType,
      difficulty: String(addDifficulty).trim(),
    })
    const category = scopedCategory?.id || scopedGame?.categoryId
    if (category) params.set('category', String(category))
    setAddOpen(false)
    navigate(`${paths.addChallenge}?${params.toString()}`)
  }

  async function saveDifficulty() {
    if (!editOpen) return
    const error = validatePair(editOpen.typeLabel, editDifficulty, editOpen.id)
    if (error) {
      setDialogError(error)
      return
    }
    await updateChallenge(editOpen.id, { difficulty: String(editDifficulty).trim() })
    getToast().success('Difficulty updated')
    setEditOpen(null)
  }

  if (!isScoped) {
    return <Navigate to={paths.categories} replace />
  }

  if (isResourceLoading('challenges', challenges) && !challenges.length) {
    return <TableShimmer columns={3} rows={5} />
  }

  const atLimit = rows.length >= MAX_CHALLENGES_PER_GAME

  return (
    <div className="page">
      <ContextBar
        items={[
          scopedCategory ? { eyebrow: 'Category', label: scopedCategory.name } : null,
          scopedGame ? { eyebrow: 'Game', label: scopedGame.name } : { eyebrow: 'Game', label: 'Selected game' },
        ].filter(Boolean)}
        actions={(
          <>
            <Button variant="ghost" onClick={backToGames}>Back to games</Button>
            <Button onClick={openAddDialog} disabled={atLimit}>
              <Plus size={16} /> Add Challenge
            </Button>
          </>
        )}
      />

      <p className="field-hint">
        Up to {MAX_CHALLENGES_PER_GAME} challenges per game. Same type cannot share the same difficulty.
      </p>

      {!rows.length ? (
        <EmptyState
          icon={Target}
          title="No challenges for this game yet"
          description={`Add challenges for ${scopedGame?.name || 'this game'}.`}
          action={(
            <Button onClick={openAddDialog}>
              <Plus size={16} /> Add Challenge
            </Button>
          )}
        />
      ) : (
        <section className="table-card card">
          <table className="data-table">
            <thead>
              <tr>
                <th><Tx>Type of challenge</Tx></th>
                <th><Tx>Difficulty</Tx></th>
                <th><Tx>Actions</Tx></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.typeLabel}</strong></td>
                  <td>{item.difficultyLabel}</td>
                  <td>
                    <div className="icon-row">
                      <button
                        type="button"
                        className="icon-btn ghost"
                        onClick={() => openEditDifficulty(item)}
                        aria-label="Change difficulty"
                        title="Change difficulty"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn ghost danger-icon"
                        onClick={() => setConfirm(item)}
                        aria-label="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} className="form-modal">
        <h2>Add Challenge</h2>
        <p className="modal-copy">
          Pick the challenge type and difficulty first. You can add up to {MAX_CHALLENGES_PER_GAME} challenges
          ({rows.length}/{MAX_CHALLENGES_PER_GAME} used).
        </p>

        <div className="added-challenges-box">
          <p className="field-label" style={{ marginBottom: 8 }}>
            Already added for {scopedGame?.name || 'this game'}
          </p>
          {rows.length ? (
            <ul className="added-challenges-list">
              {rows.map((item) => (
                <li key={item.id}>
                  <strong>{item.typeLabel}</strong>
                  <span>{item.difficultyLabel}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="field-hint" style={{ margin: 0 }}>No challenges added yet.</p>
          )}
        </div>

        <Label>Type of challenge</Label>
        <SelectField value={addType} onChange={(event) => { setAddType(event.target.value); setDialogError('') }}>
          <Option value="">Select challenge type</Option>
          {CHALLENGE_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </SelectField>
        <Label>Difficulty</Label>
        <TextField
          placeholder="e.g. 200, 400, 600 or custom"
          value={addDifficulty}
          onChange={(event) => { setAddDifficulty(event.target.value); setDialogError('') }}
        />
        <div className="pill-group" style={{ marginTop: 8 }}>
          {['200', '400', '600'].map((value) => (
            <button
              key={value}
              type="button"
              className={String(addDifficulty) === value ? 'choice-pill is-on' : 'choice-pill'}
              onClick={() => { setAddDifficulty(value); setDialogError('') }}
            >
              {value}
            </button>
          ))}
        </div>
        {dialogError ? <p role="alert" className="form-error">{dialogError}</p> : null}
        <div className="form-actions" style={{ marginTop: 16 }}>
          <Button variant="ghost" type="button" onClick={() => setAddOpen(false)}>Cancel</Button>
          <Button type="button" onClick={continueAdd}>Continue</Button>
        </div>
        <button type="button" className="modal-x" onClick={() => setAddOpen(false)} aria-label="Close">×</button>
      </Modal>

      <Modal open={Boolean(editOpen)} onClose={() => setEditOpen(null)} className="form-modal">
        <h2>Change difficulty</h2>
        <p className="modal-copy">
          {editOpen ? `${editOpen.typeLabel} — pick a difficulty that is not already used for this type.` : ''}
        </p>
        <Label>Difficulty</Label>
        <TextField
          placeholder="e.g. 200, 400, 600 or custom"
          value={editDifficulty}
          onChange={(event) => { setEditDifficulty(event.target.value); setDialogError('') }}
        />
        <div className="pill-group" style={{ marginTop: 8 }}>
          {['200', '400', '600'].map((value) => (
            <button
              key={value}
              type="button"
              className={String(editDifficulty) === value ? 'choice-pill is-on' : 'choice-pill'}
              onClick={() => { setEditDifficulty(value); setDialogError('') }}
            >
              {value}
            </button>
          ))}
        </div>
        {dialogError ? <p role="alert" className="form-error">{dialogError}</p> : null}
        <div className="form-actions" style={{ marginTop: 16 }}>
          <Button variant="ghost" type="button" onClick={() => setEditOpen(null)}>Cancel</Button>
          <Button type="button" onClick={saveDifficulty}>Save</Button>
        </div>
        <button type="button" className="modal-x" onClick={() => setEditOpen(null)} aria-label="Close">×</button>
      </Modal>

      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.typeLabel || confirm?.title}
        title="Delete Challenge?"
        message={`This will permanently delete '${confirm?.typeLabel || confirm?.title || 'this challenge'}'.`}
        confirmLabel="Delete Challenge"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteChallenge(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
  )
}
