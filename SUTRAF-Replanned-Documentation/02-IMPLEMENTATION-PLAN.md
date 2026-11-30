# SUTRAF --- Implementation Plan

**Rule:** Read `01-PROJECT-DOCUMENTATION.md` and this file before every
phase. Execute only the requested phase. Do not skip ahead, redesign the
product, or add unapproved features.

## Agent operating rules

1.  Inspect the existing repository before changing it. The repository
    may be empty or contain starter files.
2.  Treat the project documentation as the source of truth.
3.  Use pnpm and JavaScript only. Do not create `.ts` or `.tsx` files.
4.  Use SvelteKit/Svelte 5, Tailwind, shadcn-svelte and Mode Watcher as
    specified.
5.  Keep each phase independently buildable.
6.  Do not fabricate real Algerian transport routes or claim mock data
    is authoritative. Use clearly labelled fictional/sample data unless
    the user supplies exact data.
7.  Do not add a database, authentication provider, WebSocket service,
    payment, ticketing or real GPS.
8.  Do not use public OSM tiles as an offline/download source. Keep map
    provider configurable and attribution visible.
9.  Before finishing a phase, run available checks, build, inspect
    errors and test the changed flows.
10. Update `03-IMPLEMENTATION-PROGRESS.md` with files changed, completed
    criteria, commands/tests, failures and next phase.
11. Report blockers honestly. Never mark a feature complete merely
    because a placeholder exists.
12. Do not overwrite user work or reset the repository without explicit
    instruction.

## Phase sequence

### Phase 0 --- Repository inspection and project foundation

**Goal:** Establish a clean, runnable SvelteKit project.

Deliver: - SvelteKit + Svelte 5 initialized/configured. - pnpm lockfile
and documented Node/pnpm requirements. - JavaScript-only
configuration. - Tailwind configured. - shadcn-svelte initialized with a
small set of needed components. - Mode Watcher installed/configured. -
Basic scripts for dev, check, lint if configured, and build. - Vercel
adapter configured. - README with setup and run instructions. - No
product pages beyond a minimal temporary shell.

Acceptance: - `pnpm install` succeeds from lockfile. - `pnpm check` and
`pnpm build` succeed. - No TypeScript files exist. - App starts locally.

### Phase 1 --- Design foundation and shared shell

**Goal:** Establish visual identity and reusable application structure.

Deliver: - SUTRAF S monogram/wordmark. - Green-led design tokens and
typography. - Light/dark theme toggle with persistence. - English/Arabic
language state and RTL/LTR document direction. - Responsive mobile
application frame that remains phone-width on desktop. - Shared header,
role-aware bottom navigation, buttons, inputs, sheets/dialogs and
empty/loading/error states. - Initial role selection screen and separate
`/passenger`, `/driver`, `/admin` route shells. - Demo credentials
centralized in one configuration module.

Acceptance: - All role paths load directly. - Desktop shows a centered
mobile-width app, not a desktop dashboard. - No horizontal overflow at
320px. - Theme and language persist after refresh. - Arabic changes
direction correctly at document level. - No non-functional visible
controls.

### Phase 2 --- Domain model, seed data and local persistence

**Goal:** Create a coherent mock transport data layer before building
complex screens.

Deliver: - Domain model for Wilaya, City, Stop, UrbanLine,
IntercityRoute, Bus, Driver, Trip, VehiclePosition and
PassengerIntent. - Seed data with a small coherent set of clearly
fictional/sample Algerian demonstration areas and transport services.
Never present invented schedules as factual. - Repository modules and
domain services. - Local persistence adapter with SSR-safe browser
access. - Reset-to-seed-data function. - Validation for references,
required fields, stop order and route type. - Basic tests for core data
operations if a test setup exists; add a lightweight test setup if
practical.

Acceptance: - Data is not hard-coded inside page components. - Refresh
preserves local edits. - Reset restores the original seed data. -
Referential integrity checks catch invalid route/trip assignments. -
Server rendering does not access `window` or browser storage.

### Phase 3 --- Passenger home, area selection and profile/settings

**Goal:** Complete passenger's non-map foundation.

Deliver: - Home page with selected area, Urban/Intercity entry points
and useful route previews. - Wilayah → city selection flow. - Optional
location permission flow with denied/unavailable/manual fallback. -
Urban page showing available lines. - Profile/settings page with theme,
language, area and QR scanner entry point. - QR scanner demonstration
screen with camera permission requested only after explicit user action;
explain that card functionality is not yet defined. - Passenger bottom
navigation.

Acceptance: - User can select/change wilaya and city manually. -
Location denial does not block app usage. - Wilayah and city remain
distinct. - All navigation works in both languages and themes. - QR
entry point does not pretend to validate a real card.

### Phase 4 --- Map foundation and urban passenger experience

**Goal:** Add performant maps and urban line exploration.

Deliver: - MapLibre integration in a lazily loaded map
component/module. - Configurable style/tile source. - Visible
attribution. - Map lifecycle cleanup. - Urban line map with route
geometry, ordered stops and bus positions. - Zoom-aware stop visibility
and restrained bus symbols. - Bus detail panel and stop arrival panel
accessible through tap as well as long-press. - Map
fallback/loading/error states. - Simulated vehicle positions and mock
ETA calculation.

