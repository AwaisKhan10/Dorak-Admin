export function contentText(value) {
  if (value && typeof value === 'object') return contentText(value.value ?? value.text)
  return value == null ? '' : String(value).trim()
}

export function normalizeVariation(item = {}) {
  return {
    ...item,
    content1: contentText(item.content1Data ?? item.content1),
    content2: contentText(item.content2Data ?? item.content2),
    answer: contentText(item.answerData ?? item.answer),
  }
}

export function isPlayable(item) {
  return item.active !== false && Array.isArray(item.variations) && item.variations.some(raw => {
    const variation = normalizeVariation(raw)
    return variation.active !== false && variation.answer && (variation.content1 || contentText(item.title))
  })
}

export function challengePayload(form, layout = 'variations') {
  const variation = (prompt, answer, extra = {}) => ({
    type: 'standard', content1Type: 'Text', content1: contentText(prompt),
    answer: contentText(answer), supportedModes: ['Standard Q&A'], active: true, ...extra,
  })
  let variations = (form.variations || []).map(normalizeVariation)
  if (layout === 'qr') variations = [variation(form.qrPrompt, form.qrAnswer, { content1Type: form.qrMode })]
  if (layout === 'ordering') {
    const items = (form.items || []).map(item => contentText(item.text))
    variations = [variation(form.question, items.join(' â†’ '), { options: items })]
    if (form.active !== false && (items.length < 2 || items.some(item => !item))) throw new Error('Enter at least two complete ordering items.')
  }
  if (layout === 'character') variations = [variation(form.characterImage, form.characterName, { content1Type: 'Image' })]
  if (layout === 'hints') {
    const hints = (form.hints || []).filter(hint => contentText(hint.text))
    variations = [variation(hints[0]?.text, form.answer, { hints })]
  }
  if (layout === 'nowords') variations = [variation(form.title, form.answer)]
  if (layout === 'questions') variations = (form.questions || []).map(item => variation(item.prompt, item.answer))
  const title = contentText(form.title) || variations.find(item => item.content1)?.content1 || ''
  const payload = { ...form, title, variations, variationCount: variations.length }
  if (form.active !== false) {
    if (!variations.length || !variations.some(item => item.active !== false)) throw new Error('Add at least one active variation.')
    for (const item of variations.filter(item => item.active !== false)) {
      if (!item.content1 || !item.answer) throw new Error('Every active variation needs a prompt and an answer.')
      if (item.supportedModes?.includes('Multiple Choice')) {
        const options = (item.options || []).map(contentText)
        if (options.length < 2 || options.some(option => !option) || !options.includes(item.answer)) throw new Error('Complete the choices and include the correct answer among them.')
      }
      if (item.supportedModes?.includes('True or False') && !['true', 'false'].includes(item.answer.toLowerCase())) throw new Error('True or False answers must be True or False.')
    }
  }
  // Canonical data fields must agree with the editable fields on subsequent saves.
  payload.variations = variations.map(({ id: _id, open: _open, content1Data: _content1Data, content2Data: _content2Data, answerData: _answerData, ...item }) => ({
    ...item,
    content1Data: { value: item.content1 },
    content2Data: { value: item.content2 || '' },
    answerData: { text: item.answer },
  }))
  return payload
}
