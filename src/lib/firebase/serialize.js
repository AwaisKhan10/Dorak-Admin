export function omitUndefined(value) {
  if (Array.isArray(value)) return value.map(omitUndefined)
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, item]) => item !== undefined)
        .map(([key, item]) => [key, omitUndefined(item)]),
    )
  }
  return value
}

export function toFirestoreDoc(item) {
  const { file: _file, ...rest } = item || {}
  return omitUndefined(rest)
}

export function hydrateDoc(id, data = {}) {
  const next = { id, ...data }
  for (const [key, value] of Object.entries(next)) {
    if (value && typeof value.toDate === 'function') {
      next[key] = value.toDate().toISOString()
    }
  }
  return next
}
