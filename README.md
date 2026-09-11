# Dorak Admin Panel

Web admin for the Dorak party-game app. Talks to the Dorak REST API.

## Run

```bash
npm install
npm run dev
```

Opens at `http://localhost:5174`. The app calls `/api`; Vite (local) and Vercel (production) proxy that to `https://dorak-backend.vercel.app`.

Login: `admin@dorak.local` / `ChangeMe123!`

Postman: import `postman/Dorak-Local.postman_environment.json` plus the Dorak API collection.

## What is wired

- Auth: login, me, refresh, forgot/reset password, logout
- Dashboard, reports, activity
- CRUD for categories, games, challenges, media, seasons, lineups, banners, helpers, game modes, punishments, packages, coupons, roles, how-to-play
- Players, staff, tickets + replies
- Broadcast notifications + admin inbox + unread badge
- Media upload (`multipart file` → public Supabase URL)
- Optional web FCM via `POST /admin/inbox/register-device`

## Folder structure

```
src/
  config/endpoints.js    API paths
  lib/api/               HTTP client, session, unwrap
  services/admin/        Resource APIs + mappers
  services/fcm/          Web push token registration
  features/              Screens
postman/                 Local Postman environment
```
