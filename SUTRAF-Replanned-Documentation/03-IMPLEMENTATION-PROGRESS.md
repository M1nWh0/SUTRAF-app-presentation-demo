# SUTRAF --- Implementation Progress Tracker

**Source of truth:** `01-PROJECT-DOCUMENTATION.md`\
**Execution sequence:** `02-IMPLEMENTATION-PLAN.md`\
**Rule:** The implementation agent updates this file at the end of every
phase. Do not mark work complete without test evidence.

## Overall status

- [x] Phase 0 --- Foundation
- [ ] Phase 1 --- Design foundation and shared shell
- [ ] Phase 2 --- Domain model, seed data and persistence
- [ ] Phase 3 --- Passenger home, area selection and settings
- [ ] Phase 4 --- Map foundation and urban passenger experience
- [ ] Phase 5 --- Intercity passenger experience
- [ ] Phase 6 --- Driver workspace
- [ ] Phase 7 --- Admin workspace and route editor
- [ ] Phase 8 --- Integration, localization and responsive polish
- [ ] Phase 9 --- Deployment readiness and Vercel
- [ ] Phase 10 --- Capacitor Android packaging (time permitting)

**Current phase:** Phase 1 --- Design foundation and shared shell\
**Last completed phase:** Phase 0 --- Repository inspection and project foundation\
**Current blocker:** None recorded\
**Last updated:** 2026-11-30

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

- [ ] SUTRAF S logo/wordmark
- [ ] Green design tokens and typography
- [ ] Light/dark theme persistence
- [ ] English/Arabic language state
- [ ] RTL/LTR document direction
- [ ] Mobile frame and desktop phone-width behavior
- [ ] Shared header and role-aware navigation
- [ ] Role selection and three role route shells
- [ ] Demo credentials centralized
- [ ] 320px viewport checked
- [ ] Theme/language survive refresh

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 2 --- Domain model, seed data and local persistence

- [ ] Core entities defined
- [ ] Stable IDs and references used
- [ ] Seed data added and labelled as mock
- [ ] Repository/service separation
- [ ] SSR-safe local persistence
- [ ] Reset-to-seed-data action
- [ ] Data validation
- [ ] Core data operations tested

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 3 --- Passenger home, area selection and profile/settings

- [ ] Passenger home
- [ ] Urban line list
- [ ] Wilaya selection
- [ ] City selection within wilaya
- [ ] Optional location flow
- [ ] Manual fallback
- [ ] Profile/settings
- [ ] QR scanner demo entry point
- [ ] Passenger navigation checked in both languages/themes

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 4 --- Map foundation and urban passenger experience

- [ ] Lazy MapLibre loading
- [ ] Configurable tile/style source
- [ ] Attribution visible
- [ ] Map lifecycle cleanup
- [ ] Urban route geometry
- [ ] Stop and bus layers
- [ ] Zoom-based stop visibility
- [ ] Bus details
- [ ] Stop arrival details
- [ ] Simulated vehicle positions
- [ ] ETA calculation
- [ ] Map error/fallback state
- [ ] No map loaded on non-map screens

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 5 --- Intercity passenger experience

- [ ] From city selector
- [ ] To city selector
- [ ] Same-city validation
- [ ] Matching trips
- [ ] Trip cards and available seats
- [ ] Stop sequence and planned times
- [ ] Trip route map
- [ ] Intermediate boarding stop selection
- [ ] "I'll wait here" local state
- [ ] Non-booking disclaimer

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 6 --- Driver workspace

- [ ] Separate driver interface
- [ ] Assigned trip and vehicle
- [ ] Driver profile
- [ ] Start/pause/finish states
- [ ] Manual/simulated progress
- [ ] Passenger view reflects shared local state
- [ ] Simulated data labelled clearly
- [ ] No continuous/background GPS

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 7 --- Admin workspace and route editor

- [ ] Admin overview
- [ ] Urban line CRUD
- [ ] Manual stop creation
- [ ] Stop edit/delete/reorder
- [ ] Route geometry entry/editor
- [ ] Intercity route CRUD
- [ ] Intercity stop times
- [ ] Bus CRUD
- [ ] Driver CRUD
- [ ] Trip assignment
- [ ] Simulation controls
- [ ] Passenger sees admin-created data
- [ ] Local persistence verified
- [ ] Reset-to-seed-data verified

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

## Phase 8 --- Integration, localization and responsive polish

- [ ] Passenger workflows tested end-to-end
- [ ] Driver workflow tested end-to-end
- [ ] Admin workflow tested end-to-end
- [ ] Arabic RTL reviewed screen by screen
- [ ] English LTR reviewed
- [ ] Light theme reviewed
- [ ] Dark theme reviewed
- [ ] 320px / 360px / 390px / larger phone widths checked
- [ ] Safe areas and keyboard checked
- [ ] Accessibility pass
- [ ] Empty/loading/error states
- [ ] Console/network errors reviewed
- [ ] Dead code and unused dependencies removed

## **Files/modules created or changed:**

## **Tests/commands and results:**

## **Known issues / decisions:**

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
