# SUTRAF — Algerian Public Transport App (Presentation Demo)

Mobile-first frontend demonstration of an Algerian urban and intercity public transport companion built with **SvelteKit 3**, **Svelte 5**, **JavaScript**, **Tailwind CSS 4**, **shadcn-svelte**, and **MapLibre GL JS**.

- **Live Demo:** https://sutraf-app-presentation-demo.vercel.app/
- **Repository:** https://github.com/M1nWh0/SUTRAF-app-presentation-demo

> **Presentation Disclaimer:** SUTRAF is a demonstration and portfolio application. It is **not** connected to any real transport agency, backend database, or live vehicle feed. All routes, timetables, buses, drivers, vehicle positions, and arrival estimates are simulated mock data persisted only in your browser's `localStorage`.

---

## Purpose and Scope

SUTRAF showcases a unified transport experience tailored to Algeria's **69 wilayas (`01`–`69`) and 135 demo cities/localities**, switching seamlessly between **English (LTR)** and **Arabic (RTL)** as well as **Light** and **Dark** themes inside a mobile-first 430px presentation frame.

The application lets reviewers explore three linked perspectives within the same browser session:

1. **Passenger** (`/passenger`) — Browse urban bus lines and intercity corridors, inspect road-following or schematic route maps, view live simulated bus telemetry and stop ETAs, pick your wilaya/city manually or via optional browser geolocation, record a local `"I'll wait here"` boarding stop intent, and preview the camera permission UX for the Urban Card scanner.
2. **Driver** (`/driver`) — View assigned trips on an interactive route map alongside telemetry (`speedKmh`, compass heading, distance travelled, next stop ETA) and control the simulation lifecycle (`Start`, `Pause`, `Resume`, `Finish`, `Reset`).
3. **Admin** (`/admin`) — Inspect dataset integrity counters, create/edit/delete stops, urban lines, intercity routes, buses, drivers, and trips, generate road-following route geometry via OSRM with optional shaping points, monitor all simulated buses simultaneously on a map, adjust expected speeds (`km/h`), and reset back to the seed dataset.

### Demo Workspace Access

The landing page (`/`) includes quick workspace links and a sample login form to illustrate role switching:

| Role      | Username    | Password      | Path         |
| --------- | ----------- | ------------- | ------------ |
| Passenger | `passenger` | `sutraf-demo` | `/passenger` |
| Driver    | `driver`    | `sutraf-demo` | `/driver`    |
| Admin     | `admin`     | `sutraf-demo` | `/admin`     |

_(These fixed credentials exist purely to demonstrate separate role views; there is no server-enforced authentication or authorization.)_

---

## Architecture Overview

- **Domain & Simulation (`src/lib/domain/`):** Pure JavaScript modules defining GeoJSON `[longitude, latitude]` models (`models.js`), referential validation (`validation.js`), polyline Haversine math and stop projection (`geometry.js`), and wall-clock time-based vehicle simulation (`simulation.js`). Bus positions and stop ETAs are derived on the fly from `startedAt`, `elapsedBeforeCurrentRunMs`, and `speedKmh` without periodic storage writes.
- **Data, Seed & Migrations (`src/lib/data/`, `src/lib/repositories/`):** Covers 69 Algerian wilayas and 135 cities (`algeria-locations.js`), precomputed OSRM geometries for 9 priority routes plus 2 intentional schematic baselines (`precomputed-osrm-routes.js`), and browser persistence under `localStorage['sutraf.dataset.v1']` (`persistence.js`, `migration.js`, `transport-repository.js`). Older schema `v1` payloads migrate automatically to schema `v2`, preserving custom records and tracking explicit deletions across reloads.
- **Services & Reactive Stores (`src/lib/services/`, `src/lib/stores/`):** Validation-guarded domain mutations (`transport-service.js`), OSRM HTTP client with timeout and automatic schematic fallback (`routing-service.js`), `$state.raw` reactive store with cross-tab `storage` event synchronization (`transport.svelte.js`), and language/RTL/area preferences (`preferences.svelte.js`).
- **Shared Map & UI Shell (`src/lib/components/`):** `TransitMap.svelte` lazy-loads MapLibre GL JS and its bundled WebWorker, keeps route/stop/vehicle overlays independent from raster tile availability, and degrades gracefully offline (`navigator.onLine === false` or tile errors) without hiding transport data.

---

## Project Structure

