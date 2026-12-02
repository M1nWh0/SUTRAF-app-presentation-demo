# SUTRAF --- Implementation Progress Tracker

**Source of truth:** `01-PROJECT-DOCUMENTATION.md`\
**Execution sequence:** `02-IMPLEMENTATION-PLAN.md`\
**Rule:** The implementation agent updates this file at the end of every
phase. Do not mark work complete without test evidence.

## Overall status

- [x] Phase 0 --- Foundation
- [x] Phase 1 --- Design foundation and shared shell
- [x] Phase 2 --- Domain model, seed data and persistence
- [x] Phase 3 --- Passenger home, area selection and settings
- [x] Phase 4 --- Map foundation and urban passenger experience
- [x] Phase 5 --- Intercity passenger experience
- [x] Phase 6 --- Driver workspace
- [x] Phase 7 --- Admin workspace and route editor
- [x] Phase 8 --- Integration, localization and responsive polish
- [x] Pre-deployment Improvements --- 69 wilayas, OSRM road geometry, timestamp simulation, shared maps & UI consistency
- [ ] Phase 9 --- Deployment readiness and Vercel
- [ ] Phase 10 --- Capacitor Android packaging (time permitting)

**Current phase:** Ready for final verification before Phase 9 (Vercel deployment & Capacitor deferred)\
**Last completed phase:** Pre-deployment Improvements and Integrations (post-Phase 8)\
**Current blocker:** None recorded\
**Last updated:** 2026-12-02

---

## Phase 0 --- Repository inspection and project foundation

- [x] Repository inspected; existing work preserved
- [x] SvelteKit + Svelte 5 initialized
- [x] pnpm lockfile created
- [x] JavaScript-only requirement verified
- [x] Tailwind configured
- [x] shadcn-svelte initialized
- [x] Mode Watcher configured
- [x] Vercel adapter configured
- [x] README/setup instructions written
- [x] `pnpm check` passes
- [x] `pnpm build` passes

## **Files/modules created or changed:**

- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.npmrc`, `jsconfig.json`, `vite.config.js`, `eslint.config.js`, `prettier.config.js`, `components.json`
- `src/app.html`, `src/routes/+layout.js`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`, `src/routes/layout.css`
- `src/lib/index.js`, `src/lib/utils.js`, `src/lib/components/ui/*` (badge, button, card, dialog, input, label, select, separator, sheet, switch, tabs)
- `README.md`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 1 test passed
- `pnpm build`: passed with `@sveltejs/adapter-vercel`
- Local dev server (`http://127.0.0.1:4173/`): HTTP 200

## **Known issues / decisions:**

- Enabled `export const prerender = true` in `src/routes/+layout.js` and `node-linker=hoisted` in `.npmrc` so `@sveltejs/adapter-vercel` builds cleanly on Windows without symlink privilege errors while preserving SSR build checks and Vercel deep-link refresh support.
- Removed `src/app.d.ts` so no TypeScript files exist in `src/`.
- Added JSDoc prop annotations to `shadcn-svelte` generated UI components so `checkJs: true` passes cleanly.

## Phase 1 --- Design foundation and shared shell

- [x] SUTRAF S logo/wordmark
- [x] Green design tokens and typography
- [x] Light/dark theme persistence
- [x] English/Arabic language state
- [x] RTL/LTR document direction
- [x] Mobile frame and desktop phone-width behavior
- [x] Shared header and role-aware navigation
- [x] Role selection and three role route shells
- [x] Demo credentials centralized
- [x] 320px viewport checked (verified across all 11 routes in headless Chrome)
- [x] Theme/language survive refresh (verified `dir="rtl"`, `lang="ar"`, `.dark` after reload)

## **Files/modules created or changed:**

