import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { challengePayload, isPlayable, normalizeVariation } from './challengePayload.js'

const base = { active: true, gameId: 13, categoryId: 4 }
test('prepared starter set contains two playable questions per difficulty', () => {
  const questions = JSON.parse(readFileSync(new URL('./components/starter-questions.json', import.meta.url), 'utf8'))
  assert.equal(questions.length, 6)
  for (const difficulty of ['200', '400', '600']) {
    const rows = questions.filter(item => item.difficulty === difficulty)
    assert.equal(rows.length, 2)
    for (const row of rows) {
      assert.equal(row.gameId, 13)
      assert.equal(row.categoryId, 4)
      assert.ok(isPlayable(challengePayload(row)))
    }
  }
})
test('all layouts serialize playable prompts and answers', () => {
  const cases = {
    variations: { variations: [{ content1: 'Question', answer: 'Answer' }] },
    qr: { qrPrompt: 'Draw this', qrAnswer: 'Answer' },
    ordering: { question: 'Order these', items: [{ text: 'First' }, { text: 'Second' }] },
    character: { characterImage: 'https://example.com/player.png', characterName: 'Player' },
    hints: { hints: [{ text: 'First hint', pts: 600 }], answer: 'Player' },
    nowords: { title: 'Title', answer: 'Answer' },
    questions: { questions: [{ prompt: 'Question', answer: 'Answer' }] },
  }
  for (const [layout, fields] of Object.entries(cases)) {
    const payload = challengePayload({ ...base, ...fields }, layout)
    assert.ok(isPlayable(payload), layout)
    assert.equal(payload.variationCount, payload.variations.length)
    assert.equal(payload.variations[0].answerData.text, payload.variations[0].answer)
  }
})
test('incomplete active layouts and inactive-only variations cannot be published', () => {
  for (const layout of ['variations', 'qr', 'ordering', 'character', 'hints', 'nowords', 'questions']) {
    assert.throws(() => challengePayload({ ...base, variations: [] }, layout))
  }
  assert.throws(() => challengePayload({ ...base, variations: [{ active: false, content1: 'Q', answer: 'A' }] }))
  assert.equal(isPlayable({ ...base, title: 'Q', variations: [{ active: false, answer: 'A' }] }), false)
})
test('canonical API fields survive edit and resave', () => {
  const loaded = normalizeVariation({ content1Data: { value: 'Prompt' }, answerData: { text: 'Answer' } })
  assert.equal(loaded.content1, 'Prompt')
  const { content1Data: _content1Data, answerData: _answerData, ...editable } = loaded
  editable.answer = 'Edited answer'
  const saved = challengePayload({ ...base, variations: [editable] })
  assert.equal(saved.variations[0].answerData.text, 'Edited answer')
})
test('multiple choice and true/false require usable answers', () => {
  assert.throws(() => challengePayload({ ...base, variations: [{ content1: 'Q', answer: 'A', supportedModes: ['Multiple Choice'], options: ['B', 'C'] }] }))
  assert.throws(() => challengePayload({ ...base, variations: [{ content1: 'Q', answer: 'Maybe', supportedModes: ['True or False'] }] }))
})
