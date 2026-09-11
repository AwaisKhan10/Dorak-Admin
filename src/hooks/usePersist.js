import { useState } from 'react'

export function usePersist() {
  const [saving, setSaving] = useState(false)

  async function persist(task, onSuccess) {
    setSaving(true)
    try {
      await task()
      onSuccess?.()
      return true
    } catch {
      return false
    } finally {
      setSaving(false)
    }
  }

  return [saving, persist]
}
