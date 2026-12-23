# Findora AI — API Contract

All frontend requests flow through the typed client in `src/lib/api-client.ts`, validated at runtime using Zod schemas and mocked in development/testing via MSW (`src/mocks/`).

Switching to a real backend requires only setting:

- `VITE_API_BASE_URL` (e.g. `https://api.findora.campus.edu`)
- `VITE_ENABLE_MSW=false`

## Conventions

- **Session model:** `httpOnly` cookie sessions (`credentials: 'include'`). No bearer tokens or secrets are stored in `localStorage` or `sessionStorage`.
- **Error envelope:** Non-2xx responses return JSON matching:
  ```json
  {
    "code": "STRING_ERROR_CODE",
    "message": "Human-readable error description",
    "details": { "field": ["Issue"] }
  }
  ```
- **Authorization & Integrity:** Roles (`student`, `moderator`, `admin`), OTP/QR tokens, claim verdicts, and match ranking scores are computed exclusively server-side.
- **Match ranking honesty:** `score` values (`0` to `100`) represent ranking relevance, **never** probability of ownership.

---

## Endpoints

### 1. System Health

- **`GET /api/health`**
  - **Response `200`:**
    ```json
    {
      "status": "ok",
      "service": "findora-api",
      "environment": "demo",
      "timestamp": "2026-12-23T16:00:00.000Z"
    }
    ```

### 2. Authentication & Session (Milestone 2)

- **`GET /api/auth/session`** — Returns current authenticated user or `401` when session is missing/expired.
- **`POST /api/auth/login`** — Authenticates with campus email & password; sets `httpOnly` session cookie.
- **`POST /api/auth/register`** — Registers a student account; sets `httpOnly` session cookie.
- **`POST /api/auth/logout`** — Clears the session cookie.

### 3. Campus Taxonomy & Public Showcase (Milestone 2 / 4)

- **`GET /api/taxonomy/locations`** — Returns the authoritative `Campus > Building > Floor > Room` hierarchy from our database plus item categories. Indoor locations are never inferred from map pins.
- **`GET /api/public/showcase`** — Returns demo metrics and radar preview markers (flagged `isDemo: true`).

### 4. Dashboard, Reporting & Location Privacy

- **`GET /api/dashboard/overview`** — Returns student KPI counts and recent ranked matches.
- **`GET /api/items`** — Lists items with server-enforced location privacy:
  - Authorized viewers (report owner, `moderator`, `admin`) receive `canViewPreciseLocation: true` along with `floorId`, `floorName`, `roomId`, `roomName`, `outdoorPin`, and `locationPhotoUrl`.
  - Other viewers receive `canViewPreciseLocation: false` and building-level location only (`campusName`, `buildingName`); `floorId`, `floorName`, `roomId`, `roomName`, `outdoorPin`, and `locationPhotoUrl` are omitted from the JSON payload by the server.
- **`GET /api/items/:id`** — Returns item details with the same server-enforced coordinate & contact redaction rules.
- **`GET /api/reports/mine`** — Returns authenticated student's own reports (with full location fields since the viewer is the owner).
- **`POST /api/reports`** — Submits a lost or found report (supports `Idempotency-Key`, indoor taxonomy IDs, optional `outdoorPin: { lat, lng, accuracyMeters?, source }`, and optional `locationPhotoUrl`).
- **`PATCH /api/reports/:id`** — Edits an active report owned by the current user.
- **`POST /api/reports/:id/withdraw`** — Withdraws an active report.
- **`POST /api/uploads`** — Uploads an item or found-location photo (`multipart/form-data`, JPEG/PNG/WebP `<= 5 MB`), returning `{ assetId, url, mimeType, sizeBytes }`.

### 5. AI Matching & Smart Search (Phase 2 · Milestone 1)

- **`POST /api/reports/:id/ai-jobs`**
  - Enqueues an asynchronous AI matching job for a saved report.
  - **Response `202`:** `{ jobId, reportId, status: 'queued' | 'processing' | 'done' | 'failed', createdAt }`
- **`GET /api/ai-jobs/:jobId`**
  - Polls the AI job lifecycle state.
  - **Response `200`:** `{ jobId, reportId, status, matchCount, errorMessage? }`
- **`GET /api/matches`** (`?reportId=&status=&page=&pageSize=`)
  - Returns server-ranked candidate matches (`rankingScore` 0–100 relevance only, never ownership probability) and server-computed signals (`imageSimilarity`, `textRelevance`, `locationCompatibility`, `temporalProximity`), plus public-safe found item preview.
- **`GET /api/matches/:matchId`**
  - Returns side-by-side `lostItem` and `foundItem` (contact & private identifying details omitted), `distanceMeters`, server `signals`, and `explanationPoints: string[]`.
- **`GET /api/search`** (`?q=&type=&category=&campusId=&buildingId=&dateFrom=&dateTo=&page=&pageSize=`)
  - Natural-language and structured search over public-safe campus items. Supports `AbortSignal` request cancellation.
- **`GET /api/search/suggestions`** (`?q=`)
  - Returns `{ suggestions: string[] }` for debounced search autocomplete.
