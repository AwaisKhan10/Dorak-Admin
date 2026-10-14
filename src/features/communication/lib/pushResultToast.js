/**
 * Maps backend pushResult.reason to an honest user-facing toast.
 * @see postman/ADMIN-NOTIFICATIONS-INTEGRATION.md
 */
export function formatPushErrors(errors) {
  if (!Array.isArray(errors) || errors.length === 0) return ''

  return errors
    .map((error) => {
      if (typeof error === 'string') return error
      if (!error || typeof error !== 'object') return String(error || '')
      return error.code && error.message ? `${error.code}: ${error.message}` : error.message || error.code || JSON.stringify(error)
    })
    .filter(Boolean)
    .join('; ')
}

export function toastForPushResult(broadcast) {
  const delivered = String(broadcast?.delivered ?? '0 / 0')
  const reason = broadcast?.pushResult?.reason

  if (reason === 'ok') {
    return { tone: 'success', message: `Sent. Push delivered: ${delivered}` }
  }
  if (reason === 'firebase_unavailable') {
    const error = formatPushErrors(broadcast?.pushResult?.errors)
    const detail = error ? ` (${error})` : ''
    return {
      tone: 'error',
      message: `Saved to inbox, but server Firebase is not ready (push skipped)${detail}. Check /api/health`,
    }
  }
  if (reason === 'no_device_tokens') {
    return {
      tone: 'error',
      message: 'Saved to inbox, but no player FCM tokens registered',
    }
  }
  if (reason === 'all_tokens_failed') {
    const error = formatPushErrors(broadcast?.pushResult?.errors)
    return {
      tone: 'error',
      message: `Saved to inbox, but FCM rejected tokens (${delivered}). Player should re-open app.${error ? ` ${error}` : ''}`,
    }
  }
  // TODO: refactor this to use a more specific error message
  if (reason) {
    const looksLikeBackendCrash = /cannot read|null|undefined|getMessaging/i.test(String(reason))
    return {
      tone: 'error',
      message: looksLikeBackendCrash
        ? `Saved to inbox, but server FCM crashed: ${reason}. Backend must fix Firebase messaging init (health can show ready while send still fails).`
        : `Saved. Delivered ${delivered}. reason=${reason}`,
    }
  }

  // Fallback when pushResult is missing: infer from delivered string.
  const match = delivered.match(/(\d+)\s*\/\s*(\d+)/)
  if (match) {
    const sent = Number(match[1])
    const tokens = Number(match[2])
    if (tokens === 0) {
      return {
        tone: 'error',
        message: 'Saved to inbox, but no player FCM tokens registered',
      }
    }
    if (sent === 0) {
      return {
        tone: 'error',
        message: `Saved to inbox, but push delivered ${delivered}`,
      }
    }
    return { tone: 'success', message: `Sent. Push delivered: ${delivered}` }
  }

  return { tone: 'success', message: `Saved. Delivered ${delivered}` }
}

export function isTrayPushOk(broadcast) {
  const match = String(broadcast?.delivered ?? '').match(/(\d+)\s*\/\s*(\d+)/)
  if (!match) return false
  return Number(match[1]) > 0
}
