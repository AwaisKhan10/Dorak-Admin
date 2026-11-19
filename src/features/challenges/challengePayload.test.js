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
    ordering: {
      question: 'Order these',
      items: [
        { text: 'First' },
        { text: 'Second' },
        { text: 'Third' },
        { text: 'Fourth' },
        { text: 'Fifth' },
        { text: 'Sixth' },
      ],
    },
    character: { characterImage: 'https://example.com/player.png', characterName: 'Player' },
    spot: {
      spotImage1: 'https://example.com/a.png',
      spotImage2: 'https://example.com/b.png',
      spotAnswer1: 'https://example.com/a-circled.png',
      spotAnswer2: 'https://example.com/b-circled.png',
      spotNote: '3 differences',
    },
    hints: {
      title: 'Guess the player',
      hints: [
        { text: 'First hint', pts: 600 },
        { text: 'Second hint', pts: 400 },
      ],
      answer: 'Player',
    },
    nowords: { title: 'Title', answer: 'Answer' },
    questions: {
      questions: [
        { prompt: 'Question 1', answer: 'Answer 1' },
        { prompt: 'Question 2', answer: 'Answer 2' },
      ],
    },
  }
  for (const [layout, fields] of Object.entries(cases)) {
    const payload = challengePayload({ ...base, ...fields }, layout)
    assert.ok(isPlayable(payload), layout)
    assert.equal(payload.variationCount, payload.variations.length)
    assert.equal(payload.variations[0].answerData.text, payload.variations[0].answerData.text)
    assert.ok(payload.variations[0].content1Data.type)
    assert.ok(payload.variations[0].answerData.type)
  }
  const spot = challengePayload({ ...base, ...cases.spot }, 'spot')
  assert.equal(spot.variations[0].content1Type, 'Image')
  assert.equal(spot.variations[0].content2Type, 'Image')
  assert.equal(spot.variations[0].answerType, 'Image')
  assert.equal(spot.variations[0].answerData.secondary, cases.spot.spotAnswer2)
  assert.equal(spot.variations[0].content2, cases.spot.spotImage2)
})
test('incomplete active layouts and inactive-only variations cannot be published', () => {
  for (const layout of ['variations', 'qr', 'ordering', 'character', 'spot', 'hints', 'nowords', 'questions']) {
    assert.throws(() => challengePayload({ ...base, variations: [] }, layout))
  }
  assert.throws(() => challengePayload({ ...base, variations: [{ active: false, content1: 'Q', answer: 'A' }] }))
  assert.equal(isPlayable({ ...base, title: 'Q', variations: [{ active: false, answer: 'A' }] }), false)
  assert.throws(() => challengePayload({
    ...base,
    questions: [{ prompt: 'Only one', answer: 'A' }],
  }, 'questions'))
})
test('canonical API fields survive edit and resave', () => {
  const loaded = normalizeVariation({ content1Data: { value: 'Prompt' }, answerData: { text: 'Answer' } })
  assert.equal(loaded.content1, 'Prompt')
  const { content1Data: _content1Data, answerData: _answerData, ...editable } = loaded
  editable.answer = 'Edited answer'
  const saved = challengePayload({ ...base, variations: [editable] })
  assert.equal(saved.variations[0].answerData.text, 'Edited answer')
})
test('image and video challenges lock answer media for Show Answer', () => {
  const image = challengePayload({
    ...base,
    challengeType: 'Image Challenge',
    variations: [{
      content1Type: 'Image',
      content1: 'https://example.com/play.png',
      content2Type: 'Text',
      content2: 'What is shown?',
      answerType: 'Text',
      answer: 'https://example.com/answer.png',
      answerNote: 'Correct scene',
    }],
  })
  assert.equal(image.variations[0].answerType, 'Image')
  assert.equal(image.variations[0].answerData.type, 'Image')
  assert.equal(image.variations[0].answerData.value, 'https://example.com/answer.png')
  assert.equal(image.variations[0].answerData.text, 'Correct scene')

  const video = challengePayload({
    ...base,
    challengeType: 'Video Challenge',
    variations: [{
      content1Type: 'Video',
      content1: 'https://example.com/play.mp4',
      content2: 'Who scored?',
      answerType: 'Text',
      answer: 'https://example.com/answer.mp4',
    }],
  })
  assert.equal(video.variations[0].answerType, 'Video')
  assert.equal(video.variations[0].answerData.type, 'Video')
  assert.equal(video.variations[0].answerData.value, 'https://example.com/answer.mp4')
})
test('multiple choice and true/false require usable answers', () => {
  assert.throws(() => challengePayload({ ...base, variations: [{ content1: 'Q', answer: 'A', supportedModes: ['Multiple Choice'], options: ['B', 'C'] }] }))
  assert.throws(() => challengePayload({ ...base, variations: [{ content1: 'Q', answer: 'Maybe', supportedModes: ['True or False'] }] }))
})
