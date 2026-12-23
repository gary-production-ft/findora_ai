<div align="center">

<img src="docs/findora-banner.svg" alt="Findora AI — Campus Recovery Intelligence" width="100%" />

# Findora AI

**AI-Powered Campus Lost & Found Platform**

[![TypeScript Strict](<https://img.shields.io/badge/TypeScript-Strict%20(no%20any)-3178C6?style=flat-square&logo=typescript&logoColor=white>)](tsconfig.app.json)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=101421)](package.json)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)
[![Vitest](https://img.shields.io/badge/Vitest-35%20Passing-6E9F18?style=flat-square&logo=vitest&logoColor=white)](vitest.config.ts)
[![Playwright](https://img.shields.io/badge/Playwright-4%20E2E%20Passing-2EAD33?style=flat-square&logo=playwright&logoColor=white)](playwright.config.ts)
[![Accessibility](https://img.shields.io/badge/WCAG%202.2-AA%20%2B%20Axe-FF488B?style=flat-square)](e2e/phase1-baseline.spec.ts)

</div>

---

## Table of Contents

- [Overview & Milestone Status](#overview--milestone-status)
- [System Architecture](#system-architecture)
- [End-to-End Recovery Workflow](#end-to-end-recovery-workflow)
- [AI Matching & Smart Search Dataflow](#ai-matching--smart-search-dataflow)
- [Location Intelligence & Privacy Boundary](#location-intelligence--privacy-boundary)
- [Security & Honesty Principles](#security--honesty-principles)
- [Tech Stack & Folder Structure](#tech-stack--folder-structure)
- [Getting Started & Environment Variables](#getting-started--environment-variables)
- [Scripts & Quality Gates](#scripts--quality-gates)

---

## Overview & Milestone Status

Findora AI is built with a strict feature-based frontend architecture, runtime Zod schema validation on every API boundary, MSW v3 mock services for zero-backend development, and WCAG 2.2 AA accessibility across a Cerebrium-inspired dark technical design system (`#101421` background, `#22273E` surface, `#FF488B` primary with `#101421` contrast ink).

| Phase & Milestone         | Scope                                                                                                                                                                           | Status                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| **Phase 1 · M1–M4**       | Foundation, design tokens, UI kit, public site + lazy Campus Radar, `httpOnly`-style auth, Student Shell, Overview, Report Wizard, Item views                                   | Complete                                           |
| **Phase 2 · Milestone 1** | Pluggable AI processing step (`queued` → `processing` → `done` / `failed`), `/student/matches` & detail signals, `/student/search` with URL filters & `AbortController`         | Complete                                           |
| **Phase 2 · Milestone 2** | DB-backed `Campus > Building > Floor > Room` cascade, lazy Google Maps (`AdvancedMarkerElement`), explicit GPS-on-click, found-location photo upload, server coordinate privacy | Complete                                           |
| **Phase 2 · Milestone 3** | Claim submission, server-owned claim state machine, QR + OTP dual-verified `/student/handover/:handoverId`, recovery history                                                    | Planned ([docs/known-gaps.md](docs/known-gaps.md)) |
| **Phase 2 · Milestone 4** | Real-time WebSocket notifications + polling fallback, full `en`/`mr`/`hi` localization, voice search adapter, grounded AI assistant                                             | Planned ([docs/known-gaps.md](docs/known-gaps.md)) |

---

## System Architecture

Features are isolated under `src/features/<name>` and may only import from other features via their public `index.ts` barrel (enforced by ESLint `no-restricted-imports`). All server communication flows through `src/lib/api-client.ts` with Zod runtime validation.

```mermaid
flowchart TB
    subgraph UI["Presentation & App Shell (src/app + src/components)"]
        Router["React Router v8\nLazy Route Chunks"]
        Public["PublicLayout\nLanding · Features · How It Works\nLazy CampusRadar"]
        Student["StudentLayout\nSidebar + 360px Mobile Drawer\nProtectedRoute (Role Guard)"]
        SharedUI["Shared UI & 5-State Feedback\nButton · Input · Select · Dialog · Drawer\nLoading · Empty · Error · Offline · 403"]
    end

    subgraph Features["Feature Modules (src/features/* — Public index.ts Only)"]
        Auth["auth\nLogin · Register · Session"]
        Reporting["reporting\nPluggable Wizard · Draft Store\nMy Reports (Edit/Withdraw)"]
        Location["location\nLocationPicker · Lazy OutdoorMapCanvas"]
        Matches["matches\nAiProcessingStep · Match List & Detail"]
        Search["search\nSmartSearch · Debounced Suggestions"]
        Items["items & dashboard\nOverview · Campus Feed · Detail"]
    end

    subgraph Transport["Typed API Boundary (src/lib)"]
        Client["apiRequest() + Zod Schemas\ncredentials: 'include' · 401 Handler"]
        MSW["MSW v3 Worker / Node Server\nsrc/mocks/handlers/* + demoDb"]
        RealAPI["Production Backend\nVITE_API_BASE_URL (VITE_ENABLE_MSW=false)"]
    end

    Router --> Public
    Router --> Student
    Public --> SharedUI
    Student --> SharedUI
    Student --> Auth
    Student --> Reporting
    Student --> Matches
    Student --> Search
    Student --> Items
    Reporting --> Location
    Reporting --> Matches

    Auth --> Client
    Reporting --> Client
    Matches --> Client
    Search --> Client
    Items --> Client

    Client -->|"Dev / Test"| MSW
    Client -->|"Production"| RealAPI
```

---

## End-to-End Recovery Workflow

Every report is persisted before asynchronous AI matching runs—ensuring a slow or unavailable AI service never loses a student's submission.

```mermaid
flowchart LR
    Start(["Student Action"]) --> Choice{"Lost or Found?"}
    Choice -->|"Lost"| Lost["Report Lost Wizard\nInfo + Photos"]
    Choice -->|"Found"| Found["Report Found Wizard\nInfo + Photos +\nPrivate Verification Clue"]

    Lost --> Loc["Location Step\nDB Hierarchy: Campus > Building > Floor > Room\n+ Optional Outdoor Pin & Photo"]
    Found --> Loc

    Loc --> Time["Date & Time Step\nFuture Timestamps Rejected"]
    Time --> Review["Review & Submit\nIdempotency-Key Lock"]
    Review --> Save["POST /api/reports\nReport Saved Safely"]

    Save --> AiJob["POST /api/reports/:id/ai-jobs\nStep 5: queued -> processing"]
    AiJob -->|"done"| MatchList["/student/matches\nRanked Candidates (0-100 Relevance)"]
    AiJob -->|"failed / slow"| SafeFallback["Report Remains Safe in /student/reports\nRetry AI Anytime"]

    MatchList --> MatchDetail["/student/matches/:matchId\nSide-by-Side + Server Signals"]
    MatchDetail --> Claim["Submit Claim (M3)\nServer State Machine"]
    Claim --> Handover["QR + OTP Handover (M3)\nRecovery History Updated"]
```

---

## AI Matching & Smart Search Dataflow

Match scores are **ranking signals computed exclusively on the server**—never probability of ownership, and never calculated on the client. Smart Search syncs all filters in the URL and aborts stale in-flight requests.

```mermaid
sequenceDiagram
    autonumber
    actor Student
    participant Wizard as ReportWizardPage
    participant Search as SmartSearchPage
    participant API as Typed ApiClient (Zod)
    participant Server as MSW / Backend API

    Student->>Wizard: Submit Lost/Found Report
    Wizard->>API: POST /api/reports (Idempotency-Key)
    API->>Server: Validate & Persist Item
    Server-->>Wizard: 201 Created (reportId, referenceCode)

    Wizard->>API: POST /api/reports/:id/ai-jobs
    API->>Server: Enqueue AI Matching Job
    Server-->>Wizard: 202 Accepted (jobId, status: queued)

    loop Poll until done or failed
        Wizard->>API: GET /api/ai-jobs/:jobId
        API->>Server: Check Job State
        Server-->>Wizard: status: processing -> done (or failed)
    end

    Student->>Search: Type Natural-Language Query
    Search->>Search: Debounce (280ms) + Sync URL ?q=...
    Search->>API: GET /api/search?q=... (AbortSignal)
    Note over Search,API: Previous in-flight request aborted automatically
    API->>Server: Filter Public-Safe Items
    Server-->>Search: Validated Results + Interpretation
```

---

## Location Intelligence & Privacy Boundary

`Campus > Building > Floor > Room` comes strictly from our database (`/api/taxonomy/locations`). Google Maps is lazy-loaded strictly as outdoor context and never overwrites indoor selections.

```mermaid
flowchart TD
    User["User on Location Step"] --> Hierarchy["1. Select DB Hierarchy\nCampus -> Building -> Floor -> Room\n(Changing parent clears children)"]
    User --> MapChoice{"Want Outdoor Pin?"}

    MapChoice -->|"Click 'Use current location'"| GPS["One-shot navigator.geolocation.getCurrentPosition\n(No background watchPosition)"]
    MapChoice -->|"Drag Marker / Click Map"| Maps["Lazy-Loaded Google Maps\n@googlemaps/js-api-loader + AdvancedMarkerElement"]
    MapChoice -->|"GPS Denied / Offline / No Key"| Manual["Keyboard Coordinate Inputs & Nudge Buttons\nManual Taxonomy Always Works"]

    GPS -->|"Success"| Pin["Outdoor Pin { lat, lng, accuracyMeters, source }"]
    GPS -->|"Denied / Error"| Manual
    Maps -->|"Success"| Pin
    Maps -->|"Load Failed"| Manual

    Hierarchy --> Submit["POST /api/reports"]
    Pin --> Submit

    Submit --> Gate{"Server Authorization Check\nOwner, Moderator, or Admin?"}
    Gate -->|"Authorized"| Full["Returns floor, room, outdoorPin & locationPhotoUrl"]
    Gate -->|"Other Students"| Redacted["Server Omits floor, room, coordinates & privateDetail\nBuilding-level campus & building only"]
```

---

## Security & Honesty Principles

- **Server-enforced privacy:** Reporter contact info, `privateDetail` verification clues, and precise coordinates/room details for unauthorized viewers are omitted by the server/MSW projection (`toPublicItem`), not merely hidden in CSS.
- **No client-side tokens or secrets:** Authentication uses `httpOnly` cookie semantics (`credentials: 'include'`) and never writes tokens to `localStorage` or `sessionStorage`.
- **Non-probabilistic match ranking:** Ranking scores (`0–100`) and channel breakdowns (`imageSimilarity`, `textRelevance`, `locationCompatibility`, `temporalProximity`) are always labelled as ranking relevance—never ownership probability.
- **Explicit demo labelling:** Seeded items, metrics, and demo credentials carry visible `Demo data` badges.

---

## Tech Stack & Folder Structure

- **Core:** React 19, TypeScript 6 (`strict: true`, `noImplicitAny`, `noUncheckedIndexedAccess`), Vite 8, Tailwind CSS v4
- **UI & Motion:** Radix UI primitives, Lucide icons, `class-variance-authority`, Motion (`reducedMotion="user"`)
- **State & Forms:** TanStack Query v5 (server state), Zustand v5 (client UI/draft state), React Hook Form + Zod v4
- **Localization & Maps:** `i18next` + `react-i18next`, `@googlemaps/js-api-loader`
- **Quality & Testing:** ESLint, Prettier, Vitest + Testing Library, MSW v3, Playwright + `@axe-core/playwright`, GitHub Actions CI

```text
lost&found/
├── .github/workflows/ci.yml        # CI: typecheck, lint, format:check, test, build
├── docs/
│   ├── api-contract.md             # Endpoint & Zod contract documentation
│   ├── findora-banner.svg          # Animated dark technical README banner
│   └── known-gaps.md               # Deferred Milestone 3 & 4 scope tracker
├── e2e/                            # Playwright + axe-core E2E specs
├── public/mockServiceWorker.js     # MSW v3 service worker
└── src/
    ├── app/                        # Router, providers, layouts
    ├── components/                 # Shared UI primitives & 5-state boundaries
    ├── features/
    │   ├── auth/                   # Login, register, ProtectedRoute, session hook
    │   ├── dashboard/              # Student overview KPIs & recent matches
    │   ├── dev-preview/            # /dev/components (excluded from prod builds)
    │   ├── items/                  # Campus item feed & privacy-aware detail view
    │   ├── location/               # LocationPicker & lazy OutdoorMapCanvas
    │   ├── matches/                # AiProcessingStep, /student/matches & detail
    │   ├── public-site/            # Landing, Features, How It Works, CampusRadar
    │   ├── reporting/              # Pluggable ReportWizardPage & MyReportsPage
    │   └── search/                 # SmartSearchPage with URL filters & AbortSignal
    ├── i18n/                       # i18next config & locale bundles (en, hi)
    ├── lib/                        # api-client, config, motion, validation-i18n
    ├── mocks/                      # MSW browser/node setup, demoDb, handlers
    ├── stores/                     # Client-only UI state (mobile drawer)
    └── styles/tokens.css           # Cerebrium-inspired dark design tokens
```

---

## Getting Started & Environment Variables

### Prerequisites

- **Node.js** 24+
- **pnpm** 10+

### Local Setup

```bash
pnpm install
cp .env.example .env
pnpm dev
```

In development (`import.meta.env.DEV`), the component playground is available at `/dev/components` and is automatically tree-shaken out of production builds.

### Environment Variables

| Variable                   | Default  | Description                                                                                                                        |
| -------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`        | `""`     | Base URL for the backend API (empty uses same-origin `/api`).                                                                      |
| `VITE_ENABLE_MSW`          | `"true"` | Set to `"true"` to enable Mock Service Worker (`public/mockServiceWorker.js`). Set to `"false"` when connecting to a real backend. |
| `VITE_DEFAULT_LOCALE`      | `"en"`   | Default UI locale (`en`, `hi`, or `mr`).                                                                                           |
| `VITE_GOOGLE_MAPS_API_KEY` | `""`     | Optional Google Maps JavaScript API key for outdoor campus pin context.                                                            |

### Google Maps API Key Security

1. In Google Cloud Console, enable **Maps JavaScript API** only.
2. Under **Application restrictions**, select **Websites (HTTP referrers)** and list only your authorized domains (for example `https://findora.campus.edu/*` and `http://localhost:5173/*` for local development).
3. Never commit a real key into `.env.example` or source code. If the key is omitted or fails to load, Findora falls back to manual keyboard coordinate entry and the database-backed indoor location hierarchy.

---

## Scripts & Quality Gates

| Command             | Description                                                            |
| ------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`          | Start Vite dev server                                                  |
| `pnpm typecheck`    | Run TypeScript strict type-checking (`tsc -b --noEmit`)                |
| `pnpm lint`         | Run ESLint (strict TypeScript + feature-import boundary rules)         |
| `pnpm format:check` | Verify Prettier formatting                                             |
| `pnpm test`         | Run Vitest + Testing Library unit & integration tests                  |
| `pnpm test:e2e`     | Run Playwright end-to-end & `@axe-core/playwright` accessibility tests |
| `pnpm build`        | Build production bundle into `dist/`                                   |
