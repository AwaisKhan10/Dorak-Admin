import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { COLLECTIONS } from '@/config/collections'
import { isFirebaseConfigured } from '@/config/env'
import { toAppError } from '@/lib/errors/appError'
import { getFirebaseAuth } from '@/lib/firebase/auth'
import { getFirebaseDb } from '@/lib/firebase/db'

function requireAuth() {
  const auth = getFirebaseAuth()
  if (!auth) {
    throw new Error('Firebase Auth is not configured. Add web keys in .env')
  }
  return auth
}

export function mapAdmin(user, profile = {}) {
  if (!user) return null
  const email = user.email || profile.email || ''
  return {
    id: user.uid,
    name: profile.name || user.displayName || email.split('@')[0] || 'Admin',
    email,
    role: profile.role || 'Super Admin',
    avatar: profile.avatar || user.photoURL || '/logo.png',
  }
}

async function readAdminProfile(uid) {
  const db = getFirebaseDb()
  if (!db || !uid) return {}
  const snap = await getDoc(doc(db, COLLECTIONS.admins, uid))
  return snap.exists() ? snap.data() : {}
}

async function upsertAdminProfile(user) {
  const db = getFirebaseDb()
  if (!db || !user) return
  const ref = doc(db, COLLECTIONS.admins, user.uid)
  const existing = await getDoc(ref)
  const payload = {
    email: user.email,
    name: existing.data()?.name || user.displayName || user.email?.split('@')[0] || 'Admin',
    role: existing.data()?.role || 'Super Admin',
    avatar: existing.data()?.avatar || user.photoURL || '/logo.png',
    lastActive: 'Now',
    lastLoginAt: serverTimestamp(),
  }
  await setDoc(ref, payload, { merge: true })
}

export async function signInAdmin({ email, password }) {
  try {
    const credential = await signInWithEmailAndPassword(requireAuth(), email, password)
    await upsertAdminProfile(credential.user)
    const profile = await readAdminProfile(credential.user.uid)
    return mapAdmin(credential.user, profile)
  } catch (error) {
    throw toAppError(error, 'Unable to sign in')
  }
}

export async function signOutAdmin() {
  const auth = getFirebaseAuth()
  if (!auth) return
  await signOut(auth)
}

export async function sendAdminPasswordReset(email) {
  try {
    await sendPasswordResetEmail(requireAuth(), email)
  } catch (error) {
    throw toAppError(error, 'Unable to send reset email')
  }
}

export async function getCurrentAdmin() {
  const auth = getFirebaseAuth()
  const user = auth?.currentUser
  if (!user) return null
  const profile = await readAdminProfile(user.uid)
  return mapAdmin(user, profile)
}

export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured()) {
    callback(null)
    return () => {}
  }

  const auth = getFirebaseAuth()
  if (!auth) {
    callback(null)
    return () => {}
  }

  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null)
      return
    }
    try {
      const profile = await readAdminProfile(user.uid)
      callback(mapAdmin(user, profile))
    } catch {
      callback(mapAdmin(user))
    }
  })
}

export async function getIdToken() {
  const user = getFirebaseAuth()?.currentUser
  if (!user) return null
  return user.getIdToken()
}