- `src/app.html`, `src/lib/assets/favicon.svg`, `src/routes/layout.css`, `src/routes/+layout.svelte`, `src/routes/+page.svelte`
- `src/lib/config/demo-accounts.js`, `src/lib/config/demo-accounts.spec.js`
- `src/lib/i18n/messages.js`, `src/lib/stores/preferences.svelte.js`
- `src/lib/components/BrandMark.svelte`, `src/lib/components/shell/MobileFrame.svelte`, `src/lib/components/shell/AppHeader.svelte`, `src/lib/components/shell/BottomNav.svelte`, `src/lib/components/shell/StateNotice.svelte`
- `src/routes/passenger/*`, `src/routes/driver/*`, `src/routes/admin/*`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 3 tests passed (`greet.spec.js` + `demo-accounts.spec.js`)
- `pnpm build`: passed (all 11 routes prerendered via `@sveltejs/adapter-vercel`)
- `vite preview`: HTTP 200 on `/`, `/passenger`, `/passenger/urban`, `/passenger/intercity`, `/passenger/profile`, `/driver`, `/driver/profile`, `/admin`, `/admin/routes`, `/admin/fleet`, `/admin/monitor`

## **Known issues / decisions:**

- Root `+layout.svelte` wraps all pages in `MobileFrame` (`max-w-[430px]`) so desktop views always retain phone proportions.
- Live browser viewport (320px) and reload persistence will be visually verified using browser testing during Phase 8 integration.

## Phase 2 --- Domain model, seed data and local persistence

- [x] Core entities defined
- [x] Stable IDs and references used
- [x] Seed data added and labelled as mock
- [x] Repository/service separation
- [x] SSR-safe local persistence
- [x] Reset-to-seed-data action
- [x] Data validation
- [x] Core data operations tested

## **Files/modules created or changed:**

- `src/lib/domain/models.js`, `src/lib/domain/validation.js`, `src/lib/domain/geometry.js`
- `src/lib/data/seed.js`
- `src/lib/repositories/persistence.js`, `src/lib/repositories/transport-repository.js`
- `src/lib/services/transport-service.js`
- `src/lib/stores/transport.svelte.js`
- `src/lib/domain/validation.spec.js`, `src/lib/domain/geometry.spec.js`, `src/lib/services/transport-service.spec.js`
- `src/routes/+layout.svelte`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 5 test files, 13 tests passed
- `pnpm build`: passed (SSR prerender + Vercel adapter)

## **Known issues / decisions:**

- Browser storage is guarded via `typeof window !== 'undefined'` and `try/catch`; edits persist locally in the same browser profile and synchronize across tabs via `storage` events, without cross-device backend sync.

## Phase 3 --- Passenger home, area selection and profile/settings

- [x] Passenger home
- [x] Urban line list
- [x] Wilaya selection
- [x] City selection within wilaya
- [x] Optional location flow
- [x] Manual fallback
- [x] Profile/settings
- [x] QR scanner demo entry point
- [ ] Passenger navigation checked in both languages/themes (code implemented; live browser pass scheduled in Phase 8)

## **Files/modules created or changed:**

- `src/lib/i18n/messages.js`
- `src/lib/components/passenger/AreaSelectorSheet.svelte`, `src/lib/components/passenger/QrScannerDialog.svelte`
- `src/lib/components/ui/*` (optional prop JSDoc updates for Card/Dialog/Sheet)
- `src/routes/passenger/+layout.svelte`, `src/routes/passenger/+page.svelte`, `src/routes/passenger/urban/+page.svelte`, `src/routes/passenger/profile/+page.svelte`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 5 test files, 13 tests passed
- `pnpm build`: passed (all routes prerendered with SSR safety)

## **Known issues / decisions:**

- Guarded `page.url.searchParams` access behind `typeof window !== 'undefined'` in `/passenger/urban` so SvelteKit prerendering works cleanly while supporting `?line=...` deep-links.
- QR scanner camera permission (`getUserMedia`) is requested exclusively after explicit user click inside the dialog and stops all tracks immediately when closed.

## Phase 4 --- Map foundation and urban passenger experience

