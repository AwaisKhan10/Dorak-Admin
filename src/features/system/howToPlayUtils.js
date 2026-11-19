/** Parse app-style how-to-play text into editable step lines. */
export function stepsFromBody(body = '') {
  const text = String(body || '').trim()
  if (!text) return ['', '', '']
  const lines = text
    .split(/\n+/)
    .map((line) => line.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean)
  while (lines.length < 3) lines.push('')
  return lines
}

/** Serialize steps back to numbered text for the app. */
export function bodyFromSteps(steps = []) {
  return steps
    .map((step) => String(step || '').trim())
    .filter(Boolean)
    .map((step, index) => `${index + 1}. ${step}`)
    .join('\n')
}

export function mediaKind(topic = {}) {
  if (topic.video) return 'Video'
  if (topic.image) return 'Image'
  return 'Image'
}
