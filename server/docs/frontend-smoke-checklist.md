# Frontend manual smoke checklist

This is a manual checklist for an operator with a real `.env`, a real Google
Sheet, a real Google account, and a browser. It covers what the automated
test suite and CI cannot: live Google Sign-In, live Sheets/Drive writes, and
actual rendering. Run it once against a fresh deploy (and again after any
frontend or auth-related change) before treating the deployment as verified.

- [ ] **1. Anonymous visit.** Load the app signed out — the sign-in overlay
      blocks the app and the Google button renders. (Requires the serving
      origin to be registered; if the button is missing, check **Authorized
      JavaScript origins** in the GCP console and rule out an ad-blocker.)
- [ ] **2. Sign in as an `ADMIN_EMAILS` account.** App boots; header chip
      shows the correct email and role.
- [ ] **3. Role gating.** Sign in as a non-provisioned account → role is
      Teacher (`DEFAULT_ROLE`). Sign in as a Users-sheet Viewer → Upload and
      Categories nav entries are hidden; a `?page=upload` deep-link bounces
      to the dashboard with a permission toast.
- [ ] **4. Dashboard.** All 4 stat cards populate; the doughnut and line
      charts render. Toggling dark mode re-renders the charts. While signed
      in, toggle TH/EN and confirm every visible string switches, then sign
      out and confirm the sign-in overlay renders in the language you left
      it in (`initLang` runs before the sign-in gate).
- [ ] **5. Repository.** Search is debounced; each filter works; pagination
      works; card/table view toggles. The favorite heart toggles and
      persists after a reload.
- [ ] **6. Detail modal.** Opens; `viewCount` increments (verify in the
      Sheet); the QR code renders; comments load newest-first; a comment
      with a star rating posts; Open/Download buttons work and log to the
      Downloads sheet with the correct action.
- [ ] **7. Upload — file mode.** A disallowed extension is rejected with a
      toast. A valid file shows staged progress, lands in the correct Drive
      type folder, creates a record in the Sheet, and redirects to the
      repository.
- [ ] **8. Upload — link mode.** A Canva URL auto-fills the thumbnail (or
      falls back silently/with an info toast). Save creates a Link record.
- [ ] **9. Edit / delete.** Edit media via the SweetAlert form as Teacher.
      Delete as Admin — the Drive file is trashed. Delete as Teacher — a 403
      permission toast appears and the token is **not** cleared (the app
      stays signed in).
- [ ] **10. Categories.** Add a category — a duplicate name is rejected with
      the exact expected message; the new category appears in filters.
      Delete as Admin.
- [ ] **11. Reports.** All 3 charts render. The PDF downloads/opens with
      Thai text rendering correctly. The CSV export opens with Thai intact
      (UTF-8).
- [ ] **12. Settings.** Account info is correct. CSV export → import
      round-trips with sane counts. Sign-out returns to the overlay.
- [ ] **13. Token lifecycle.** Tamper with the `iqra-token` value in
      DevTools → the next API call reloads to the sign-in screen. Set a
      structurally-valid-but-expired JWT → reload goes straight to sign-in
      with **no** API call made (client-side `exp` check).
- [ ] **14. Repo hygiene.** `cd server && npm test` is green. `git status`
      shows no GAS-file changes beyond the pre-existing uncommitted ones.
