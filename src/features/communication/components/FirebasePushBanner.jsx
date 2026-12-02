import { useEffect, useState } from 'react'
import { endpoints } from '@/config/endpoints'
import { httpClient } from '@/lib/api/httpClient'

/**
 * Shows a banner when GET /health reports firebase.ready === false.
 */
export function FirebasePushBanner() {
  const [firebase, setFirebase] = useState(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const payload = await httpClient.get(endpoints.health)
        if (cancelled) return
        setFirebase(payload?.firebase ?? payload?.data?.firebase ?? null)
      } catch {
        if (!cancelled) setFirebase(null)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (!firebase || firebase.ready !== false) return null

  return (
    <div
      role="status"
      style={{
        margin: '0 0 12px',
        padding: '10px 14px',
        borderRadius: 10,
        background: '#fef3c7',
        border: '1px solid #f59e0b',
        color: '#92400e',
        fontSize: 13,
        fontWeight: 500,
      }}
    >
      Push disabled: server Firebase not ready
      {firebase.projectId ? ` (project ${firebase.projectId})` : ''}. Inbox can still be saved; tray push will stay 0 / N until backend FIREBASE_* is fixed.
    </div>
  )
}
