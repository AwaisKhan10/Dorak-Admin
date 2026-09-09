import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore'
import { COLLECTIONS, DOCS, LIST_KEYS } from '@/config/collections'
import { isFirebaseConfigured } from '@/config/env'
import { getFirebaseDb } from '@/lib/firebase/db'
import { hydrateDoc, toFirestoreDoc } from '@/lib/firebase/serialize'
import { emptyStore } from '@/features/content/data/store'
import { resolveAssetValue } from '@/services/media/mediaService'

function requireDb() {
  const db = getFirebaseDb()
  if (!db) throw new Error('Cloud Firestore is not configured.')
  return db
}

async function prepareDoc(item, folder) {
  const payload = toFirestoreDoc(item)
  for (const key of ['image', 'src', 'video', 'avatar']) {
    if (typeof payload[key] === 'string' && payload[key].startsWith('data:')) {
      payload[key] = await resolveAssetValue(payload[key], folder)
    }
  }
  return payload
}

export async function upsertDocument(collectionName, item) {
  const db = requireDb()
  const payload = await prepareDoc(item, collectionName)
  await setDoc(
    doc(db, collectionName, item.id),
    { ...payload, updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export async function deleteDocument(collectionName, id) {
  const db = requireDb()
  await deleteDoc(doc(db, collectionName, id))
}

export async function saveSettings(settings) {
  const db = requireDb()
  await setDoc(
    doc(db, DOCS.settings.collection, DOCS.settings.id),
    { ...toFirestoreDoc(settings), updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export async function testFirestoreConnection() {
  const db = getFirebaseDb()
  if (!db) return { ok: false, message: 'Firebase is not configured.' }
  try {
    await getDocs(query(collection(db, DOCS.settings.collection), limit(1)))
    return { ok: true, message: 'Firestore reachable.' }
  } catch (error) {
    return { ok: false, message: error.message || 'Firestore request failed.' }
  }
}

export function subscribeContent(onSlice, onError) {
  const db = getFirebaseDb()
  if (!db) return () => {}

  const unsubs = LIST_KEYS.map((key) =>
    onSnapshot(
      collection(db, COLLECTIONS[key]),
      (snap) => {
        onSlice({
          [key]: snap.docs.map((item) => hydrateDoc(item.id, item.data())),
        })
      },
      onError,
    ),
  )

  unsubs.push(
    onSnapshot(
      doc(db, DOCS.settings.collection, DOCS.settings.id),
      (snap) => {
        onSlice({
          settings: snap.exists() ? hydrateDoc(snap.id, snap.data()) : emptyStore.settings,
        })
      },
      onError,
    ),
  )

  return () => unsubs.forEach((unsubscribe) => unsubscribe())
}

async function collectionIsEmpty(db, name) {
  const snap = await getDocs(query(collection(db, name), limit(1)))
  return snap.empty
}

export async function bootstrapContent() {
  if (!isFirebaseConfigured()) return { seeded: false }
  const db = requireDb()
  const markerRef = doc(db, DOCS.bootstrap.collection, DOCS.bootstrap.id)
  const marker = await getDoc(markerRef)
  if (marker.exists()) return { seeded: false, already: true }

  const needsSeed = await collectionIsEmpty(db, COLLECTIONS.categories)
  if (!needsSeed) {
    await setDoc(markerRef, { seededAt: serverTimestamp(), source: 'existing' }, { merge: true })
    return { seeded: false, already: true }
  }

  const batch = writeBatch(db)
  for (const key of LIST_KEYS) {
    for (const item of emptyStore[key] || []) {
      batch.set(doc(db, COLLECTIONS[key], item.id), {
        ...toFirestoreDoc(item),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  }
  batch.set(doc(db, DOCS.settings.collection, DOCS.settings.id), {
    ...toFirestoreDoc(emptyStore.settings),
    updatedAt: serverTimestamp(),
  })
  batch.set(markerRef, {
    seeded: true,
    seededAt: serverTimestamp(),
    source: 'admin-bootstrap',
  })
  await batch.commit()
  return { seeded: true }
}