- [x] Lazy MapLibre loading
- [x] Configurable tile/style source
- [x] Attribution visible
- [x] Map lifecycle cleanup
- [x] Urban route geometry
- [x] Stop and bus layers
- [x] Zoom-based stop visibility
- [x] Bus details
- [x] Stop arrival details
- [x] Simulated vehicle positions
- [x] ETA calculation
- [x] Map error/fallback state
- [x] No map loaded on non-map screens

## **Files/modules created or changed:**

- `package.json`, `pnpm-lock.yaml` (`maplibre-gl`)
- `src/lib/config/map-config.js`, `src/lib/i18n/messages.js`
- `src/lib/components/map/TransitMap.svelte`
- `src/routes/passenger/urban/+page.svelte`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 5 test files, 13 tests passed
- `pnpm build`: passed (`maplibre-gl` split into its own lazy async chunk, only imported when `TransitMap` mounts)

## **Known issues / decisions:**

- `TransitMap` renders routes, stops, and buses via GeoJSON sources/layers (`setData` updates in-place) rather than DOM markers; intermediate stop circles/labels reveal at `minzoom: 11.5`.
- Bus and stop details are accessible via both tap/button and 500ms long-press.
- Live visual tile rendering and interaction will be checked in Phase 8 browser audit.

## Phase 5 --- Intercity passenger experience

- [x] From city selector
- [x] To city selector
- [x] Same-city validation
- [x] Matching trips
- [x] Trip cards and available seats
- [x] Stop sequence and planned times
- [x] Trip route map
- [x] Intermediate boarding stop selection
- [x] "I'll wait here" local state
- [x] Non-booking disclaimer

## **Files/modules created or changed:**

- `src/lib/components/passenger/CityPickerDialog.svelte`
- `src/lib/components/map/TransitMap.svelte` (added non-blocking offline tile notice)
- `src/lib/i18n/messages.js`
- `src/routes/passenger/intercity/+page.svelte`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 5 test files, 13 tests passed
- `pnpm build`: passed (prerendered cleanly with lazy MapLibre chunking)

## **Known issues / decisions:**

- Added non-blocking `tileWarning` badge in `TransitMap.svelte` when raster map tiles are unreachable offline so the GeoJSON route/stop/bus layers remain usable.
- "I'll wait here" stores a local `PassengerIntent` in `localStorage` with an explicit disclaimer that it is a frontend demo state, not a real ticket or reservation.

## Phase 6 --- Driver workspace

- [x] Separate driver interface
- [x] Assigned trip and vehicle
- [x] Driver profile
- [x] Start/pause/finish states
- [x] Manual/simulated progress
- [x] Passenger view reflects shared local state
- [x] Simulated data labelled clearly
- [x] No continuous/background GPS

## **Files/modules created or changed:**

- `src/lib/i18n/messages.js`
- `src/routes/driver/+page.svelte`
- `src/routes/driver/profile/+page.svelte`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 5 test files, 13 tests passed
- `pnpm build`: passed (all routes prerendered)

## **Known issues / decisions:**

- Driver workspace filters trips exclusively by `demoDriverId` (`drv-1`) and disables invalid state transitions via `canTransitionTripStatus`.
- Progress slider, +/-10% steppers, and "Advance to next stop" persist straight to `localStorage` via `transportStore`, making driver progress immediately visible in Passenger urban/intercity views in the same browser profile.

## Phase 7 --- Admin workspace and route editor

- [x] Admin overview
- [x] Urban line CRUD
- [x] Manual stop creation
- [x] Stop edit/delete/reorder
- [x] Route geometry entry/editor
- [x] Intercity route CRUD
- [x] Intercity stop times
- [x] Bus CRUD
- [x] Driver CRUD
- [x] Trip assignment
- [x] Simulation controls
- [x] Passenger sees admin-created data
- [x] Local persistence verified
- [x] Reset-to-seed-data verified

## **Files/modules created or changed:**

