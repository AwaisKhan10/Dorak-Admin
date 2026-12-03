import { useRef, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { Button } from '@/components/ui/Button'
import { useContent } from '@/features/content/context/ContentContext'
import { challengesApi, gamesApi } from '@/services/admin'
import { challengePayload, isPlayable as playable } from '../challengePayload'
import samples from './media-challenge-samples.json'

function findGame(games, name) {
  return games.find((item) => String(item.name || '').trim().toLowerCase() === name.toLowerCase())
}

function hasAnswerMedia(challenge) {
  const variation = Array.isArray(challenge?.variations) ? challenge.variations[0] : null
  if (!variation) return false
  const type = String(variation.answerType || variation.answerData?.type || '').toLowerCase()
  const value = String(
    variation.answer
      || variation.answerData?.value
      || (type.includes('image') || type.includes('video') ? variation.answerData?.text : '')
      || '',
  ).trim()
  return (type.includes('image') || type.includes('video')) && /^https?:\/\//i.test(value)
}

export function MediaSamplesCard() {
  const { games, ensureResources } = useContent()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const running = useRef(false)

  const imageGame = findGame(games, 'Image Challenge')
  const videoGame = findGame(games, 'Video Challenge')
  const spotGame = findGame(games, 'Spot the Differences')
  if (!imageGame && !videoGame && !spotGame) return null

  async function upsertChallenge(game, raw, layout = 'variations') {
    const existing = await challengesApi.list()
    const matches = existing.filter(
      (item) => String(item.gameId) === String(game.id) && item.title === raw.title,
    )
    if (matches.length > 1) {
      throw new Error(`Duplicate challenges already exist for "${raw.title}". Resolve them before retrying.`)
    }
    const match = matches[0]
    if (match && playable(match) && hasAnswerMedia(match)) return 'kept'
    const form = {
      ...raw,
      gameId: game.id,
      categoryId: game.categoryId,
      challengeType: raw.challengeType,
      active: true,
    }
    const payload = challengePayload(form, layout)
    if (match) {
      await challengesApi.update(match.id, payload)
      return 'updated'
    }
    await challengesApi.create(payload)
    return 'created'
  }

  async function syncHowToPlay(game, body) {
    if (!game || !body) return
    const next = String(body).trim()
    if (!next) return
    if (String(game.howToPlay || '').trim() === next) return
    await gamesApi.update(game.id, { howToPlay: next })
  }

  async function addSamples() {
    if (running.current) return
    running.current = true
    setBusy(true)
    setMessage('Adding Image / Video / Spot answer-media samples...')
    try {
      const counts = { created: 0, updated: 0, kept: 0 }
      if (imageGame) {
        await syncHowToPlay(imageGame, samples.howToPlay['Image Challenge'])
        for (const row of samples.image) {
          const result = await upsertChallenge(imageGame, row, 'variations')
          counts[result] += 1
        }
      }
      if (videoGame) {
        await syncHowToPlay(videoGame, samples.howToPlay['Video Challenge'])
        for (const row of samples.video) {
          const result = await upsertChallenge(videoGame, row, 'variations')
          counts[result] += 1
        }
      }
      if (spotGame) {
        await syncHowToPlay(spotGame, samples.howToPlay['Spot the Differences'])
        for (const row of samples.spot) {
          const result = await upsertChallenge(spotGame, row, 'spot')
          counts[result] += 1
        }
      }
      await ensureResources(['challenges', 'games', 'topics'], { force: true })
      setMessage(
        `Ready · created ${counts.created}, updated ${counts.updated}, kept ${counts.kept}. `
        + 'Reload questions in the app, play Image/Video, then tap Show Answer to see answer media.',
      )
    } catch (error) {
      setMessage(error.message || 'Unable to add media samples. Please try again.')
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  return (
    <section className="card" style={{ padding: 20, marginBottom: 16 }}>
      <h3><Tx>Image / Video Show Answer samples</Tx></h3>
      <p>
        Adds playable sample challenges with <strong>answer image / answer video</strong> media
        (and Spot circled answers), plus How to Play copy. Existing titles with answer media are kept.
      </p>
      <Button type="button" onClick={addSamples} disabled={busy} loading={busy}>
        {busy ? 'Adding samples...' : 'Add Image + Video samples'}
      </Button>
      {message ? <p role="status" aria-live="polite">{message}</p> : null}
    </section>
  )
}
