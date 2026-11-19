import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Dropzone } from '@/components/ui/Dropzone'
import { SelectField, TextArea, TextField } from '@/components/ui/Fields'
import { PillGroup } from '@/components/ui/PillGroup'
import { Toggle } from '@/components/ui/Toggle'
import { FormShimmer } from '@/components/ui/Shimmer'
import { usePageHeader } from '@/components/layout/pageHeader'
import { useContent } from '@/features/content/context/ContentContext'
import { CHALLENGE_TYPES } from '@/features/challenges/challengeTypes'
import { paths } from '@/app/router/paths'
import { usePersist } from '@/hooks/usePersist'
import { bodyFromSteps, mediaKind, stepsFromBody } from '../howToPlayUtils'

function emptyForm(seed = {}) {
  return {
    title: seed.title || '',
    gameId: seed.gameId || '',
    mediaType: seed.mediaType || 'Image',
    image: seed.image || null,
    video: seed.video || null,
    steps: seed.steps || ['', '', ''],
    visible: seed.visible !== false,
  }
}

export function HowToPlayFormPage() {
  const { topicId } = useParams()
  const isEdit = Boolean(topicId)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    games,
    topics,
    addTopic,
    updateTopic,
    updateGame,
    isResourceLoading,
    isLoaded,
  } = useContent()
  const [saving, persist] = usePersist()
  const [form, setForm] = useState(() => emptyForm({
    title: searchParams.get('title') || '',
    gameId: searchParams.get('game') || '',
  }))

  const existing = topics.find((item) => String(item.id) === String(topicId))
  const linkedGame = useMemo(() => {
    if (form.gameId) return games.find((game) => String(game.id) === String(form.gameId))
    if (existing?.gameId) return games.find((game) => String(game.id) === String(existing.gameId))
    if (form.title) {
      return games.find((game) => String(game.name).trim().toLowerCase() === String(form.title).trim().toLowerCase())
    }
    return null
  }, [existing, form.gameId, form.title, games])

  usePageHeader({
    title: isEdit ? (existing?.title || 'Edit How to Play') : 'Add How to Play',
    backTo: paths.howToPlay,
  })

  useEffect(() => {
    if (!isEdit) {
      const gameId = searchParams.get('game') || ''
      const title = searchParams.get('title') || ''
      const game = games.find((item) => String(item.id) === String(gameId))
      const matchedTopic = topics.find((topic) => {
        if (gameId && String(topic.gameId) === String(gameId)) return true
        const name = (title || game?.name || '').trim().toLowerCase()
        return name && String(topic.title || '').trim().toLowerCase() === name
      })
      if (matchedTopic) {
        navigate(paths.editHowToPlay(matchedTopic.id), { replace: true })
        return
      }
      setForm(emptyForm({
        title: title || game?.name || '',
        gameId: gameId || '',
        steps: stepsFromBody(game?.howToPlay || ''),
        image: game?.howToPlayImage || game?.image || null,
        video: game?.howToPlayVideo || null,
        mediaType: game?.howToPlayVideo ? 'Video' : 'Image',
      }))
      return
    }
    if (!existing) return
    setForm(emptyForm({
      title: existing.title || '',
      gameId: existing.gameId || '',
      mediaType: mediaKind(existing),
      image: existing.image || null,
      video: existing.video || null,
      steps: stepsFromBody(existing.body || ''),
      visible: existing.visible !== false,
    }))
  }, [existing, games, isEdit, navigate, searchParams, topics, topicId])

  if (isEdit && !existing && (isResourceLoading('topics', topics) || !isLoaded('topics'))) {
    return <FormShimmer />
  }
  if (isEdit && !existing && isLoaded('topics')) {
    return <Navigate to={paths.howToPlay} replace />
  }

  function update(patch) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  function updateStep(index, value) {
    update({
      steps: form.steps.map((step, stepIndex) => (stepIndex === index ? value : step)),
    })
  }

  function addStep() {
    update({ steps: [...form.steps, ''] })
  }

  function removeStep(index) {
    if (form.steps.length <= 1) {
      update({ steps: [''] })
      return
    }
    update({ steps: form.steps.filter((_, stepIndex) => stepIndex !== index) })
  }

  async function handleSave(event) {
    event.preventDefault()
    const title = form.title.trim() || linkedGame?.name || 'How to Play'
    const body = bodyFromSteps(form.steps)
    if (!body) return
    const payload = {
      title,
      body,
      image: form.mediaType === 'Image' ? form.image : null,
      video: form.mediaType === 'Video' ? form.video : null,
      visible: form.visible,
      gameId: form.gameId || linkedGame?.id || null,
      duration: existing?.duration || '2:14',
      uploaded: existing?.uploaded || 'Today',
    }

    await persist(
      async () => {
        if (isEdit) await updateTopic(topicId, payload)
        else await addTopic(payload)
        if (linkedGame?.id) {
          await updateGame(linkedGame.id, {
            howToPlay: body,
            howToPlayImage: payload.image,
            howToPlayVideo: payload.video,
          })
        }
      },
      () => navigate(paths.howToPlay),
      { successMessage: isEdit ? 'How to Play updated' : 'How to Play added' },
    )
  }

  const titleOptions = useMemo(() => {
    const names = new Set([
      ...CHALLENGE_TYPES,
      ...games.map((game) => game.name).filter(Boolean),
    ])
    return [...names].sort((a, b) => a.localeCompare(b))
  }, [games])

  return (
    <form className="challenge-form howto-form" onSubmit={handleSave}>
      <section className="challenge-details">
        <h3>Guide details</h3>
        <label className="field-label">Game / challenge type</label>
        {isEdit && linkedGame ? (
          <TextField value={form.title} readOnly />
        ) : (
          <>
            <SelectField
              value={titleOptions.includes(form.title) ? form.title : ''}
              onChange={(event) => {
                const title = event.target.value
                const game = games.find((item) => item.name === title)
                update({
                  title,
                  gameId: game ? String(game.id) : '',
                  steps: form.steps.some((step) => step.trim())
                    ? form.steps
                    : stepsFromBody(game?.howToPlay || ''),
                })
              }}
            >
              <option value="">Select challenge type</option>
              {titleOptions.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </SelectField>
            <label className="field-label">Or custom name</label>
            <TextField
              placeholder="New challenge name (if not in the list)"
              value={form.title}
              onChange={(event) => update({ title: event.target.value, gameId: '' })}
            />
          </>
        )}
        <p className="field-hint">
          This is what players open in the app How to Play section — same concept as the Audio Challenge screen.
        </p>
      </section>

      <section className="form-block white-card">
        <h3>Media</h3>
        <p className="field-hint">Upload the image or video shown at the top of the How to Play screen.</p>
        <label className="field-label">Media type</label>
        <PillGroup
          options={['Image', 'Video']}
          value={form.mediaType}
          onChange={(mediaType) => update({ mediaType })}
        />
        {form.mediaType === 'Image' ? (
          <Dropzone
            accept="image/*"
            label="+ Drop image here or browse media library"
            value={form.image}
            onChange={(image) => update({ image })}
          />
        ) : (
          <Dropzone
            accept="video/*"
            label="+ Drop video here or browse media library"
            value={form.video}
            onChange={(video) => update({ video })}
          />
        )}
      </section>

      <section className="form-block white-card">
        <div className="section-head">
          <h3>How to play</h3>
          <button type="button" className="text-link" onClick={addStep}>
            + Add step
          </button>
        </div>
        <p className="field-hint">Numbered steps shown in the app under “How to play”.</p>
        <div className="howto-steps">
          {form.steps.map((step, index) => (
            <div key={`step-${index}`} className="howto-step-row">
              <span className="order-badge">{index + 1}</span>
              <TextArea
                className="cream-field"
                rows={2}
                placeholder={index === 0 ? 'Listen to the audio clip.' : 'Write this step…'}
                value={step}
                onChange={(event) => updateStep(index, event.target.value)}
              />
              <button
                type="button"
                className="icon-btn ghost danger-icon"
                onClick={() => removeStep(index)}
                aria-label={`Remove step ${index + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="challenge-actions-bar">
        <Toggle
          checked={form.visible}
          onChange={(visible) => update({ visible })}
          label="Visible in app"
        />
        <div className="form-actions">
          <Button type="button" variant="ghost" onClick={() => navigate(paths.howToPlay)}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} disabled={!bodyFromSteps(form.steps)}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>
    </form>
  )
}
