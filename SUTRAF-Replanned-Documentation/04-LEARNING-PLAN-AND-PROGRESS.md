# SUTRAF --- Learning Plan and Progress

This is a concise learning companion to the implementation. It explains
what changed, why the architecture uses it, and what you should be able
to understand or modify yourself.

**Learning rule:** Do not study every library in advance. Learn the
concepts when the implementation introduces them. After each phase, the
learning agent must inspect the actual code, not assume the planned
implementation was followed.

## How to use this document

After each implementation phase: 1. Ask the learning agent to inspect
the changed files. 2. Read the short explanation of the new concepts. 3.
Trace one real data flow through the code. 4. Answer the understanding
questions. 5. Complete the small modification exercise. 6. Update the
progress checklist.

Do not move on just because the agent says the phase is finished. You
should be able to explain the main idea and make a small change without
blindly copying instructions.

---

## Phase 0 --- SvelteKit project foundation

**What you'll encounter** - SvelteKit project structure and file-based
routing. - Vite as the development/build tool. - pnpm and the
lockfile. - Dependencies versus dev dependencies. - Build scripts and
environment setup. - Vercel adapter at a high level.

**Understand** - What `package.json` describes. - Why the lockfile makes
installs reproducible. - Difference between development server and
production build. - Why SvelteKit needs an adapter for a deployment
platform.

**Try yourself** - Explain the purpose of `src/routes`. - Run the app
and production build yourself. - Identify one dependency and explain why
it is installed.

**Progress** - \[ \] Understand project structure - \[ \] Understand
package scripts and lockfile - \[ \] Run dev server and build
independently

## Phase 1 --- Design system, shared components and application shell

**What you'll encounter** - Svelte 5 components, props, events and
composition. - Layouts and nested routes. - Shared components versus
page-specific components. - Tailwind utility classes and design
tokens. - shadcn-svelte component composition. - Theme state and
persistence. - Internationalization basics and RTL/LTR.

**Understand** - Why shared UI belongs in reusable components. - How
layout components prevent repeated page structure. - Difference between
language and text direction. - Why RTL needs direction-aware layout, not
only `text-align: right`. - How theme preference is stored and restored.

**Try yourself** - Change one design token and find which screens
update. - Add a small reusable component. - Trace how the language
toggle changes document direction.

**Progress** - \[ \] Understand component composition - \[ \] Understand
layouts and routes - \[ \] Understand Tailwind tokens/utilities - \[ \]
Understand theme state - \[ \] Understand RTL/LTR behavior

## Phase 2 --- Domain model, services, repositories and persistence

**What you'll encounter** - JavaScript modules and domain modelling. -
Entities, IDs, relationships and normalization. - Separation of UI,
service and repository layers. - Seed data. - localStorage and
browser-only APIs. - SSR versus browser execution. - Basic validation
and tests.

**Understand** - Why a Trip references a Route, Bus and Driver by ID. -
Why the same stop should not be copied into every trip. - Why components
should not own all data logic. - Why localStorage cannot be accessed
during server rendering. - Why local browser storage does not
synchronize across devices.

**Try yourself** - Add a mock bus to seed data. - Trace how a repository
loads it. - Explain what happens after reset-to-seed-data. - Identify
which code runs in the browser only.

**Progress** - \[ \] Understand entity relationships - \[ \] Understand
services and repositories - \[ \] Understand local persistence - \[ \]
Understand SSR/browser boundary - \[ \] Modify seed data independently

## Phase 3 --- Passenger home, location and settings

**What you'll encounter** - Forms, controlled inputs and validation. -
Browser Geolocation API and permission states. - Parent/child location
selection. - Derived state and conditional rendering. - Camera
permission UX at a conceptual level.

**Understand** - Why a wilaya contains multiple cities. - Why location
permission is optional. - Difference between permission denied and
location unavailable. - Why a permission prompt should follow a clear
user action.

**Try yourself** - Add a city to a wilaya in mock data. - Change the
manual area selection flow. - Explain what the UI does when location
permission is denied.

**Progress** - \[ \] Understand form state and validation - \[ \]
Understand geolocation permission flow - \[ \] Understand wilaya/city
relationship - \[ \] Understand optional browser capabilities

## Phase 4 --- Maps and urban transport

**What you'll encounter** - MapLibre map lifecycle. - Dynamic imports
and lazy loading. - Map styles, tiles and tile providers. - GeoJSON
Feature, FeatureCollection, Point and LineString. - Longitude/latitude
coordinate order. - Map sources and layers. - Zoom-based visibility and
map events. - Simulated position and ETA calculation.

**Understand** - Difference between a map renderer and a map data
provider. - Why the whole map is not one image. - Why the viewport
determines which tiles are requested. - Difference between a route
geometry and a sequence of stops. - Why map layers are often more
efficient than many DOM markers. - Why the map must be cleaned up when a
component is removed. - Why public OSM tile servers have usage policies.

**Try yourself** - Change a route's GeoJSON geometry. - Add a stop and
make it appear on the map. - Change the zoom threshold for stop
symbols. - Trace how vehicle progress becomes an ETA.

