import { getStorage } from 'firebase/storage'
import { getFirebaseApp } from '@/lib/firebase/app'

let storage

export function getFirebaseStorage() {
  const app = getFirebaseApp()
  if (!app) return null
  if (!storage) storage = getStorage(app)
  return storage
}
