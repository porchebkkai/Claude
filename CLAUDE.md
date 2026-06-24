# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## What this project is

A Google Apps Script Web App that serves as a digital media library for Iqra Muslim School. It is deployed from the Google Apps Script editor (or via `clasp`). There is no local build step, no npm, and no test runner — the runtime is Google Apps Script (V8) running inside Google's infrastructure.

---

## Development workflow

**Push changes to the editor:**
```bash
clasp push
```

**Open the editor in a browser:**
```bash
clasp open
```

**Pull the current editor state locally:**
```bash
clasp pull
```

**View live logs (Stackdriver):**
```bash
clasp logs --watch
```

`clasp` requires a one-time `clasp login`. The `.clasp.json` in the root already contains the bound `scriptId`; do not change it unless you are targeting a different deployment.

> The `assets/` folder (`assets/styles.css`, `assets/app.js`) is **not deployed** — it is a readable mirror of `Styles.html` / `JavaScript.html` for local review. Never paste it into the Apps Script editor.

---

## Runtime constraints

- **No `import`/`require`**: Apps Script is a single-runtime environment. All `.gs` files share one global scope — functions are globally available without imports.
- **No `npm` packages**: Only the built-in Apps Script services (`SpreadsheetApp`, `DriveApp`, `HtmlService`, `LockService`, etc.) and CDN libraries loaded in HTML files (Tailwind, Chart.js, SweetAlert2, QRCode.js, Font Awesome).
- **HTML templating**: CSS and client JS live in `Styles.html` and `JavaScript.html` and are injected into `Index.html` via `<?!= include('Styles') ?>` / `<?!= include('JavaScript') ?>`. Page views are `<template>` blocks inside the `*Page.html` files.
- **Client↔server communication**: `google.script.run` only (wrapped in Promise helpers in `JavaScript.html`). All server-side functions called from the client must be top-level named functions in a `.gs` file.
- **Concurrency**: All multi-step writes to Sheets must be wrapped in `LockService.getScriptLock()` (pattern already used in `Database.gs`).

---

## Architecture

```
Browser SPA
  Index.html (shell: sidebar + header)
    ├── Styles.html       → Tailwind config + custom CSS
    ├── JavaScript.html   → router, api.* wrappers, page controllers, helpers
    └── *Page.html        → <template> fragments cloned by the router

google.script.run  ←→  Apps Script backend
  Code.gs           doGet(), include(), getBootstrapData()
  Config.gs         Single source of truth for all constants (CONFIG object)
  Auth.gs           getCurrentUser(), getUserRole(), requireRole()
  Database.gs       Sheet read/write/lock primitives, rowToObject()
  MediaService.gs   saveMediaData(), getMediaList(), searchMedia(), updateMedia(), deleteMedia()
  DriveService.gs   uploadFile(), folder creation, sharing, thumbnail URLs
  Dashboard.gs      getDashboardData() aggregations
  Categories.gs     Department CRUD
  Engagement.gs     Favorites, comments, view/download tracking
  ImportExport.gs   CSV export/import, PDF report
  Setup.gs          initDatabase() — run once to create sheets and seed data
```

**Key invariants:**
- `Config.gs` (`CONFIG`) is the single source of truth. No magic strings anywhere else.
- `MEDIA_COLUMNS` defines the physical column order in `MediaDatabase`. **Never reorder existing columns** — only append new ones to the end.
- Every server function exposed to the client must validate permissions via `requireRole()` before mutating data.
- `Database.gs` is the only layer that touches `SpreadsheetApp` directly; all other `.gs` files call through it.

---

## Configuration (Config.gs)

The `CONFIG` object is the only file you should need to edit for most administrative changes:

| Key | Purpose |
|---|---|
| `ADMIN_EMAILS` | Hardcoded admin bootstraps (always treated as Admin) |
| `RESTRICT_TO_DOMAIN` / `SCHOOL_DOMAIN` | Domain-lock the app to school accounts |
| `ALLOWED_EXTENSIONS` / `MAX_FILE_SIZE` | Upload security policy |
| `DEFAULT_ROLE` | Role given to unregistered users |
| `MEDIA_TYPES` / `TYPE_FOLDERS` | Supported media types and their Drive sub-folders |

---

## Database (Google Sheets)

Six sheets, created by `initDatabase()`:

| Sheet | Purpose |
|---|---|
| `MediaDatabase` | Primary media table (13 columns, see `SHEET_SCHEMA.md`) |
| `Categories` | Department / subject-group list |
| `Favorites` | Per-user bookmarks |
| `Comments` | Reviews with 1–5 star rating |
| `Downloads` | Analytics log for opens and downloads |
| `Users` | Role provisioning; admins in `ADMIN_EMAILS` bypass this |

For a standalone (non-bound) script, set the `SPREADSHEET_ID` Script Property and `Database.gs` will use it via `PropertiesService`.

---

## Extending the system

- **New media type**: add to `CONFIG.MEDIA_TYPES` and `CONFIG.TYPE_FOLDERS`, then add an icon case in `typeIcon()` in `JavaScript.html`.
- **New column**: append to `CONFIG.MEDIA_COLUMNS` and `CONFIG.MEDIA_HEADERS` (same index). Never insert in the middle.
- **New page**: create `YourPage.html` with a `<template id="yourPage-template">`, register it in the `PAGES` map in `JavaScript.html`, and add a sidebar nav entry in `Index.html`.
- **New backend service**: create a new `*.gs` file, expose thin top-level functions that call `requireRole()` first, then delegate to your service logic.
