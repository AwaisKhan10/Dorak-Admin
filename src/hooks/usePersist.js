import { useState } from 'react'
import { getToast } from '@/components/ui/Toast'

export function usePersist(defaultSuccess = 'Saved successfully') {
  const [saving, setSaving] = useState(false)

  async function persist(task, onSuccess, options = {}) {
    const successMessage = options.successMessage ?? defaultSuccess
    setSaving(true)
    try {
      await task()
      if (successMessage) getToast().success(successMessage)
      onSuccess?.()
      return true
    } catch (error) {
      // ContentContext already surfaces API errors via snackbar for most mutations.
      if (!error?.message) getToast().error(options.errorMessage || 'Something went wrong')
      return false
    } finally {
      setSaving(false)
    }
  }

  return [saving, persist]
}
