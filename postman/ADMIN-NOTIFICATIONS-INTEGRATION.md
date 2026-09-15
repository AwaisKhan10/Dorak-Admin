# Dorak Admin Panel — Notifications Integration

Live API: `https://dorak-backend.vercel.app/api`  
Local API: `http://localhost:3000/api`  
Admin web: `https://dorak-admin.vercel.app`

## Contract

1. Send Notification → `POST /admin/notifications` (alias `/admin/notifications/send`) with `delivery: "now"` for immediate tray push. Do not default to `schedule`.
2. After send, read `data.delivered` and `data.pushResult` (`sent`, `failed`, `tokens`, `reason`, `errors`). Show them honestly — no fake success.
3. Status `Sent` = broadcast accepted + inbox rows. Tray push success = first number of `delivered` > 0 (e.g. `1 / 1`).
4. Map `pushResult.reason`:
   - `ok` → push delivered to at least one device
   - `no_device_tokens` → no player FCM registered
   - `firebase_unavailable` → server Firebase not configured
   - `all_tokens_failed` → FCM rejected tokens
5. List **Delivered** column = API `broadcast.delivered` string.
6. Optional: `GET /health` — if `firebase.ready === false`, banner: “Push disabled: server Firebase not ready”.
7. Creates of games/categories/seasons/challenges/banners/packages/coupons already notify players — no extra notify call.
8. Base URL must be the backend API (`…/api`), not the admin site origin.

## Auth

`POST /auth/login` → Bearer token on `/admin/*`.  
401 → `POST /auth/refresh` once, else logout.

## Send body

```json
{
  "title": "Summer Sale — 20% off",
  "body": "Open the store and grab your pack.",
  "audience": "All users",
  "delivery": "now"
}
```

## Response shape

```json
{
  "success": true,
  "message": "Notification created",
  "data": {
    "id": 21,
    "status": "Sent",
    "delivered": "1 / 1",
    "targeted": "1",
    "failed": "0",
    "pushResult": {
      "sent": 1,
      "failed": 0,
      "tokens": 1,
      "reason": "ok",
      "errors": []
    }
  }
}
```

`delivered` = `FCM_successes / device_tokens`.
