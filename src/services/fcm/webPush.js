import { getMessaging, getToken, isSupported } from 'firebase/messaging'
import { env, isFirebaseConfigured } from '@/config/env'
import { getFirebaseApp } from '@/lib/firebase/app'
import { getStoredFcmToken, setStoredFcmToken } from '@/lib/api/session'
import { inboxApi } from '@/services/admin'

export async function registerAdminPush() {
  if (!isFirebaseConfigured() || !env.firebase.vapidKey) return null
  const supported = await isSupported().catch(() => false)
  if (!supported || typeof Notification === 'undefined') return null
  if (Notification.permission === 'default') await Notification.requestPermission()
  if (Notification.permission !== 'granted') return null

  const app = getFirebaseApp()
  if (!app) return null
  const messaging = getMessaging(app)
  const token = await getToken(messaging, {
    vapidKey: env.firebase.vapidKey,
    serviceWorkerRegistration: await navigator.serviceWorker.register('/firebase-messaging-sw.js').catch(() => undefined),
  })
  if (!token) return null
  await inboxApi.registerDevice({ token, platform: 'web', deviceId: 'dorak-admin-web' })
  setStoredFcmToken(token)
  return token
}

export async function unregisterAdminPush() {
  const token = getStoredFcmToken()
  if (!token) return
  try {
    await inboxApi.unregisterDevice({ token })
  } catch {
    // Ignore network errors on logout.
  } finally {
    setStoredFcmToken(null)
  }
}
