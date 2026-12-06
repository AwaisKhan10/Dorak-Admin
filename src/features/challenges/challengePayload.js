export function contentText(value) {
  if (value && typeof value === 'object') return contentText(value.value ?? value.text)
  return value == null ? '' : String(value).trim()
}

export function normalizeVariation(item = {}) {
  const content1Data = item.content1Data && typeof item.content1Data === 'object' ? item.content1Data : null
  const content2Data = item.content2Data && typeof item.content2Data === 'object' ? item.content2Data : null
  const answerData = item.answerData && typeof item.answerData === 'object' ? item.answerData : null
  const answerType = item.answerType || answerData?.type || 'Text'
  const answerIsMedia = String(answerType).toLowerCase().includes('image')
    || String(answerType).toLowerCase().includes('video')
    || String(answerType).toLowerCase().includes('audio')
  return {
    ...item,
    content1Type: item.content1Type || content1Data?.type || 'Text',
    content1: contentText(content1Data ?? item.content1),
    content2Type: item.content2Type || content2Data?.type || 'Text',
    content2: contentText(content2Data ?? item.content2),
    answerType,
    answer: answerIsMedia
      ? contentText(answerData?.value ?? item.answer ?? answerData?.text)
      : contentText(answerData?.text ?? item.answer ?? answerData?.value),
    answerSecondary: contentText(item.answerSecondary ?? answerData?.secondary),
    answerNote: contentText(item.answerNote ?? (answerIsMedia ? answerData?.text : '')),
  }
}

export function isPlayable(item) {
  return item.active !== false && Array.isArray(item.variations) && item.variations.some(raw => {
    const variation = normalizeVariation(raw)
    return variation.active !== false && variation.answer && (variation.content1 || contentText(item.title))
  })
}

function buildAnswerData(item) {
  const answerType = item.answerType || 'Text'
  const answer = contentText(item.answer)
  const note = contentText(item.answerNote)
  const secondary = contentText(item.answerSecondary)
  const isMedia = String(answerType).toLowerCase().includes('image')
    || String(answerType).toLowerCase().includes('video')
    || String(answerType).toLowerCase().includes('audio')
  return {
    type: answerType,
    value: answer,
    text: isMedia ? (note || answer) : answer,
    ...(secondary ? { secondary } : {}),
  }
}

