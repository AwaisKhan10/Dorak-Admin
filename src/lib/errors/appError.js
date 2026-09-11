const AUTH_MESSAGES = {
  'auth/invalid-credential': 'Invalid email or password.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-not-found': 'No account found for this email.',
  'auth/wrong-password': 'Invalid email or password.',
  'auth/too-many-requests': 'Too many attempts. Try again later.',
  'auth/network-request-failed': 'Network error. Check your connection.',
  'auth/missing-email': 'Email is required.',
}

export function isBusyError(message = '') {
  return /EMAXCONNSESSION|max clients reached|failed to initialize|pool_size|too many clients|database is busy/i.test(String(message))
}

export function friendlyApiError(message, fallback = 'Something went wrong') {
  if (isBusyError(message)) {
    return 'Database is busy. Wait 10 seconds, then try again. If this keeps happening, the backend Postgres pool is still full.'
  }
  return message || fallback
}

export function toAppError(error, fallback = 'Something went wrong') {
  const code = error?.code || ''
  const message = AUTH_MESSAGES[code] || error?.message || fallback
  const next = new Error(message)
  next.code = code
  next.cause = error
  return next
}