Acceptance: - Map library is not loaded on non-map screens. - Map only
requests tiles for the visible viewport. - Stop icons are hidden at low
zoom and shown at a useful zoom threshold. - Route/stop/bus overlays
update without rebuilding the entire map. - Map is destroyed/cleaned up
when leaving the screen. - Attribution remains visible. - No
offline/bulk tile download behavior exists.

### Phase 5 --- Intercity passenger experience

**Goal:** Build route search, trip selection and trip map.

Deliver: - Searchable From/To city selectors with wilaya context. -
Validation against identical origin/destination. - Matching mock trip
list. - Trip cards with departure, planned arrival, available seats and
stop summary. - Trip detail map with route geometry and ordered stop
times. - Boarding-stop selection, including intermediate stops. - Local
"I'll wait here" confirmation state with clear non-booking disclaimer.

Acceptance: - Search results correspond to selected cities. - Stop
sequence and times are coherent. - Selecting a trip opens the correct
map and route. - Boarding stop can be changed. - Confirmation is local
demonstration state, not a real reservation.

### Phase 6 --- Driver workspace

**Goal:** Provide a distinct driver experience and shared simulated trip
state.

Deliver: - Driver dashboard and profile. - Assigned bus/trip details. -
Start, pause and finish controls. - Manual/simulated progress control. -
Current/next stop and trip status. - Shared local state so passenger
view reflects driver simulation in the same browser profile. - Clear
"simulated" labels.

Acceptance: - Driver sees only their assigned demo trip(s). - Invalid
state transitions are prevented. - Passenger sees the same vehicle
progress after state updates/reload. - No continuous GPS/background
location is implemented. - Driver interface is visibly distinct from
Passenger.

### Phase 7 --- Admin workspace and route editor

**Goal:** Make mock transport data manageable through the UI.

Deliver: - Admin overview with route, trip, vehicle and driver
summaries. - Urban line create/edit/delete. - Manual stop creation,
coordinate/map-point entry, stop ordering, edit/delete. - Route geometry
editor: map drawing if feasible; otherwise a simple ordered
coordinate/point editor with clear preview. - Intercity route creation
and ordered intermediate stops. - Stop-time editor for intercity
trips. - Bus and driver create/edit/delete. - Assign buses/drivers to
trips. - Simulation monitor and controls. - Confirm destructive actions
and validate form inputs.

Acceptance: - Admin can create a new urban line without editing source
files. - Admin can add, edit, delete and reorder stops. - Passenger can
see the new line and stops. - Admin can create an intercity route with
stop times. - Admin can create buses/drivers and assign them. - Changes
persist locally. - Reset-to-seed-data works. - Forms remain usable on
narrow screens and in RTL.

### Phase 8 --- Integration, localization and responsive polish

**Goal:** Make the whole demonstration coherent.

Deliver: - End-to-end checks across roles. - Consistent English and
Arabic copy. - RTL/LTR review of all screens and controls. - Light/dark
review. - Responsive review at 320px, 360px, 390px and larger mobile
sizes. - Safe-area and dynamic viewport handling. - Accessibility
improvements: labels, focus, contrast, keyboard, reduced motion. -
Empty, loading, error and confirmation states. - Remove dead code,
unused dependencies and placeholder controls.

Acceptance: - No critical broken navigation or interaction. - No
horizontal overflow at tested widths. - Role workflows work
end-to-end. - Arabic layout is genuinely RTL, not only right-aligned. -
Both themes remain legible. - Console and network errors reviewed.

### Phase 9 --- Deployment readiness and Vercel

**Goal:** Produce a stable hosted web presentation.

Deliver: - Production build and clean-install verification. - Vercel
project configuration and adapter verification. - Environment variable
documentation (only if any are required). - Deployment instructions. -
Deployed app with deep-link refresh tested. - README updated with live
URL placeholder or actual URL once available. - Known limitations
documented.

Acceptance: - Clean `pnpm install --frozen-lockfile` succeeds. -
Production build succeeds. - Vercel deployment succeeds. - Direct
navigation and refresh work on nested role routes. - No secrets are
committed. - Local persistence limitations are documented.

### Phase 10 --- Capacitor Android packaging (time permitting)

**Goal:** Package the stable web app in an Android shell.

Deliver: - Capacitor configuration. - Android platform added and
synchronized. - Android Studio project opens. - App name, package
identifier and icon configured. - Test camera permission flow,
status/navigation bars, keyboard, map rendering and external links. -
Document how to rebuild/sync after web changes.

Acceptance: - Android app launches on emulator or device. - Core
passenger flows work. - Permission requests occur only when needed. -
Map loads from configured remote provider. - Any native-only limitations
are documented.

## Scope cut order if the deadline is tight

Do not sacrifice the core passenger flow or admin route creation. Cut in
this order: 1. QR camera implementation (keep a labelled
placeholder/demo screen). 2. Advanced route drawing (use ordered
stop/coordinate editor and route preview). 3. Rich driver profile
details. 4. Advanced admin analytics. 5. Capacitor packaging (deliver
web deployment first). 6. Nonessential animation and decorative polish.

Do not cut: - Responsive mobile layout. - English/Arabic RTL/LTR
correctness. - Passenger urban and intercity flows. - Admin ability to
create routes and stops. - Basic simulated bus movement. -
Build/deployment verification.

## Agent prompt template for each phase

Use `05-IMPLEMENTATION-AGENT-PROMPT.md`, replacing `{PHASE_NUMBER}` and
`{PHASE_NAME}` with the target phase. Paste the exact phase section from
this plan after the prompt if the agent does not have repository access
to this file.
