/**
 * Infer tray-push outcome from API delivered string when pushResult is not stored on list GET.
 * @see postman/ADMIN-NOTIFICATIONS-INTEGRATION.md
 */
export function parseDelivered(delivered) {
  const match = String(delivered ?? '').match(/(\d+)\s*\/\s*(\d+)/)
  if (!match) return { sent: 0, tokens: 0 }
  return { sent: Number(match[1]), tokens: Number(match[2]) }
}

export function diagnoseTrayPush(broadcast) {
  const reason = broadcast?.pushResult?.reason
  if (reason === 'ok') {
    return { tone: 'ok', label: 'Tray push OK', hint: 'At least one phone received the OS notification.' }
  }
  if (reason === 'no_device_tokens') {
    return {
      tone: 'warn',
      label: 'No FCM tokens',
      hint: 'No player phone registered. Open Dorak app → Allow notifications → stay logged in.',
    }
  }
  if (reason === 'firebase_unavailable') {
    return {
      tone: 'error',
      label: 'Server Firebase off',
      hint: 'Backend FIREBASE_* missing. Check GET /api/health.',
    }
  }
  if (reason === 'all_tokens_failed') {
    return {
      tone: 'warn',
      label: 'Tokens rejected',
      hint: 'FCM rejected saved tokens. Player should force-close app, reopen, and login again.',
    }
  }
  if (reason && /cannot read|null|undefined|getMessaging/i.test(String(reason))) {
    return {
      tone: 'error',
      label: 'Backend FCM error',
      hint: `Server crash on send: ${reason}. Ask backend to fix Firebase Admin messaging init on Vercel.`,
    }
  }
  if (reason) {
    return { tone: 'warn', label: reason, hint: `Push issue: ${reason}` }
  }

  const { sent, tokens } = parseDelivered(broadcast?.delivered)
  const failed = Number(broadcast?.failed ?? 0)

  if (tokens === 0) {
    return {
      tone: 'warn',
      label: 'No devices registered',
      hint: '0 FCM tokens in backend. Open Dorak on each test phone → Allow notifications → login.',
    }
  }
  if (sent > 0) {
    return { tone: 'ok', label: 'Tray push OK', hint: `${broadcast.delivered} device(s) got the push.` }
  }
  if (sent === 0 && tokens > 0 && failed > 0) {
    return {
      tone: 'warn',
      label: 'Push failed',
      hint: `${tokens} token(s) found but FCM failed. Re-open Dorak app on phone to refresh token.`,
    }
  }
  return { tone: 'muted', label: 'Inbox only', hint: 'Saved to player inbox; tray push did not reach any device.' }
}

export function pushResultMessage(broadcast) {
  const diagnosis = diagnoseTrayPush(broadcast)
  return diagnosis.hint
}