- `src/lib/components/shell/ConfirmDialog.svelte`
- `src/lib/components/ui/tabs/tabs.svelte`
- `src/lib/i18n/messages.js`
- `src/routes/admin/+page.svelte`, `src/routes/admin/routes/+page.svelte`, `src/routes/admin/fleet/+page.svelte`, `src/routes/admin/monitor/+page.svelte`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 5 test files, 13 tests passed
- `pnpm build`: passed (all routes prerendered cleanly)

## **Known issues / decisions:**

- Route geometry supports both one-tap "Sync geometry from stops" and interactive map point placement via `TransitMap` (`interactivePick={true}`), with live preview.
- Destructive deletions and "Reset to seed data" are guarded by `ConfirmDialog`.
- End-to-end UI flow will be verified in a live browser during Phase 8.

## Phase 8 --- Integration, localization and responsive polish

- [x] Passenger workflows tested end-to-end
- [x] Driver workflow tested end-to-end
- [x] Admin workflow tested end-to-end
- [x] Arabic RTL reviewed screen by screen
- [x] English LTR reviewed
- [x] Light theme reviewed
- [x] Dark theme reviewed
- [x] 320px / 360px / 390px / larger phone widths checked
- [x] Safe areas and keyboard checked
- [x] Accessibility pass
- [x] Empty/loading/error states
- [x] Console/network errors reviewed
- [x] Dead code and unused dependencies removed

## **Files/modules created or changed:**

- `src/lib/components/map/TransitMap.svelte` (explicitly configured `maplibre.setWorkerUrl(...)` via lazy `maplibre-gl/dist/maplibre-gl-worker.mjs?url` import for Vite production builds)
- Removed starter `src/lib/vitest-examples/`

## **Tests/commands and results:**

- `pnpm check`: passed (0 errors, 0 warnings)
- `pnpm lint`: passed (prettier + eslint)
- `pnpm test`: 4 test files, 12 tests passed
- `pnpm build`: passed (SSR prerender + Vercel adapter)
- Headless Chrome E2E audit (`vite preview` at `http://127.0.0.1:4175`):
  - Desktop `1280px` frame width: `430px`
  - `320px`, `360px`, and `390px` viewport overflow check on all 11 routes (EN LTR and AR RTL): `scrollWidth <= clientWidth` (`overflow: false`)
  - Demo login validation + `/passenger` (`hasMapCanvas: false`) + Wilaya → City area switching
  - `/passenger/urban?line=line-alg-s1`: MapLibre `<canvas>` (`356x268`) + `© OpenStreetMap contributors` attribution rendered (`fallback: false`), Step bus, Bus & Trip Details dialog, and Stop Arrival Estimate dialog verified
  - `/passenger/profile`: QR scanner demo dialog + Arabic RTL + dark theme persisted after reload (`dir: 'rtl', lang: 'ar', dark: true`)
  - `/passenger/intercity?trip=trip-ic-alg-bej-1`: search, swap, intermediate boarding stop selection + local waiting confirmation persisted across reload
  - `/driver` -> `/passenger/urban`: progress step reflected immediately in Passenger view
  - `/admin/routes` -> `/passenger/urban` -> `/admin`: admin-created urban line `S9` appeared in Passenger Urban list and was cleanly removed by reset-to-seed confirmation
  - Console/runtime errors: `0`

## **Known issues / decisions:**

- Fixed a production-only `maplibre-gl@6.20.0` worker loading failure (`Worker failed to load`) caught during headless Chrome preview testing by calling `maplibre.setWorkerUrl(...)` with a lazy Vite `?url` asset import.

---

## Pre-deployment Improvements and Integrations (Post-Phase 8)

