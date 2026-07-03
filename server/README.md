# Iqra Digital Library — Node Server

## 1. Overview

A Node/Express REST API that replaces the Google Apps Script backend for the
Iqra Digital Library. It is backed by a Google Sheet used as a lightweight
JSON document store (one tab per entity, `id | timestamp | json_payload`
columns) and Google Drive for file storage, and exposes the same
functionality the GAS Web App exposed via `google.script.run` as plain HTTP
endpoints.

## 2. Prerequisites

- Node 22+
- A Google Cloud project
- A Google Sheet to use as the database

## 3. Google Cloud setup

1. Create or select a GCP project.
2. Enable the Sheets and Drive APIs:
   ```bash
   gcloud services enable sheets.googleapis.com drive.googleapis.com
   ```
   (or via the console: APIs & Services → Enable APIs → search "Google Sheets API" / "Google Drive API").
3. Create a Service Account, generate a JSON key, and save it locally (e.g.
   `server/credentials.json`). **Never commit this file** — it's already
   gitignored.
4. Share the target Google Sheet with the service account's
   `...@...gserviceaccount.com` email as **Editor**.
5. If using a dedicated Drive root folder (`GOOGLE_DRIVE_ROOT_ID`), share that
   folder with the service account as **Editor** too. If you skip this and
   leave the app to create its own root folder, files are owned by the
   service account and count against **its** Drive quota, not a human
   user's — a shared folder avoids that.
6. For end-user auth, create an OAuth 2.0 Client ID (Web application type) in
   the same project and note the Client ID for `GOOGLE_CLIENT_ID`. The
   frontend obtains a Google ID token and sends it as
   `Authorization: Bearer <token>` on every request.

## 4. Install & configure

```bash
cp .env.example .env   # then fill in the values
npm install
```

## 5. Initialize the database

```bash
node scripts/setup.js
```

Idempotent — creates the 6 tabs (`MediaDatabase`, `Categories`, `Favorites`,
`Comments`, `Downloads`, `Users`) with `id | timestamp | json_payload`
headers, and seeds default departments + admin users only on tabs it just
created.

## 6. Run

```bash
npm start
# or: node server.js
```

The process timezone defaults to `Asia/Bangkok`; override with `APP_TZ` in
`.env`.

## 7. API surface

| Group | Mount | Description |
|---|---|---|
| Bootstrap | `/api/bootstrap` | Current user + role + app config for the SPA shell |
| Users | `/api/users` | User/role provisioning |
| Upload | `/api/upload` | File upload to Drive |
| Media | `/api/media` | Media CRUD, search, view/download tracking |
| Categories | `/api/categories`, `/api/departments` | Department/category CRUD |
| Engagement | `/api/favorites`, `/api/media/:id/comments`, `/api/comments` | Favorites + comments |
| Dashboard / export / import | `/api/dashboard`, `/api/export/*`, `/api/import/*` | Aggregations, CSV export/import, PDF report |
| Canva | `/api/canva/thumbnail` | Resolves a Canva design URL to its thumbnail |

## 8. Testing

```bash
npm test
```

Runs `node --test`. Every suite uses a stubbed Sheets/Drive client (or a
stubbed `fetch` for the Canva service) — the test suite never makes a live
Google API or external network call.

## 9. Frontend

`server/public/` (`index.html`, `styles.css`, `app.js`) is the SPA served by
this Express process — `npm start` then open `http://localhost:<PORT>/`. It
was converted from the GAS `HtmlService` frontend; the GAS files at the repo
root are the deployed-until-cutover originals, and the repo-root `assets/`
folder remains a mirror of *those* GAS files (per existing repo convention),
**not** of `server/public/`.

**Auth.** The app is gated by Google Sign-In (GIS). **Ops prerequisite:** the
OAuth 2.0 Client ID used for `GOOGLE_CLIENT_ID` must list the serving
origin(s) — `http://localhost:3001` for dev, plus the production origin —
under **Authorized JavaScript origins** in the GCP console, or the sign-in
button silently fails to render.

**Known limitation.** Google ID tokens live ~1 hour; on expiry the app
returns to the sign-in screen (one click to re-enter). If the GIS script is
blocked (ad-blocker/offline), the sign-in button cannot render — the overlay
title/hint still shows, just without a button.

**Known limitation — the overlay is UX, not access control.** The read
endpoints (`GET /api/media`, `/api/dashboard`, `/api/media/:id` — which
increments `viewCount` — and friends) are anonymously accessible by design:
a request with no `Authorization: Bearer` header is served as an anonymous
Viewer, not rejected. The sign-in overlay only gates the *frontend*; anyone
who calls the API directly bypasses it entirely. Separately, any signed-in
Google account that isn't in the `Users` sheet is granted `DEFAULT_ROLE`
(`Teacher`, i.e. write access) unless `RESTRICT_TO_DOMAIN` is enabled — so in
production, enable `RESTRICT_TO_DOMAIN`/`SCHOOL_DOMAIN` to stop arbitrary
Google accounts from getting write access.

See `server/docs/frontend-smoke-checklist.md` for the manual verification
checklist (covers what a browser + live Google account is needed for; not
automatable in CI).

## 10. Notes / known limitations

- **Fresh start only.** There is no migration path from the old GAS-era
  Sheets data; `scripts/setup.js` creates empty tabs.
- **In-memory locking.** Write locking (`withLock` in `services/sheets.js`) is
  a single-process in-memory queue, the Node equivalent of GAS's
  `LockService`. It is not safe across multiple server instances.
  <!-- ponytail: single-process lock; swap for Redis-backed locking if scaling beyond one process -->
