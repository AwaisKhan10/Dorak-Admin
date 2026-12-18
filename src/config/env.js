function read(name, fallback = '') {
  return import.meta.env[name] || fallback
}

export const BACKEND_URL = read(
  'VITE_BACKEND_URL',
  'https://dorak-backend-two.vercel.app/api',
)

export const env = {
  // Same-origin /api avoids CORS. Vite proxies locally; Vercel rewrites in production.
  apiUrl: read('VITE_API_URL', '/api'),
  backendUrl: BACKEND_URL,
  appName: read('VITE_APP_NAME', 'Dorak Admin'),
  firebase: {
    apiKey: read('VITE_FIREBASE_API_KEY'),
    authDomain: read('VITE_FIREBASE_AUTH_DOMAIN', 'dorak-646c5.firebaseapp.com'),
    projectId: read('VITE_FIREBASE_PROJECT_ID', 'dorak-646c5'),
    storageBucket: read('VITE_FIREBASE_STORAGE_BUCKET', 'dorak-646c5.firebasestorage.app'),
    messagingSenderId: read('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: read('VITE_FIREBASE_APP_ID'),
    measurementId: read('VITE_FIREBASE_MEASUREMENT_ID'),
    vapidKey: read('VITE_FIREBASE_VAPID_KEY'),
  },
}

export function isFirebaseConfigured() {
  const { apiKey, projectId, appId } = env.firebase
  return Boolean(apiKey && projectId && appId)
}

export function firebaseConfigStatus() {
  const { apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId } = env.firebase
  return {
    apiKey: Boolean(apiKey),
    authDomain: Boolean(authDomain),
    projectId: Boolean(projectId),
    storageBucket: Boolean(storageBucket),
    messagingSenderId: Boolean(messagingSenderId),
    appId: Boolean(appId),
    ready: isFirebaseConfigured(),
  }
}
