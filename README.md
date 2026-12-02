# SUTRAF — Algerian Public Transport App

Mobile-first Algerian urban and intercity public transport companion built with **SvelteKit 3**, **Svelte 5**, **JavaScript**, **Tailwind CSS 4**, **shadcn-svelte**, and **MapLibre GL JS**.

[![Svelte 5](https://img.shields.io/badge/Svelte-5.57-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev)
[![SvelteKit 3](https://img.shields.io/badge/SvelteKit-3.x-FF3E00?logo=svelte&logoColor=white)](https://svelte.dev/docs/kit)
[![JavaScript](https://img.shields.io/badge/Language-JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![MapLibre GL JS](https://img.shields.io/badge/MapLibre_GL-6.x-396CB2?logo=maplibre&logoColor=white)](https://maplibre.org)

**[Live Demo on Vercel](https://sutraf-app-presentation-demo.vercel.app/)** · **[GitHub Repository](https://github.com/M1nWh0/SUTRAF-app-presentation-demo)**

> **Presentation Disclaimer:** SUTRAF is a portfolio and product demonstration application. It does **not** connect to a real transport operator, backend server, or live GPS hardware. All routes, timetables, vehicles, drivers, and positions run locally in your browser using simulated mock data persisted in `localStorage`.

---

## Visual Preview

|                                                                    Passenger Home                                                                    |                                                                 Interactive Urban Map                                                                 |                                                               Driver Trip Console                                                                |                                                                Admin Simulation Monitor                                                                 |
| :--------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------: |
| <img src="./docs/screenshots/passenger-home.png" width="205" alt="Passenger workspace showing current area, urban buses, and intercity shortcuts" /> | <img src="./docs/screenshots/passenger-urban-map.png" width="205" alt="Passenger urban map with OSRM road geometry and live simulated bus markers" /> | <img src="./docs/screenshots/driver-console.png" width="205" alt="Driver console with assigned route map, heading telemetry, and trip status" /> | <img src="./docs/screenshots/admin-monitor-dark.png" width="205" alt="Admin fleet monitor in dark mode displaying simulated vehicles across Algeria" /> |

---

## Overview

SUTRAF brings three connected transport perspectives—**Passenger**, **Driver**, and **Admin**—into a single client-side application framed for `320px–430px` mobile viewports with desktop preview support.

- **Geographic coverage:** Built-in administrative dataset covering **Algeria's 69 wilayas (`01`–`69`) and 135 demo cities/localities**.
- **Connected client state:** Driver lifecycle actions (`Start`, `Pause`, `Resume`, `Finish`, `Reset`) and Admin route or speed edits update shared browser storage (`localStorage`) so Passenger views and other browser tabs reflect changes without a backend.
- **Bilingual & theme-aware:** Runtime switching between **English (LTR)** and **Arabic (RTL)** alongside **Light**, **Dark**, and **System** themes.

---

## Explore the Three Workspaces

| Workspace     | Route                                               | Key Capabilities                                                                                                                                                                                                                                                                                                                         |
| ------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Passenger** | [`/passenger`](./src/routes/passenger/+page.svelte) | Browse urban lines and intercity corridors; inspect OSRM road-following or schematic route maps; view live simulated bus markers, progress, and stop ETAs; change wilaya/city manually or via browser geolocation; toggle a local `"I'll wait here"` boarding stop intent; preview camera permission UX for the Urban Card QR modal      |
| **Driver**    | [`/driver`](./src/routes/driver/+page.svelte)       | Inspect assigned urban or intercity trips on a live map; monitor computed speed (`km/h`), compass heading, distance travelled, and next stop; drive the trip simulation lifecycle (`Start`, `Pause`, `Resume`, `Finish`, `Reset`)                                                                                                        |
| **Admin**     | [`/admin`](./src/routes/admin/+page.svelte)         | Inspect dataset integrity counters; create, edit, and delete stops, urban lines, intercity corridors, buses, drivers, and trips; fetch road-following geometry from OSRM (with shaping-point support and schematic fallback); track all vehicles on `/admin/monitor`; tune trip speeds (`km/h`); reset local edits back to seed fixtures |

---

## Demo Access

The landing page ([`/`](./src/routes/+page.svelte)) includes direct workspace shortcuts and a sample login form for quick switching between views:

| Role          | Username    | Password      | Workspace    |
| ------------- | ----------- | ------------- | ------------ |
| **Passenger** | `passenger` | `sutraf-demo` | `/passenger` |
| **Driver**    | `driver`    | `sutraf-demo` | `/driver`    |
| **Admin**     | `admin`     | `sutraf-demo` | `/admin`     |

> These fixed credentials exist solely as presentation shortcuts inside [demo-accounts.js](./src/lib/config/demo-accounts.js). There is no server-enforced authentication or route lock preventing direct URL navigation between workspaces.

---

## Key Engineering Highlights

- **Timestamp-driven simulation (zero polling writes):** Instead of persisting periodic coordinate ticks to `localStorage`, [simulation.js](./src/lib/domain/simulation.js) calculates distance, route progress, `[lng, lat]` coordinates, bearing (`0°–360°`), and stop ETAs deterministically from `startedAt`, `elapsedBeforeCurrentRunMs`, and `speedKmh`. A reference-counted ticker in [transport.svelte.js](./src/lib/stores/transport.svelte.js) advances UI time once per second only when a trip is `Running` and the tab is visible.
- **GeoJSON & Haversine geometry math:** Route polylines follow GeoJSON `[longitude, latitude]` order in [geometry.js](./src/lib/domain/geometry.js), computing segment lengths via Haversine formulas and projecting stops onto the nearest polyline segment for progress-aware ETA calculation.
- **Raw state & cross-tab sync:** The store holds `dataset` inside Svelte 5's `$state.raw` to avoid deep-proxying large precomputed coordinate arrays, while listening for `window` `storage` events on `sutraf.dataset.v1` to keep separate browser tabs synchronized.
- **Schema migrations & deletion persistence:** [migration.js](./src/lib/repositories/migration.js) upgrades legacy `v1` payloads to `v2`, preserves user-created records, and records `deletedSeedIds` on deletions so removed seed routes, stops, buses, or drivers stay deleted across reloads until explicitly reset.
- **Lazy MapLibre & offline resilience:** [TransitMap.svelte](./src/lib/components/map/TransitMap.svelte) dynamically loads `maplibre-gl` and its bundled Web Worker (`maplibre-gl-worker.mjs?url`) inside `onMount`. When the browser is offline (`navigator.onLine === false`) or raster tile requests fail, [map-config.js](./src/lib/config/map-config.js) isolates tile warnings from vector layers so route polylines, stops, and live vehicle markers stay visible.
- **OSRM routing with schematic fallback:** [routing-service.js](./src/lib/services/routing-service.js) queries `/route/v1/driving` with an 8-second `AbortController` timeout and GeoJSON output validation, automatically falling back cleanly if OSRM is unreachable, while priority Algerian corridors ship precomputed in [precomputed-osrm-routes.js](./src/lib/data/precomputed-osrm-routes.js).
- **Bilingual EN/AR & RTL synchronization:** [preferences.svelte.js](./src/lib/stores/preferences.svelte.js) persists language, selected area, and geolocation status in `localStorage['sutraf.preferences.v1']` and updates `document.documentElement.lang` and `dir` (`ltr` / `rtl`) across all shared shells and maps.

---

## Architecture Overview

| Layer                        | Responsibility                                                                                                | Key Modules                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **Domain & Simulation**      | Pure GeoJSON models, referential integrity checks, Haversine distance/projection, timestamp-based snapshots   | [`src/lib/domain/`](./src/lib/domain)                                            |
| **Seed & Geographic Data**   | 69 wilayas / 135 localities, precomputed OSRM geometries for 9 priority routes, initial seed factory          | [`src/lib/data/`](./src/lib/data)                                                |
| **Persistence & Migrations** | `localStorage` read/write wrappers, `v1 -> v2` migration, repository abstraction                              | [`src/lib/repositories/`](./src/lib/repositories)                                |
| **Services & Stores**        | Validation-guarded domain mutations, OSRM HTTP client, Svelte 5 stores (`$state.raw`, i18n, cross-tab sync)   | [`src/lib/services/`](./src/lib/services), [`src/lib/stores/`](./src/lib/stores) |
| **Map & Shell UI**           | MapLibre overlay rendering, responsive header/bottom nav, area selector sheet, shadcn-svelte primitives       | [`src/lib/components/`](./src/lib/components)                                    |
| **Workspaces**               | Prerendered routes (`export const prerender = true`) for landing, `/passenger/*`, `/driver/*`, and `/admin/*` | [`src/routes/`](./src/routes)                                                    |

<details>
<summary>Representative Project Layout</summary>

```text
├── docs/screenshots/          # Genuine captured screenshots used in README
├── src/
│   ├── app.html               # Document shell
│   ├── lib/
│   │   ├── components/        # TransitMap, shell layout components, passenger sheets, ui/ primitives
│   │   ├── config/            # Demo credentials & MapLibre tile/offline configuration
│   │   ├── data/              # 69-wilaya dataset, precomputed OSRM routes, seed data
│   │   ├── domain/            # Models, validation, Haversine geometry, timestamp simulation
│   │   ├── i18n/              # English & Arabic dictionaries
│   │   ├── repositories/      # localStorage persistence, schema v2 migration, repository
│   │   ├── services/          # Transport CRUD operations & OSRM client
│   │   └── stores/            # Svelte 5 transport & preference stores
│   └── routes/                # Landing, /passenger/*, /driver/*, /admin/*
├── .env.example               # Optional map & OSRM endpoint overrides
├── package.json               # pnpm scripts and dependencies
└── vite.config.js             # SvelteKit 3, Tailwind CSS 4, @sveltejs/adapter-vercel, Vitest
```

</details>

---

## Technology Stack

| Category                 | Technology & Version (`package.json`)                                                                                                         |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework & Language** | SvelteKit (`@sveltejs/kit@^3.2.0`), Svelte (`^5.57.3`, Runes mode, JavaScript-only)                                                           |
| **Styling & Components** | Tailwind CSS (`^4.3.5`), `@tailwindcss/vite`, `shadcn-svelte`, `bits-ui` (`^2.22.0`), `@lucide/svelte` (`^1.84.0`), `mode-watcher` (`^1.1.0`) |
| **Maps & Routing**       | `maplibre-gl` (`^6.20.0`), OpenStreetMap raster tiles (configurable), OSRM HTTP API                                                           |
| **Testing & Tooling**    | Vitest (`^5.1.0`), `svelte-check` (`^4.7.8`), ESLint (`^10.15.0`), Prettier (`^3.10.1`), `pnpm`                                               |
| **Deployment**           | `@sveltejs/adapter-vercel` (`^7.0.3`)                                                                                                         |

---

## Running Locally

### Prerequisites

- **Node.js** `22+` (verified with `v22.17.0`)
- **pnpm** `10+` (verified with `10.23.0`)

### Setup & Scripts

```bash
# 1. Clone the repository
git clone https://github.com/M1nWh0/SUTRAF-app-presentation-demo.git
cd SUTRAF-app-presentation-demo

# 2. Install dependencies from the lockfile
pnpm install --frozen-lockfile

# 3. Start the development server
pnpm dev
```

Additional commands defined in [`package.json`](./package.json):

| Command        | Purpose                                                       |
| -------------- | ------------------------------------------------------------- |
| `pnpm check`   | Run `svelte-kit sync && svelte-check` against `jsconfig.json` |
| `pnpm lint`    | Verify Prettier formatting and ESLint rules                   |
| `pnpm format`  | Format all supported files with Prettier                      |
| `pnpm test`    | Run Vitest unit and integration tests once (`vitest --run`)   |
| `pnpm build`   | Build production output with `@sveltejs/adapter-vercel`       |
| `pnpm preview` | Preview the production build locally                          |

---

## Environment Configuration

No environment variables are required to run or deploy SUTRAF. To customize external endpoints, copy [`.env.example`](./.env.example) to `.env` and set any optional variable below:

| Variable             | Optional | Default                                          | Description                                                     |
| -------------------- | -------- | ------------------------------------------------ | --------------------------------------------------------------- |
| `VITE_MAP_STYLE_URL` | Yes      | Unset (uses raster style)                        | Custom MapLibre GL style JSON URL                               |
| `VITE_MAP_TILE_URL`  | Yes      | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | Custom XYZ raster tile URL template                             |
| `VITE_OSRM_BASE_URL` | Yes      | `https://router.project-osrm.org`                | Base URL for OSRM route geometry generation in the Admin editor |

---

## Deployment

SUTRAF deploys to Vercel at **[sutraf-app-presentation-demo.vercel.app](https://sutraf-app-presentation-demo.vercel.app/)** using `@sveltejs/adapter-vercel` ([`vite.config.js`](./vite.config.js)) with static prerendering enabled across routes (`export const prerender = true` in [`src/routes/+layout.js`](./src/routes/+layout.js)).

- **Install command:** `pnpm install --frozen-lockfile`
- **Build command:** `pnpm build`
- **Node.js version:** `22.x`

Deploying on Vercel hosts the frontend presentation demo; it does not provision server persistence or operational APIs.

---

## Limitations and Demo Scope

To evaluate this repository accurately, note the following intentional demo boundaries:

- **No central backend or database:** Edits, deleted seed IDs, trips, and user preferences exist only in `window.localStorage` (`sutraf.dataset.v1`, `sutraf.preferences.v1`). Updates sync across tabs in the same browser profile, not across devices or users.
- **No real authentication or route guards:** Roles and credentials are frontend presentation shortcuts; `/passenger`, `/driver`, and `/admin` routes are directly navigable without server authorization.
- **Simulated telemetry and schedules:** Routes, timetables, seat availability, bus positions, and ETAs are driven client-side by mock fixtures and wall-clock math rather than real GPS or fleet telemetry.
- **QR scanner preview only:** The Passenger profile QR dialog (`QrScannerDialog.svelte`) requests camera access on explicit tap purely to preview browser camera permission UX; barcode decoding, passes, and ticketing are not implemented.
- **Best-effort external services:** Default OpenStreetMap raster tiles and the public `router.project-osrm.org` server are third-party demo dependencies subject to availability and rate limits.
- **Offline scope:** When offline after the app is already loaded (or when tile requests fail), `TransitMap.svelte` retains route polylines, stops, and simulated bus overlays cleanly, though cold browser navigation offline still requires an active cache/Service Worker (not configured).
