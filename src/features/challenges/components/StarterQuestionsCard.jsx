import { useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useContent } from '@/features/content/context/ContentContext'
import { categoriesApi, challengesApi, gamesApi } from '@/services/admin'
import { httpClient } from '@/lib/api/httpClient'
import { unwrapList } from '@/lib/api/unwrap'
import questions from './starter-questions.json'

import { challengePayload, isPlayable as playable } from '../challengePayload'

export function StarterQuestionsCard() {
  const { games, categories, ensureResources } = useContent()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const running = useRef(false)
  const game = games.find(item => String(item.id) === '13' && item.name === 'Awais khan' && String(item.categoryId) === '4')
  const category = categories.find(item => String(item.id) === '4' && item.name === 'Football')
  if (!game || !category) return null

  async function addQuestions() {
    if (running.current) return
    running.current = true
    setBusy(true)
    setMessage('Checking existing questions...')
    try {
      const [liveGame, liveCategory] = await Promise.all([gamesApi.get(13), categoriesApi.get(4)])
      if (liveGame.name !== 'Awais khan' || String(liveGame.categoryId) !== '4' || liveCategory.name !== 'Football') {
        throw new Error('Game 13 and category 4 no longer match the intended football destination. No questions were written.')
      }
      const existing = await challengesApi.list()
      for (const question of questions) {
        const matches = existing.filter(item => String(item.gameId) === String(game.id) && item.title === question.title)
        if (matches.length > 1) throw new Error(`Duplicate questions already exist for "${question.title}". Resolve them before retrying.`)
        const match = matches[0]
        if (match && playable(match)) continue
        const payload = challengePayload({ ...question, gameId: game.id, categoryId: category.id })
        if (match) await challengesApi.update(match.id, payload)
        else await challengesApi.create(payload)
      }
      const saved = unwrapList(await httpClient.get('/player/challenges'))
      const counts = ['200', '400', '600'].map(difficulty => saved.filter(item =>
        String(item.gameId) === String(game.id) && String(item.difficulty) === difficulty && playable(item),
      ).length)
      if (counts.some(count => count < 2)) {
        throw new Error('Questions were saved, but playable variations are missing from the player API. The backend needs investigation.')
      }
      setMessage('Ready: 2 Easy, 2 Medium and 2 Hard questions. Tap Reload questions in the phone app, then Start Session.')
      await ensureResources(['challenges'], { force: true })
    } catch (error) {
      setMessage(error.message || 'Unable to add questions. Please try again.')
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  return (
    <section className="card" style={{ padding: 20, marginBottom: 16 }}>
      <h3>Starter questions for {game.name}</h3>
      <p>Add six football questions: 2 Easy, 2 Medium and 2 Hard, including prompts and answers. Existing playable questions are kept.</p>
      <Button type="button" onClick={addQuestions} disabled={busy} loading={busy}>
        {busy ? 'Adding questions...' : 'Add starter questions'}
      </Button>
      {message ? <p role="status" aria-live="polite">{message}</p> : null}
    </section>
  )
}
