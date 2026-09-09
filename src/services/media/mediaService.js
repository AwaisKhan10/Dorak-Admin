import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { STORAGE_FOLDERS } from '@/config/collections'
import { isFirebaseConfigured } from '@/config/env'
import { getFirebaseStorage } from '@/lib/firebase/storage'

function extensionOf(file, fallback = 'bin') {
  const fromName = file?.name?.split('.').pop()
  if (fromName) return fromName.toLowerCase()
  const fromType = file?.type?.split('/')[1]
  return fromType || fallback
}

function randomId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export async function uploadMediaFile(file, folder = STORAGE_FOLDERS.uploads) {
  const storage = getFirebaseStorage()
  if (!storage || !file) return null
  const path = `${folder}/${randomId()}.${extensionOf(file)}`
  const fileRef = ref(storage, path)
  await uploadBytes(fileRef, file, { contentType: file.type || undefined })
  return getDownloadURL(fileRef)
}

export async function uploadDataUrl(dataUrl, folder = STORAGE_FOLDERS.uploads, name = 'upload') {
  if (!dataUrl?.startsWith('data:')) return dataUrl
  const [meta, data] = dataUrl.split(',')
  const mime = meta.match(/data:(.*?);/)?.[1] || 'application/octet-stream'
  const binary = atob(data)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  const file = new File([bytes], name, { type: mime })
  return uploadMediaFile(file, folder)
}

export async function resolveAssetValue(value, folder = STORAGE_FOLDERS.uploads) {
  if (!isFirebaseConfigured() || typeof value !== 'string') return value
  if (value.startsWith('data:')) return uploadDataUrl(value, folder)
  return value
}

export function formatFileSize(bytes) {
  const mb = Math.max(bytes / (1024 * 1024), 0.1)
  return `${mb.toFixed(1)} MB`
}