- [x] **69-wilaya location expansion:** Expanded `algeria-locations.js` from 4 demo wilayas / 12 cities to all **69 official Algerian wilayas** (`wilaya-01` through `wilaya-69`, including wilayas `59`–`69`) with 1–3 bilingual English/Arabic cities per wilaya (`135` cities, `7` urban lines, `4` intercity routes, `29` stops, `9` buses, `4` drivers, and `12` scheduled/running/paused trips in seed), keeping all legacy seed IDs compatible and adding Guelma (`wilaya-24`) demo coverage.
- [x] **OSRM road-following geometry & Route Editor workflow:** Added `.env.example` (`VITE_OSRM_BASE_URL` defaulting to `https://router.project-osrm.org`), `src/lib/services/routing-service.js` (`fetchOsrmRoute`, `buildWaypointsWithShaping`, `buildSchematicRouteFallback`), precomputed OSRM geometries in `src/lib/data/precomputed-osrm-routes.js` for **9 priority routes** (6 urban: `line-alg-s1`, `line-alg-s2`, `line-bez-b1`, `line-cst-c1`, `line-bja-b1`, `line-glm-g1`; 3 intercity: `ic-alg-bejaia`, `ic-cst-bejaia`, `ic-cst-guelma`; while leaving `line-orn-o1` and `ic-alg-oran` intentionally `schematic` as baseline comparison routes), and separated **1. Ordered Bus Stops -> 2. Optional Intermediate Shaping Points -> 3. Resulting Route Geometry** in `/admin/routes`.
- [x] **Automatic timestamp-based simulation:** Replaced manual progress sliders and percent-step controls across Driver & Admin with timestamp-driven calculation (`status`, `speedKmh`, `startedAt`, `elapsedBeforeCurrentRunMs`, `updatedAt`), full LineString Haversine distance/bearing/stop projection (`src/lib/domain/geometry.js`, `src/lib/domain/simulation.js`), reference-counted in-memory `transportStore.startLiveClock()` (`$state.raw` dataset store), Start/Pause/Resume/Finish/Reset transitions, and speed editing (`km/h` presets + numeric input with elapsed-time rebasing to avoid jumps).
- [x] **Shared MapLibre monitoring across roles:** Extended `TransitMap.svelte` with multi-route overlays, optional amber shaping-point markers, status-colored bus markers with rotated heading chevrons (`sutraf-bus-arrow`), and focus controls; added a prominent map console in `/driver`, upgraded `/admin/monitor` into a shared multi-vehicle monitoring map & inspector, and updated Passenger views to read live timestamp snapshots without simulation controls.
- [x] **UI clipping fixes & Admin consistency:** Added `AdminPageHeader.svelte`, fixed Tailwind v4 `Bits-UI` `Tabs` selectors (`data-[orientation=*]` & `data-[state=active]`), fixed `Card.Content` `flex-row`, explicit `grid-cols-1` tracks, `min-w-0` / `break-words`, dialog bounds (`end-4`, viewport-capped width), and compact header spacing (`BrandMark` / `AppHeader` / Passenger area button) so every route renders cleanly at `320px`, `360px`, `390px`, `430px`, and `1280px` desktop in EN LTR / AR RTL and Light / Dark themes (`0` layout issues).
- [x] **Legacy storage compatibility & tests:** Added `src/lib/repositories/migration.spec.js` and cross-role storage sync test in `src/lib/services/transport-service.spec.js` alongside domain/data/routing specs (`8` test files, `31` unit tests).

## **Files/modules created or changed:**

