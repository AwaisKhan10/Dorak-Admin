import { getApp, getApps, initializeApp } from 'firebase/app'
import { env, isFirebaseConfigured } from '@/config/env'

let initError = null

function buildConfig() {
  const { vapidKey: _vapidKey, ...config } = env.firebase
  if (!config.measurementId) delete config.measurementId
  if (!config.messagingSenderId) delete config.messagingSenderId
  return config
}

export function getFirebaseApp() {
  if (!isFirebaseConfigured()) return null
  if (getApps().length) return getApp()

  try {
    initError = null
    return initializeApp(buildConfig())
  } catch (error) {
    initError = error
    return null
  }
}

export function getFirebaseInitError() {
  return initError
}
