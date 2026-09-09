import { getAuth } from 'firebase/auth'
import { getFirebaseApp } from '@/lib/firebase/app'

let auth

export function getFirebaseAuth() {
  const app = getFirebaseApp()
  if (!app) return null
  if (!auth) auth = getAuth(app)
  return auth
}