```text
├── src/
│   ├── app.html                  # Document shell & viewport meta
│   ├── lib/
│   │   ├── components/
│   │   │   ├── map/              # Shared MapLibre component (TransitMap.svelte)
│   │   │   ├── passenger/        # AreaSelectorSheet, CityPickerDialog, QrScannerDialog
│   │   │   ├── shell/            # AppHeader, BottomNav, AppFooter, AdminPageHeader, MobileFrame
│   │   │   └── ui/               # shadcn-svelte / bits-ui primitives
│   │   ├── config/               # Demo credentials & MapLibre tile/offline config
│   │   ├── data/                 # 69-wilaya dataset, precomputed OSRM routes, seed factory
│   │   ├── domain/               # Models, validation, Haversine geometry, timestamp simulation
│   │   ├── i18n/                 # Synchronized English & Arabic translation dictionaries
│   │   ├── repositories/         # localStorage persistence, schema v2 migration, repository
│   │   ├── services/             # Domain operations CRUD & OSRM routing client
│   │   └── stores/               # Svelte 5 reactive transport & preference stores
│   └── routes/
│       ├── +layout.svelte        # Root shell, theme watcher, preferences & sync init
│       ├── +page.svelte          # Landing / demo workspace selector
│       ├── passenger/            # Home, Urban, Intercity, Profile
│       ├── driver/               # Assigned route map console & Profile
│       └── admin/                # Overview, Routes & Stops Editor, Fleet, Simulation Monitor
├── static/                       # Static public assets
├── .env.example                  # Optional MapLibre and OSRM endpoint overrides
├── package.json                  # Scripts & dependencies (pnpm)
└── vite.config.js                # SvelteKit 3 + Tailwind CSS 4 + @sveltejs/adapter-vercel + Vitest
```

---

## Technology Stack

- **Framework:** SvelteKit (`@sveltejs/kit@^3.2.0`), Svelte 5 (`runes` mode, JavaScript-only)
- **Styling & UI:** Tailwind CSS 4 (`@tailwindcss/vite`), `shadcn-svelte`, `bits-ui`, `@lucide/svelte`, `mode-watcher`
- **Maps & Routing Geometry:** `maplibre-gl` (configurable OpenStreetMap raster layer + GeoJSON vector overlays), OSRM HTTP API (`router.project-osrm.org` or custom server)
- **Testing & Quality:** Vitest (`test`), `svelte-check` (`check`), ESLint + Prettier (`lint`)
- **Deployment Adapter:** `@sveltejs/adapter-vercel`

---

## Running Locally

### Prerequisites

- **Node.js:** `22+` (verified with `v22.17.0`)
- **pnpm:** `10+` (verified with `v10.23.0`)

### Installation & Commands

1. Install dependencies from the lockfile:

```bash
pnpm install --frozen-lockfile
```

2. Start the development server:

```bash
pnpm dev
```

3. Run static checks, linting, unit tests, production build, and preview:

```bash
pnpm check
pnpm lint
pnpm test
pnpm build
pnpm preview
```

_(Optionally run `pnpm format` to apply Prettier formatting across the workspace.)_

### Optional Environment Variables

No environment variables are required to run or deploy SUTRAF. To customize map tiles or routing, copy `.env.example` to `.env` or set them in your hosting environment:

- `VITE_MAP_STYLE_URL` — Custom MapLibre style JSON URL
- `VITE_MAP_TILE_URL` — Custom XYZ raster tile URL template (defaults to `https://tile.openstreetmap.org/{z}/{x}/{y}.png`)
- `VITE_OSRM_BASE_URL` — Base URL for the OSRM routing API used in the Admin Route Editor (defaults to `https://router.project-osrm.org`)

---

## Deployment

SUTRAF builds with `@sveltejs/adapter-vercel` (configured in `vite.config.js`) and prerenders all routes (`export const prerender = true` in `src/routes/+layout.js`), so deep links and page refreshes on `/passenger/urban`, `/passenger/intercity`, `/driver`, `/admin/routes`, `/admin/fleet`, and `/admin/monitor` work directly on Vercel.

- **Install Command:** `pnpm install --frozen-lockfile`
- **Build Command:** `pnpm build`
- **Node.js Version:** `22.x`

---

## Current Limitations & Simulated Functionality

- **No backend or central database:** All edits, trips, and preferences live solely inside `window.localStorage` (`sutraf.dataset.v1`, `sutraf.preferences.v1`). Data synchronizes across tabs in the **same browser profile**, **not** across different devices or users.
- **No real authentication:** Demo roles and passwords are client-side presentation shortcuts; `/driver` and `/admin` URLs are directly accessible without server-side guards.
- **Simulated telemetry and timetables:** Routes, schedules, seat counts, vehicle coordinates, and ETAs are demo fixtures driven client-side by wall-clock timestamps and Haversine polyline interpolation—not live GPS hardware.
- **QR scanner preview only:** The Passenger profile QR dialog opens the browser camera stream on explicit tap solely to preview camera permissions; QR barcode decoding and ticketing are not implemented.
- **Third-party tiles and routing:** Default OpenStreetMap tiles and public OSRM routing (`router.project-osrm.org`) are best-effort demo dependencies. Admin route editing falls back cleanly to schematic geometry when OSRM is unreachable, and maps render vector route overlays offline if raster tiles cannot load.