- **Domain & Data:** `src/lib/domain/models.js`, `src/lib/domain/validation.js`, `src/lib/domain/geometry.js`, `src/lib/domain/simulation.js`, `src/lib/data/algeria-locations.js`, `src/lib/data/precomputed-osrm-routes.js`, `src/lib/data/seed.js`
- **Services, Storage & Stores:** `.env.example`, `src/lib/services/routing-service.js`, `src/lib/services/transport-service.js`, `src/lib/repositories/migration.js`, `src/lib/repositories/persistence.js`, `src/lib/stores/transport.svelte.js`, `src/lib/i18n/messages.js`
- **UI & Map Components:** `src/lib/components/map/TransitMap.svelte`, `src/lib/components/shell/AdminPageHeader.svelte`, `src/lib/components/shell/AppHeader.svelte`, `src/lib/components/shell/BottomNav.svelte`, `src/lib/components/shell/ConfirmDialog.svelte`, `src/lib/components/BrandMark.svelte`, `src/lib/components/passenger/AreaSelectorSheet.svelte`, `src/lib/components/passenger/CityPickerDialog.svelte`, `src/lib/components/passenger/QrScannerDialog.svelte`, `src/lib/components/ui/dialog/dialog-content.svelte`, `src/lib/components/ui/tabs/{tabs,tabs-list,tabs-trigger}.svelte`
- **Routes:** `src/routes/+page.svelte`, `src/routes/passenger/{+layout,+page,urban/+page,intercity/+page,profile/+page}.svelte`, `src/routes/driver/{+page,profile/+page}.svelte`, `src/routes/admin/{+page,routes/+page,fleet/+page,monitor/+page}.svelte`
- **Unit Tests:** `src/lib/domain/geometry.spec.js`, `src/lib/domain/simulation.spec.js`, `src/lib/data/algeria-locations.spec.js`, `src/lib/services/routing-service.spec.js`, `src/lib/repositories/migration.spec.js`, `src/lib/services/transport-service.spec.js`

## **Tests/commands and results:**

- `pnpm check`: `svelte-check found 0 errors and 0 warnings`
- `pnpm lint`: Prettier + ESLint clean
- `pnpm test`: `8 test files passed (31 tests passed)`
- `pnpm build`: passed with `@sveltejs/adapter-vercel` (all routes prerendered)
- Headless Chrome verification (`vite preview` on `127.0.0.1:4178` across `320px`, `360px`, `390px`, `430px`, `1280px`; EN LTR & AR RTL; Light & Dark): `layoutIssuesCount: 0`, `sliders: 0`, live vehicle coordinate progression, Driver pause -> Passenger paused status sync, Admin resume sync, `v1` legacy storage -> 69 wilayas migration, and visual inspection of regenerated screenshots all passed.

## **Known issues / decisions:**

- Root cause of an initial `/admin/monitor` main-thread freeze in headless Chrome was deep Svelte 5 reactive proxy wrapping over ~18,000 OSRM polyline coordinates combined with redundant full-route GeoJSON uploads on clock ticks; resolved by switching `transportStore.dataset` to `$state.raw`, caching polyline/stop projections per simulation snapshot, decoupling static route layers from `nowMs`, and updating only changed MapLibre GeoJSON sources.
- Precomputed road geometries keep static offline/preview builds fast without external OSRM calls during initial load, while Admin `/admin/routes` still calls live OSRM when editing routes and degrades gracefully to schematic stop-plus-shaping polylines with an explicit warning notice if OSRM is unreachable.

## Phase 9 --- Deployment readiness and Vercel

- [ ] Clean install from lockfile
- [ ] Production build succeeds
- [ ] Vercel adapter/config verified
- [ ] Vercel deployment succeeds
- [ ] Nested route direct navigation works
- [ ] Nested route refresh works
- [ ] No secrets committed
- [ ] Persistence limitations documented
- [ ] README deployment instructions complete

## **Deployment URL:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 10 --- Capacitor Android packaging

- [ ] Capacitor configured
- [ ] Android platform added
- [ ] Android project opens
- [ ] App identity/icon configured
- [ ] App launches on emulator/device
- [ ] Camera permission flow checked
- [ ] Map rendering checked
- [ ] Keyboard and safe areas checked
- [ ] Rebuild/sync instructions documented

## **Device/emulator tested:**

## **Tests/commands and results:**

## **Known issues / decisions:**

---

## Phase handoff record

Copy this block for each completed phase.

### Phase {N} --- {Name}

**Date:** **Status:** Complete / Partial / Blocked

## **What was implemented:**

## **Important files changed:**

**Checks performed:** - Command: - Result:

## **Manual scenarios tested:**

## **Known issues / technical debt:**

## **What must not be changed in the next phase:**

## **Next phase:**