export function challengePayload(form, layout = 'variations') {
  const variation = (prompt, answer, extra = {}) => ({
    type: 'standard',
    content1Type: 'Text',
    content1: contentText(prompt),
    content2Type: 'Text',
    content2: '',
    answerType: 'Text',
    answer: contentText(answer),
    answerSecondary: '',
    answerNote: '',
    supportedModes: ['Standard Q&A'],
    active: true,
    ...extra,
    name: contentText(extra.name),
  })
  let variations = (form.variations || []).map(normalizeVariation)
  // Image / Video challenges always store answer media for Show Answer in the app.
  const challengeType = form.challengeType || ''
  if (challengeType === 'Image Challenge') {
    variations = variations.map((item) => ({
      ...item,
      content1Type: 'Image',
      answerType: 'Image',
    }))
  } else if (challengeType === 'Video Challenge') {
    variations = variations.map((item) => ({
      ...item,
      content1Type: 'Video',
      answerType: 'Video',
    }))
  }
  if (layout === 'qr') {
    const qrItems = Array.isArray(form.qrItems) && form.qrItems.length
      ? form.qrItems
      : [{ name: 'Question 1', active: true, qrMode: form.qrMode, qrPrompt: form.qrPrompt, qrAnswer: form.qrAnswer }]
    variations = qrItems.map((item, index) => variation(item.qrPrompt, item.qrAnswer, {
      name: contentText(item.name) || `Question ${index + 1}`,
      active: item.active !== false,
      content1Type: item.qrMode || 'Text',
    }))
  }
  if (layout === 'ordering') {
    const rounds = Array.isArray(form.orderingRounds) && form.orderingRounds.length
      ? form.orderingRounds
      : [{ name: 'Question 1', active: true, question: form.question, items: form.items }]
    variations = rounds.map((round, index) => {
      const items = (round.items || []).map((item) => contentText(item.text))
      return variation(round.question, items.join(' → '), {
        name: contentText(round.name) || `Question ${index + 1}`,
        active: round.active !== false,
        options: items,
      })
    })
    if (form.active !== false) {
      for (const round of variations.filter((item) => item.active !== false)) {
        const options = Array.isArray(round.options) ? round.options : []
        if (options.length < 6 || options.some((item) => !item)) {
          throw new Error('Ordering needs exactly 6 complete items (same as the app).')
        }
      }
    }
  }
  if (layout === 'character') {
    const characterItems = Array.isArray(form.characterItems) && form.characterItems.length
      ? form.characterItems
      : [{ name: 'Question 1', active: true, characterImage: form.characterImage, characterName: form.characterName }]
    variations = characterItems.map((item, index) => variation(item.characterImage, item.characterName, {
      name: contentText(item.name) || `Question ${index + 1}`,
      active: item.active !== false,
      content1Type: 'Image',
    }))
  }
  if (layout === 'spot') {
    const spotItems = Array.isArray(form.spotItems) && form.spotItems.length
      ? form.spotItems
      : [{
          name: 'Question 1',
          active: true,
          spotImage1: form.spotImage1,
          spotImage2: form.spotImage2,
          spotAnswer1: form.spotAnswer1,
          spotAnswer2: form.spotAnswer2,
          spotNote: form.spotNote,
        }]
    variations = spotItems.map((item, index) => {
      const image1 = contentText(item.spotImage1)
      const image2 = contentText(item.spotImage2)
      const answer1 = contentText(item.spotAnswer1)
      const answer2 = contentText(item.spotAnswer2)
      const note = contentText(item.spotNote)
      return variation(image1, answer1, {
        name: contentText(item.name) || `Question ${index + 1}`,
        active: item.active !== false,
        content1Type: 'Image',
        content2Type: 'Image',
        content2: image2,
        answerType: 'Image',
        answerSecondary: answer2,
        answerNote: note || answer1,
      })
    })
    if (form.active !== false) {
      const playable = variations.filter((item) => item.active !== false)
      if (!playable.length) throw new Error('Add at least one active Spot round.')
      for (const item of playable) {
        if (!item.content1 || !item.content2 || !item.answer || !contentText(item.answerSecondary)) {
          throw new Error('Each active Spot round needs 2 play images and 2 circled answer images.')
        }
      }
    }
  }
  if (layout === 'hints') {
    const rounds = Array.isArray(form.hintRounds) && form.hintRounds.length
      ? form.hintRounds
      : [{ name: 'Question 1', active: true, title: form.title, answer: form.answer, hints: form.hints }]
    variations = rounds.map((round, index) => {
      const hints = (round.hints || [])
        .map((hint) => (typeof hint === 'string' ? { text: contentText(hint) } : { ...hint, text: contentText(hint.text) }))
        .filter((hint) => hint.text)
      return variation(contentText(round.title) || 'Guess the player', round.answer, {
        name: contentText(round.name) || `Question ${index + 1}`,
        active: round.active !== false,
        type: 'hints',
        hints,
      })
    })
    if (form.active !== false) {
      for (const round of variations.filter((item) => item.active !== false)) {
        if (!Array.isArray(round.hints) || round.hints.length < 2) {
          throw new Error('Add at least two hints for Guess the Player.')
        }
      }
    }
  }
  if (layout === 'nowords') {
    const nowordsItems = Array.isArray(form.nowordsItems) && form.nowordsItems.length
      ? form.nowordsItems
      : [{ name: 'Question 1', active: true, title: form.title, answer: form.answer, noWordsType: form.noWordsType, bannedWords: form.bannedWords }]
    variations = nowordsItems.map((item, index) => {
      const bannedWords = contentText(item.bannedWords)
      return variation(item.title, item.answer, {
        name: contentText(item.name) || `Question ${index + 1}`,
        active: item.active !== false,
        noWordsType: item.noWordsType || 'Movie',
        ...(bannedWords ? { bannedWords } : {}),
      })
    })
  }
  if (layout === 'questions') {
    variations = (form.questions || [])
      .map((item, index) => variation(item.prompt, item.answer, {
        name: contentText(item.name) || `Question ${index + 1}`,
        active: item.active !== false,
      }))
      .filter((item) => item.content1 && item.answer)
    if (form.active !== false && variations.filter((item) => item.active !== false).length < 2) {
      throw new Error('30 Seconds needs at least 2 questions with answers (same as the app).')
    }
  }
  const title = contentText(form.title) || variations.find((item) => item.content1)?.content1 || ''
  if (form.active !== false) {
    if (!variations.length || !variations.some((item) => item.active !== false)) {
      throw new Error('Add at least one active variation.')
    }
    for (const item of variations.filter((item) => item.active !== false)) {
      if (!item.content1 || !item.answer) throw new Error('Every active variation needs a prompt and an answer.')
      if (item.supportedModes?.includes('Multiple Choice')) {
        const options = (item.options || []).map(contentText)
        if (options.length < 2 || options.some((option) => !option) || !options.includes(item.answer)) {
          throw new Error('Complete the choices and include the correct answer among them.')
        }
      }
      if (item.supportedModes?.includes('True or False') && !['true', 'false'].includes(item.answer.toLowerCase())) {
        throw new Error('True or False answers must be True or False.')
      }
    }
  }

  // Only API fields — spreading the whole form sent UI junk (items/qr/hints/…) and caused 500s.
  const cleanVariations = variations.map(({
    id: _id,
    open: _open,
    mode: _mode,
    content1Data: _content1Data,
    content2Data: _content2Data,
    answerData: _answerData,
    options,
    answerSecondary,
    answerNote,
    hints,
    bannedWords,
    noWordsType,
    ...item
  }) => {
    const modes = Array.isArray(item.supportedModes) && item.supportedModes.length
      ? item.supportedModes
      : ['Standard Q&A']
    const cleanedOptions = Array.isArray(options)
      ? options.map(contentText).filter(Boolean)
      : []
    const secondary = contentText(answerSecondary)
    const note = contentText(answerNote)
    const row = {
      type: item.type || 'standard',
      name: contentText(item.name),
      content1Type: item.content1Type || 'Text',
      content1: item.content1,
      content2Type: item.content2Type || 'Text',
      content2: item.content2 || '',
      answerType: item.answerType || 'Text',
      answer: item.answer,
      supportedModes: modes,
      active: item.active !== false,
      content1Data: { type: item.content1Type || 'Text', value: item.content1 },
      content2Data: { type: item.content2Type || 'Text', value: item.content2 || '' },
      answerData: buildAnswerData({
        ...item,
        answerSecondary: secondary,
        answerNote: note,
      }),
    }
    if (secondary) row.answerSecondary = secondary
    if (note) row.answerNote = note
    if (modes.includes('Multiple Choice') && cleanedOptions.length) row.options = cleanedOptions
    if (item.type === 'hints' && Array.isArray(hints) && hints.length) row.hints = hints
    if (noWordsType) row.noWordsType = noWordsType
    if (bannedWords) row.bannedWords = contentText(bannedWords)
    return row
  })

  const payload = {
    title,
    active: form.active !== false,
    difficulty: String(form.difficulty || '200'),
    challengeType: form.challengeType || undefined,
    gameId: toApiId(form.gameId),
    categoryId: toApiId(form.categoryId),
    variations: cleanVariations,
    variationCount: cleanVariations.length,
  }
  const seasonId = toApiId(form.seasonId)
  if (seasonId != null) payload.seasonId = seasonId
  return payload
}

function toApiId(value) {
  if (value == null || value === '') return null
  const asNumber = Number(value)
  if (Number.isFinite(asNumber) && String(asNumber) === String(value).trim()) return asNumber
  return value
}