**Progress** - \[ \] Understand MapLibre vs tile provider - \[ \]
Understand GeoJSON and coordinates - \[ \] Understand sources and
layers - \[ \] Understand lazy loading and cleanup - \[ \] Understand
simulated ETA logic

## Phase 5 --- Intercity journeys

**What you'll encounter** - Search/filter logic. - Relational selection
between cities and trips. - Ordered stop-time data. - Derived arrival
information. - UI state for choosing a boarding stop.

**Understand** - Difference between an intercity route and an individual
trip. - Why one route can have multiple trips at different times. - Why
stop order and stop times are separate from map geometry. - Why "I'll
wait here" is a local intent, not a booking.

**Try yourself** - Add a mock intercity trip. - Add an intermediate stop
and its planned time. - Explain how the available trip list is filtered.

**Progress** - \[ \] Understand route versus trip - \[ \] Understand
stop-time sequence - \[ \] Understand search/filter state - \[ \]
Understand local passenger intent

## Phase 6 --- Driver workspace and simulation

**What you'll encounter** - State transitions. - Shared application
state. - Timers or controlled simulation updates (only if
implemented). - Updating map data without rebuilding the map. -
Role-specific layouts.

**Understand** - Why a trip has states such as Scheduled, Running,
Paused and Completed. - Why invalid transitions should be blocked. - How
driver state becomes visible to passenger views in the same browser
profile. - Why this is not real GPS tracking.

**Try yourself** - Add a valid trip-state transition. - Change the
simulated progress and observe passenger UI. - Explain the limitations
of local-only shared state.

**Progress** - \[ \] Understand trip state transitions - \[ \]
Understand shared local state - \[ \] Understand simulated position
updates - \[ \] Understand role-specific UI

## Phase 7 --- Admin workspace and route editor

**What you'll encounter** - CRUD operations. - Form validation. -
Dynamic lists and ordered collections. - Coordinate entry and map
interactions. - Referential integrity. - Destructive-action
confirmation. - Reusable form components.

**Understand** - What Create, Read, Update and Delete mean in this
app. - Why stops have stable IDs. - Why changing stop order can affect
route presentation and trip times. - Why admin operations should go
through services/repositories. - Why editing mock data in the UI is
better than hard-coding it into source files.

**Try yourself** - Create a new urban line. - Add three stops and
reorder them. - Assign a bus and driver. - Verify the line appears in
Passenger. - Reset the data and explain what is lost.

**Progress** - \[ \] Understand CRUD - \[ \] Understand ordered stop
collections - \[ \] Understand validation and references - \[ \] Create
a route without agent assistance

## Phase 8 --- Integration, localization and responsive testing

**What you'll encounter** - Cross-feature integration. - Responsive
layout debugging. - Browser devtools and viewport emulation. -
Accessibility semantics and focus management. - RTL edge cases. -
Regression testing.

**Understand** - Why a page can work alone but fail when integrated. -
Difference between visual testing and functional testing. - Why
keyboard/focus support matters even in a mobile-first app. - How to find
overflow and layout issues.

**Try yourself** - Test the same flow in Arabic and English. - Find and
fix one narrow-screen overflow. - Write a short manual test checklist
for a passenger journey.

**Progress** - \[ \] Understand responsive testing - \[ \] Understand
regression testing - \[ \] Understand accessibility basics - \[ \]
Independently debug a layout issue

## Phase 9 --- Vercel deployment

**What you'll encounter** - Production builds. - SvelteKit adapters. -
Git-based deployment. - Preview and production deployments. -
Environment variables. - Serverless runtime at a high level.

**Understand** - Difference between running locally and hosting
remotely. - What a deployment-ready build means. - Why an adapter
transforms SvelteKit output for a platform. - Why localStorage remains
on the visitor's device after deployment. - Why deploying an app does
not create a shared database.

**Try yourself** - Trigger a deployment from Git. - Open a nested route
directly and refresh it. - Explain what Vercel hosts and what remains in
the browser.

**Progress** - \[ \] Understand production build - \[ \] Understand
adapter - \[ \] Deploy independently - \[ \] Understand local
persistence after deployment

## Phase 10 --- Capacitor and Android

**What you'll encounter** - Web app inside a native Android container. -
Capacitor configuration and plugins. - Android project and Android
Studio. - Native permission prompts. - Web/native differences. - Syncing
web assets and native project.

**Understand** - Capacitor does not rewrite Svelte into native UI. -
Difference between a hosted web app and a packaged native shell. - Why
server-rendered functionality still needs a reachable server. - Why
camera/location permissions need native testing. - Why web changes may
require a Capacitor sync/build step.

**Try yourself** - Open the Android project in Android Studio. - Run the
app on an emulator/device. - Change a web UI element, sync and verify it
in Android.

**Progress** - \[ \] Understand Capacitor's role - \[ \] Open/run
Android project - \[ \] Test permissions - \[ \] Understand sync/build
workflow

---

## Learning session record

Copy after each phase.

### Phase {N} --- {Name}

**Date:**

## **What changed (in plain language):**

## **New concepts explained:**

## **Data flow traced:**

## **Questions I could answer:**

## **Exercise completed:**

## **What is still unclear:**

**Learning status:** Not started / In progress / Understood / Needs
review
