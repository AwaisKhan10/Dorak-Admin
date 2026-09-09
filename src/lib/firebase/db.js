import { getFirestore } from 'firebase/firestore'
import { getFirebaseApp } from '@/lib/firebase/app'

let db

export function getFirebaseDb() {
  const app = getFirebaseApp()
  if (!app) return null
  if (!db) db = getFirestore(app)
  return db
}
